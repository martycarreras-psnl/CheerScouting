"""Research only new Varsity IDs using a frozen lookup index and targeted sources."""
import copy
import gzip
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request

INDEX = Path(__file__).resolve().parents[1] / "data/school-lookup.json.gz"
CCD = "https://educationdata.urban.org/api/v1/schools/ccd/"


def normalize(name):
    name = re.sub(r"\bst\.?\s", "saint ", name.casefold())
    name = re.sub(r"\bmt\.?\s", "mount ", name)
    name = re.sub(r"\b(senior high school|senior high|high school|jshs|shs|h\.?\s*s\.?)\b", "", name)
    name = re.sub(r"\s+(high|school|secondary school)$", "", name.strip())
    # "Area" and geographic qualifiers are identity-bearing, not aliases.
    return re.sub(r"[^a-z0-9]", "", name)


def load_index():
    with gzip.open(INDEX, "rt") as stream:
        index = json.load(stream)
    if index["version"] != 1 or not index["schools"] or not index["piaa"]:
        raise ValueError("Incomplete frozen school lookup index")
    return index


def get_json(url):
    request = urllib.request.Request(url, headers={"User-Agent": "CheerScouting/3.0"})
    with urllib.request.urlopen(request, timeout=45) as response:
        return json.load(response)


def targeted_rows(path, school_id, **filters):
    url = CCD + path + "?" + urllib.parse.urlencode({
        "ncessch_num": int(school_id), "per_page": 100, **filters,
    })
    payload = get_json(url)
    rows = payload["results"]
    if not isinstance(rows, list) or payload["next"] is not None or payload["count"] != len(rows) or len(rows) > 1:
        raise ValueError("Incomplete targeted NCES response: " + url)
    for row in rows:
        if row["ncessch"] != school_id or row["year"] != 2024 or any(row[key] != value for key, value in filters.items()):
            raise ValueError("NCES ignored targeted school/year/grade filters: " + url)
    return rows, url


class ProfileParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cells, self.rows, self.text = [], [], []
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.cells = []
        if tag in ("td", "th"):
            self.cell = []

    def handle_data(self, text):
        self.text.append(text)
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.cells.append(" ".join(" ".join(self.cell).split()))
            self.cell = None
        if tag == "tr" and self.cells:
            self.rows.append(self.cells)


