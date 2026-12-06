"""Refresh only regional results; retain curated school and fixed championship evidence."""
import argparse
import collections
import copy
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

from jsonschema import Draft202012Validator, FormatChecker

import collect_results
import collect_schedule

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/scouting.json"
SCHEMA = ROOT / "data/scouting.schema.json"
AUDIT = ROOT / "data/championships-2026.json"
OVERRIDES = ROOT / "data/school-overrides.json"


def read(path):
    return json.loads(Path(path).read_text(), parse_constant=lambda value: (_ for _ in ()).throw(ValueError("Nonfinite JSON: " + value)))


def validate(data):
    schema = read(SCHEMA)
    Draft202012Validator(schema, format_checker=FormatChecker()).validate(data)
    with tempfile.NamedTemporaryFile(mode="w", suffix=".json") as candidate:
        json.dump(data, candidate, allow_nan=False)
        candidate.flush()
        subprocess.run(["node", str(ROOT / "scripts/validate.js"), candidate.name], check=True)
    audit = read(AUDIT)
    for kind, field in [("nationals", "pastNationals"), ("piaa", "pastPiaa")]:
        rows = {(row["source"], row["id"]): row for row in audit[kind]}
        if len(rows) != len(audit[kind]) or data["championshipResearch"][kind + "Rows"] != len(rows):
            raise ValueError("Championship audit count/identity mismatch")
        for school in data["schools"]:
            for row in (school[field] or {}).get("rows", []):
                if rows.get((row["source"], row["id"])) != row:
                    raise ValueError("Historical championship record differs from retained audit")
    overrides = read(OVERRIDES)
    for school in data["schools"]:
        override = overrides.get(school["id"])
        if override:
            if school["name"] != override["expectedName"]:
                raise ValueError("Explicit school override program name differs")
            for key, value in override.items():
                if key not in ("expectedName", "estimatedDivision", "pastNationalsStatus", "pastPiaaStatus") and school.get(key) != value:
                    raise ValueError("Explicit school override was lost: " + key)
            if school["uca"]["estimatedDivision"] != override["estimatedDivision"]:
                raise ValueError("Explicit enrollment estimate was lost")
            if school["pastNationals"]["rows"] and school["pastNationals"]["status"] != override["pastNationalsStatus"]:
                raise ValueError("Ambiguous historical Nationals identity must remain possible")


def uca_for(rows, estimate):
    reports = {}
    for row in rows:
        match = re.search(r"\bDivision (II|I)\b", row["division"])
        if match:
            division = "D" + match[1]
            reports[division, row["source"]] = {"division": division, "label": row["division"], "source": row["source"]}
    divisions = sorted({report["division"] for report in reports.values()})
    return {
        "division": divisions[0] if len(divisions) == 1 else None if divisions else estimate,
        "basis": "regional" if len(divisions) == 1 else "conflict" if divisions else "estimate" if estimate else "unknown",
        "estimatedDivision": estimate, "reported": list(reports.values()),
        "review": len(divisions) > 1 or bool(estimate and divisions and estimate not in divisions),
    }


def name_key(name):
    # Do not strip "Area": Freedom and Freedom Area are distinct programs.
    return re.sub(r"[^a-z0-9]", "", re.sub(r"\s+(high school|high|hs|school)$", "", name.casefold().strip()))


def unknown_school(program_id, name, audit):
    nationals = [row for row in audit["nationals"] if name_key(row["team"]) == name_key(name)]
    return {
        "id": "varsity:" + program_id, "varsityId": program_id, "name": name,
        "city": None, "state": None, "cityType": "Unresolved", "identityStatus": "unresolved",
        "identityName": None, "identitySource": None, "candidates": [], "enrollment": None,
        "uca": uca_for([], None),
        "piaa": {"classification": None, "status": "unresolved", "femaleEnrollment": None},
        "pastNationals": {"status": "possible" if nationals else "not-found", "rows": nationals},
        "pastPiaa": None,
    }