def get_profile(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 CheerScouting"})
    with urllib.request.urlopen(request, timeout=45) as response:
        return response.read().decode("utf-8")


def piaa_for(source, index, program_name=None):
    if source["state"] != "PA":
        return {"classification": None, "status": "outside-pa", "femaleEnrollment": None}, []
    names = {normalize(source["name"]), normalize(program_name or source["name"])}
    matches = [row for row in index["piaa"] if normalize(row["name"]) in names]
    if len(matches) != 1:
        return {"classification": None, "status": "unresolved", "femaleEnrollment": None}, []
    row = matches[0]
    profile = next((item for item in index["piaaProfiles"] if item["piaaId"] == row["piaaId"]), None)
    if profile is None:
        parser = ProfileParser()
        parser.feed(get_profile(row["schoolSource"]))
        text = " ".join(" ".join(parser.text).split())
        classes = [cells for cells in parser.rows if cells and re.search(r"\bCompetitive Spirit\b", cells[0])]
        if len(classes) != 1 or row["classification"] not in classes[0]:
            raise ValueError("PIAA profile lacks the expected official Competitive Spirit class")
        # A name alone is not sufficient evidence linking the PA campus.
        if normalize(source["city"]) not in normalize(text) or normalize(source["name"]) not in normalize(text):
            raise ValueError("PIAA profile identity/location could not be verified")
        female = re.search(r"Female Enrollment:?\s*([\d,]+)", text, re.I)
        if not female or int(female[1].replace(",", "")) != row["femaleEnrollment"]:
            raise ValueError("PIAA classification enrollment could not be verified")
    elif (normalize(profile["city"]) != normalize(source["city"])
          or profile["classification"] != row["classification"]
          or profile["femaleEnrollment"] != row["femaleEnrollment"]):
        return {"classification": None, "status": "unresolved", "femaleEnrollment": None}, [row["schoolSource"]]
    classification = {"AA": "2A", "AAA": "3A"}[row["classification"]]
    return {
        "classification": classification, "status": "official", "femaleEnrollment": row["femaleEnrollment"],
        "district": row["district"], "season": row["classificationSeason"],
        "source": row["classSource"], "schoolSource": row["schoolSource"],
        **({"enrollmentDate": profile["enrollmentDate"]} if profile else {}),
    }, [row["classSource"], row["schoolSource"]]


def enrich(school, index, audit, duplicate_name=False):
    school = copy.deepcopy(school)
    matches = [source for source in index["schools"] if normalize(source["name"]) == normalize(school["name"])]
    alias = index["aliases"].get(school["name"])
    if alias and not duplicate_name:
        matches = [source for source in index["schools"] if source["id"] == alias]
        if len(matches) != 1:
            raise ValueError("Reviewed alias missing from frozen index")
    citations = []
    if len(matches) != 1 or duplicate_name:
        school["candidates"] = [{key: source[key] for key in ("id", "name", "city", "state", "year", "source")} for source in matches]
        reason = "Ambiguous directory or duplicate Varsity program name; no identity guessed." if matches else "No match in the dated public/private lookup index; identity unresolved."
        return school, reason, [source["source"] for source in matches]
    source = copy.deepcopy(matches[0])
    if not source.get("city") or not source.get("state"):
        return school, "Selected dated directory record lacks supported city/state evidence.", [source["source"]]
    grades, grade_sources = {}, []
    if source["kind"] == "public":
        directory, url = targeted_rows("directory/2024/", source["ncesId"])
        citations.append(url)
        if not directory:
            return school, "Selected school has no 2024 NCES directory record.", citations
        row = directory[0]
        if (normalize(row["school_name"]) != normalize(source["name"]) or row["state_location"] != source["state"]
                or normalize(row["city_location"]) != normalize(source["city"])):
            raise ValueError("Targeted NCES identity differs from frozen index")
        source.update(lowGrade=row["lowest_grade_offered"], highGrade=row["highest_grade_offered"])
        for grade in range(9, 13):
            records, url = targeted_rows(f"enrollment/2024/grade-{grade}/race/sex/", source["ncesId"], race=99, sex=99)
            if records and records[0]["grade"] != grade:
                raise ValueError("NCES returned the wrong grade")
            value = records[0]["enrollment"] if records else None
            if value is not None and type(value) is not int:
                raise ValueError("NCES enrollment is not an integer or missing value")
            grades[str(grade)] = value if value is not None and value >= 0 else None
            grade_sources.append(url)
        complete_span = source["lowGrade"] <= 9 and source["highGrade"] >= 12
    else:
        # Per-grade PSS counts and imputation flags are retained survey evidence.
        # Check only this school's locator, not a new nationwide survey download.
        page = html.unescape(get_profile(source["source"]))
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", page))
        if not re.search(r"PSS Private School Universe Survey data for the 2023[–-]24 school year", text):
            raise ValueError("Private locator changed survey year; review the frozen evidence")
        if normalize(source["city"]) not in normalize(text) or normalize(source["name"]) not in normalize(text):
            raise ValueError("Private school locator identity/location mismatch")
        grades = source["grades"].copy()
        complete_span = source["completeGradeSpan"]
    complete = complete_span and all(type(grades.get(str(g))) is int and grades[str(g)] >= 0 for g in range(9, 13))
    caveat = ("Historical enrollment estimate; eligible additional/cooperative students and current registration are unverified."
              if complete else "Partial campus or missing/suppressed grade data; not a complete grades 9-12 count.")
    if source.get("singleGender") or source.get("imputed"):
        caveat += " Single-gender/cooperative or imputed survey values require eligibility review."
    school.update(
        city=source["city"], state=source["state"], cityType="NCES location city",
        identityStatus="reviewed-alias" if alias else "directory", identityName=source["name"], identitySource=source["source"],
        enrollment={
            "total": sum(grades.values()) if complete else None, "grades": grades, "complete": complete,
            "year": source["year"], "source": source.get("enrollmentSource", source["source"]),
            "gradeSources": grade_sources, "caveat": caveat,
        },
    )
    school["uca"]["estimatedDivision"] = ("DI" if school["enrollment"]["total"] >= 1400 else "DII") if complete else None
    school["piaa"], piaa_sources = piaa_for(source, index, school["name"])
    nationals = [row for row in audit["nationals"] if normalize(row["team"]) in {normalize(school["name"]), normalize(source["name"])}]
    school["pastNationals"] = {"status": "possible" if nationals else "not-found", "rows": copy.deepcopy(nationals)}
    if school["state"] == "PA":
        rows = [row for row in audit["piaa"] if normalize(row["team"]) in {normalize(school["name"]), normalize(source["name"])}]
        school["pastPiaa"] = {"status": "name-match" if rows else "not-found", "rows": copy.deepcopy(rows)}
    citations += [source["source"], source.get("enrollmentSource", source["source"]), *grade_sources, *piaa_sources]
    return school, "Targeted/cached historical evidence collected; registration and name-only Nationals remain unverified.", list(dict.fromkeys(citations))