def reconcile(previous, regional, audit):
    if regional["year"] != previous["year"] or regional["months"] != previous["months"]:
        raise ValueError("Refresh cannot silently change the configured scope")
    if not {event["id"] for event in previous["events"]} <= {event["id"] for event in regional["events"]}:
        raise ValueError("Refresh lost previously collected events")
    if not {row["id"] for row in previous["rows"]} <= {row["id"] for row in regional["rows"]}:
        raise ValueError("Refresh lost previously collected standings; source correction requires review")
    result = copy.deepcopy(regional)
    result["schemaVersion"] = 2
    result["resultsRange"] = collect_results.RESULTS_RANGE.copy()
    result["scheduleEvents"] = copy.deepcopy(previous.get("scheduleEvents", []))
    result["scheduleResearch"] = copy.deepcopy(previous.get("scheduleResearch", {}))
    result["schoolResearch"] = copy.deepcopy(previous["schoolResearch"])
    result["championshipResearch"] = copy.deepcopy(previous["championshipResearch"])
    existing = {school["id"]: school for school in previous["schools"]}
    by_school = collections.defaultdict(list)
    for row in result["rows"]:
        program_id = row["id"].rsplit("-", 1)[-1]
        if not program_id.isdigit():
            raise ValueError("Results row lacks a numeric Varsity program ID")
        row["schoolId"] = "varsity:" + program_id
        by_school[row["schoolId"]].append(row)
    schools = []
    audit = copy.deepcopy(audit)
    overrides = read(OVERRIDES)
    for school_id, rows in by_school.items():
        school = copy.deepcopy(existing[school_id]) if school_id in existing else unknown_school(school_id.split(":")[1], rows[0]["team"], audit)
        override = overrides.get(school_id)
        if override:
            if any(row["team"] != override["expectedName"] for row in rows):
                raise ValueError("Explicit school override program name changed; identity needs review")
            for key, value in override.items():
                if key not in ("expectedName", "estimatedDivision", "pastNationalsStatus", "pastPiaaStatus"):
                    school[key] = copy.deepcopy(value)
            school["uca"]["estimatedDivision"] = override["estimatedDivision"]
            for kind, field in [("Nationals", "pastNationals"), ("Piaa", "pastPiaa")]:
                if school[field] and school[field]["rows"]:
                    school[field]["status"] = override["past" + kind + "Status"]
        school["uca"] = uca_for(rows, school["uca"]["estimatedDivision"])
        schools.append(school)
    names = collections.Counter(name_key(school["name"]) for school in schools)
    for school in schools:
        if names[name_key(school["name"])] > 1:
            for field in ("pastNationals", "pastPiaa"):
                if school[field] and school[field]["status"] == "name-match":
                    school[field]["status"] = "possible"
    result["schools"] = sorted(schools, key=lambda school: (school["name"], school["state"] or "", school["city"] or "", school["id"]))
    research = result["schoolResearch"]
    research.update({
        "programs": len(schools), "matched": sum(s["identityStatus"] != "unresolved" for s in schools),
        "unresolvedIdentity": sum(s["identityStatus"] == "unresolved" for s in schools),
        "reportedUca": sum(s["uca"]["basis"] == "regional" for s in schools),
        "estimatedUca": sum(s["uca"]["basis"] == "estimate" for s in schools),
        "officialPiaa": sum(s["piaa"]["status"] == "official" for s in schools),
        "reviewUca": sum(s["uca"]["review"] for s in schools),
    })
    for kind, field in [("nationals", "pastNationals"), ("piaa", "pastPiaa")]:
        for suffix, status in [("Matched", "name-match"), ("Possible", "possible")]:
            result["championshipResearch"][kind + suffix] = sum(bool(s[field] and s[field]["status"] == status) for s in schools)
    return result


def atomic_replace(path, data):
    validate(data)
    path = Path(path)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, prefix=".scouting-", suffix=".json", delete=False) as output:
            temporary = Path(output.name)
            json.dump(data, output, ensure_ascii=False, indent=2, allow_nan=False)
            output.write("\n")
            output.flush()
            os.fsync(output.fileno())
        validate(read(temporary))
        os.replace(temporary, path)
    finally:
        if temporary and temporary.exists():
            temporary.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--validate", action="store_true", help="Validate local data without network or writes")
    parser.add_argument("--check-live", action="store_true", help="Collect and validate live candidate without replacing data")
    args = parser.parse_args()
    previous = read(DATA)
    validate(previous)
    if args.validate:
        return
    schedule, research = collect_schedule.collect(previous["scheduleEvents"])
    regional = collect_results.collect(pending_schedule=schedule)
    candidate = reconcile(previous, regional, read(AUDIT))
    candidate["scheduleEvents"] = collect_schedule.reconcile_status(schedule, candidate["events"], research["asOf"])
    candidate["scheduleResearch"] = research
    validate(candidate)
    if args.check_live:
        print("Live candidate validated; published JSON unchanged.")
    else:
        atomic_replace(DATA, candidate)
        print("Validated regional refresh replaced data/scouting.json.")


if __name__ == "__main__":
    main()
