"""Incremental, fail-visible monitoring of official 2026-27 district sources."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
import copy
import datetime as dt
import fcntl
import hashlib
import html
from io import BytesIO
import json
import os
from pathlib import Path
import re
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

from bs4 import BeautifulSoup
from pypdf import PdfReader
from pypdf.errors import PyPdfError

import collect_district_results as collector

DATA = collector.DATA
EASTERN = ZoneInfo("America/New_York")
SPORT = re.compile(r"cheer|spirit", re.I)
RESULT = re.compile(r"results?|order.of.finish|standings|champions?\b|titles\b", re.I)
CURRENT = re.compile(r"2026\s*[-/]\s*(?:20)?27\b|26\s*[-/]\s*27\b")
OLD = re.compile(r"(?:20)?(?:1\d|2[0-5])\s*[-/]\s*(?:20)?\d{2}\b")
POLICY = (
    "Official-source discovery, not a statewide completeness check. Only the reviewed "
    "District 3 complete-sheet adapter imports standings. New formats, changed published "
    "results, inaccessible pages and ambiguous seasons require review. Existing rows and "
    "the manual all-district checkedAt are preserved."
)
PAGES = {
    1: [
        "https://www.piaad1.org/sports/winter-sports/competitive-spirit/general-information/",
        "https://www.piaad1.org/sports/winter-sports/competitive-spirit/championship-competition-information/",
    ],
    2: [
        "https://piaad2.org/sports/2026-district-ii-competitive-cheer-championships/",
        "https://piaad2.org/category/sports/competitivespirit/",
    ],
    3: ["https://piaad3.org/sports/cheerleading"],
    4: ["https://piaad4.net/championships/2026-27/"],
    5: ["https://district5.piaa.org/sports/index.html"],
    6: [
        "https://piaad6.org/cheer/",
        "https://apps.piaad6.org/d6/webapi/sportChair.action?sportChairId=19",
    ],
    7: ["https://wpial.org/tournaments/?id=9"],
    8: ["https://www.pghschools.org/departments/athletics/athletics-homepage"],
    9: ["https://piaad9.org/category/sports/competitive-spirit/"],
    10: ["https://www.piaadistrict10.org/tournaments"],
    11: ["https://districtxi.com/winter/competitive-spirit"],
    12: ["https://www.piaad12.org/competitive-cheer/"],
}
HOSTS = {urllib.parse.urlsplit(url).hostname for urls in PAGES.values() for url in urls}
HOSTS |= {"piaad1.org", "districtxi.com", "www.districtxi.com", "www.piaad12.org"}
CLOUD = "https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/piaadistrictiii.sidearmsports.com/"
STORAGE = "https://storage.googleapis.com/wzukusers/user-27645184/"
INFORMATION_DOCUMENTS = {
    "https://drive.google.com/file/d/1o919qWw3hGQfPz-8nPwDj1xTzq34Zs8m/view":
        "933b34da9a1c44b6883affe381a65311269fe7922a3df26223262aaa3adbafc1",
}


class SourceError(ValueError):
    pass


def safe_url(url):
    if re.search(r"\s", url):
        raise SourceError("Whitespace in source URL requires review")
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != "https" or parts.username or parts.password or parts.port not in (None, 443):
        raise SourceError("Unapproved source URL: " + url)
    if parts.hostname not in HOSTS and not url.startswith((CLOUD, STORAGE, "https://drive.google.com/", "https://drive.usercontent.google.com/download?")):
        raise SourceError("New result host needs review: " + url)
    return url


class Redirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request, response, code, message, headers, new_url):
        safe_url(new_url)
        return super().redirect_request(request, response, code, message, headers, new_url)


def fetch(url):
    safe_url(url)
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (CheerScouting official-results monitor)"})
    with urllib.request.build_opener(Redirects()).open(request, timeout=30) as response:
        content = response.read(12_000_001)
        if len(content) > 12_000_000 or not content:
            raise SourceError("Empty or oversized source: " + url)
        return content


def decode(content, url):
    try:
        return content.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise SourceError("Source is not recognized UTF-8 HTML: " + url) from error


def json_after(text, marker):
    match = re.search(marker, text)
    if not match:
        raise SourceError("Official structured discovery layout changed: " + marker)
    try:
        return json.JSONDecoder().raw_decode(text[match.end():].lstrip())[0]
    except json.JSONDecodeError as error:
        raise SourceError("Official structured discovery JSON is invalid") from error


def walk(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)


def season(text):
    text = urllib.parse.unquote(text)
    if CURRENT.search(text):
        return "current"
    dates = re.findall(r"(20\d{2})[-/](\d{1,2})[-/](\d{1,2})", text)
    if dates:
        return "current" if any("2026-07-01" <= f"{y}-{int(m):02}-{int(d):02}" <= "2027-06-30" for y, m, d in dates) else "old"
    if OLD.search(text):
        return "old"
    named_date = re.search(r"\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(20\d{2})", text, re.I)
    if named_date:
        day = dt.datetime.strptime(" ".join(named_date.groups()), "%B %d %Y").date().isoformat()
        return "current" if "2026-07-01" <= day <= "2027-06-30" else "old"
    years = re.findall(r"\b20\d{2}\b", text)
    return "old" if years and max(years) < "2026" else "unknown"


def anchors(soup, base, scoped=False):
    found = []
    for node in soup.select("a[href]"):
        if node.find_parent(["nav", "header", "footer"]):
            continue
        label = node.get_text(" ", strip=True)
        url = urllib.parse.urljoin(base, node["href"]).split("#")[0]
        context = node.find_parent("article")
        dated = context.select_one("time[datetime]") if context else None
        context_date = dated.get("datetime", "") if dated else ""
        if context and not context_date:
            date_node = context.select_one(".posts-date, .posted-on")
            context_date = date_node.get_text(" ", strip=True) if date_node else ""
        if SPORT.search(label + url) or scoped:
            found.append({"url": url, "label": label or url, "season": season(label + " " + url + " " + context_date)})
    return found


def discover(number, get=fetch):
    """Bounded known official indexes; no general-web search or arbitrary script execution."""
    links, visited, inline = [], [], False
    for url in PAGES[number]:
        content = decode(get(url), url)
        soup = BeautifulSoup(content, "html.parser")
        expected = soup.get_text(" ", strip=True)
        embedded_d6 = number == 6 and "Participating schools:" in expected and "Chair:" in expected
        athletics_d8 = number == 8 and soup.title and "Athletics" in soup.title.get_text()
        if not SPORT.search(expected) and not embedded_d6 and not athletics_d8 and number not in (3, 7, 10):
            raise SourceError("Expected Competitive Spirit/Cheer content missing: " + url)
        visited.append(url)
        if number == 3:
            objects = [json_after(script.get_text(), r"\bvar obj\s*=\s*") for script in soup.find_all("script") if re.search(r"\bvar obj\s*=", script.get_text()) and '"sports-nav"' in script.get_text()]
            if len(objects) != 1 or not isinstance(objects[0], dict) or not isinstance(objects[0].get("extra"), dict) or not SPORT.search(json.dumps(objects[0]["extra"].get("sport", {}))):
                raise SourceError("District 3 sport navigation missing/ambiguous")
            for item in walk(objects[0]):
                if isinstance(item.get("url"), str) and item["url"] and isinstance(item.get("title"), str):
                    target = urllib.parse.urljoin(url, item["url"])
                    links.append({"url": target, "label": item["title"], "season": season(target + " " + item["title"])})
        elif number == 7:
            model = json_after(content, r"\bvar vm\s*=\s*new Championship\(")
            if not isinstance(model, dict):
                raise SourceError("WPIAL championship model changed")
            parts = [html.unescape(value) for key, value in model.items() if key.startswith("custom_html") and isinstance(value, str)]
            if not parts or not SPORT.search(json.dumps(model)):
                raise SourceError("WPIAL championship content missing")
            for part in parts:
                fragment = BeautifulSoup(part, "html.parser")
                links.extend(anchors(fragment, url, scoped=True))
                inline |= has_standings(fragment)
        elif number == 10:
            files = json_after(content, r"\bvar SiteFilesMap\s*=\s*")
            if not isinstance(files, dict):
                raise SourceError("District 10 tournaments asset map changed")
            script_url = files.get("page-30")
            if not script_url:
                raise SourceError("District 10 tournaments data missing")
            script = decode(get(safe_url(script_url)), script_url)
            visited.append(script_url)
            model = json_after(script, r"PagesStructures\['30'\]\s*=\s*")
            for item in walk(model):
                asset = item.get("urlAddress") or {}
                if not isinstance(asset, dict):
                    raise SourceError("District 10 tournament asset shape changed")
                if asset.get("type") == "Asset":
                    info = asset.get("url", {})
                    if not isinstance(info, dict) or not isinstance(info.get("title"), str):
                        raise SourceError("District 10 tournament file metadata changed")
                    title = info.get("title", "")
                    if SPORT.search(title):
                        if info.get("ownerID") != 27645184 or info.get("storageServer") != 6 or not info.get("fileName"):
                            raise SourceError("District 10 asset host/layout changed")
                        target = STORAGE + "documents/" + urllib.parse.quote(info["fileName"], safe="/")
                        links.append({"url": target, "label": title, "season": season(title)})
            if not links:
                raise SourceError("District 10 Competitive Spirit assets missing")
        elif number == 4:
            rows = [row for row in soup.select("tr") if SPORT.search(row.get_text(" ", strip=True))]
            if not rows:
                raise SourceError("District 4 Competitive Spirit calendar row missing")
            for row in rows:
                links.extend(anchors(row, url, scoped=True))
            links.extend(anchors(soup, url))
            inline |= any(has_standings(row) for row in rows)
        elif number == 5:
            heading = soup.find(string=re.compile(r"^\s*Competitive Cheer\s*$", re.I))
            row = heading.find_parent("tr") if heading else None
            if row is None or row.find_next_sibling("tr") is None:
                raise SourceError("District 5 Competitive Cheer section missing")
            links.extend(anchors(row.find_next_sibling("tr"), url, scoped=True))
        else:
            scope = soup.select_one("main") or soup.select_one("article") or soup
            links.extend(anchors(scope, url, scoped=number in (1, 2, 6, 9, 11, 12)))
            inline |= has_standings(scope)
    # Follow one level of same-site sport pages (e.g. a newly posted championship
    # article); do not mistake an index's links for the complete result tables.
    portals = {}
    for item in links:
        target = urllib.parse.urlsplit(item["url"])
        if (item["season"] != "old" and target.hostname in HOSTS
                and (SPORT.search(target.path) or (SPORT.search(item["label"]) and re.search(r"championship|result", item["label"], re.I)))
                and not re.search(r"\.(?:pdf|docx?|xlsx?)(?:\?|$)", item["url"], re.I)
                and item["url"] not in visited):
            portals[item["url"]] = item
    if len(portals) > 12:
        raise SourceError("Sport discovery page inventory exceeded limit; review pagination/layout")
    for url in sorted(portals):
        body = decode(get(safe_url(url)), url)
        document = BeautifulSoup(body, "html.parser")
        scope = document.select_one("main") or document.select_one("article") or document
        if not SPORT.search(scope.get_text(" ", strip=True)):
            raise SourceError("Linked sport page lost expected content: " + url)
        visited.append(url)
        links.extend(anchors(scope, url, scoped=True))
        inline |= has_standings(scope)
    unique = {}
    for item in links:
        if item["url"].startswith(("https://", "http://")):
            old = unique.get(item["url"])
            if old is None or old["season"] == "unknown":
                unique[item["url"]] = item
    candidates = [item for item in unique.values() if item["season"] != "old" and RESULT.search(urllib.parse.unquote(item["label"] + " " + item["url"]))]
    documents = [item for item in unique.values() if item["season"] != "old" and re.search(r"\.pdf(?:\?|$)|drive.google.com/file/", item["url"], re.I)]
    if number == 4:
        candidates.extend(item for item in documents if "drive.google.com/file/" in item["url"] and item not in candidates)
    if len(candidates) > 40:
        raise SourceError("Result candidate inventory exceeded limit; review source layout")
    return {"indexes": visited, "candidates": sorted(candidates, key=lambda item: item["url"]), "documents": sorted(documents, key=lambda item: item["url"]), "inline": inline}


def has_standings(soup):
    return any(re.search(r"\b(?:team|school)\b", table.get_text(" ", strip=True), re.I) and re.search(r"\b(?:score|total)\b", table.get_text(" ", strip=True), re.I) and re.search(r"\b(?:place|rank)\b", table.get_text(" ", strip=True), re.I) for table in soup.select("table"))


def pdf_bytes(url, get):
    drive = re.fullmatch(r"https://drive\.google\.com/file/d/([A-Za-z0-9_-]+)/view", url)
    if drive:
        raw = get("https://drive.google.com/uc?export=download&id=" + drive.group(1))
        if not raw.startswith(b"%PDF-"):
            raise SourceError("Official Drive document is inaccessible or not downloadable PDF: " + url)
        return raw
    raw = get(url)
    if raw.startswith(b"%PDF-"):
        return raw
    soup = BeautifulSoup(decode(raw, url), "html.parser")
    downloads = [urllib.parse.urljoin(url, node["href"]) for node in soup.select("a[href]") if re.search(r"download|view full screen", node.get_text(" ", strip=True), re.I)]
    downloads = sorted(set(target for target in downloads if target.startswith(CLOUD) and urllib.parse.urlsplit(target).path.endswith(urllib.parse.urlsplit(url).path)))
    if len(downloads) != 1:
        raise SourceError("PDF returned an unrecognized HTML viewer: " + url)
    raw = get(safe_url(downloads[0]))
    if not raw.startswith(b"%PDF-"):
        raise SourceError("Official download is not PDF: " + downloads[0])
    return raw


def inspect_pdf(raw):
    reader = PdfReader(BytesIO(raw))
    if not reader.pages or len(reader.pages) > 30:
        raise SourceError("Unexpected result PDF page inventory")
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    if not text.strip():
        raise SourceError("Image-only/unreadable PDF requires reviewed OCR adapter")
    return text


def accepted_d3(raw, previous, source):
    if source != collector.SOURCE:
        raise SourceError("New District 3 result URL needs reviewed identity/inventory mapping")
    old = next((item for item in previous["inventories"] if item["id"] == "d3-complete"), None)
    digest = hashlib.sha256(raw).hexdigest()
    if old:
        if old["sourceSha256"] != digest:
            raise SourceError("Published District 3 source changed; original standings retained pending correction review")
        return None
    with tempfile.NamedTemporaryFile(suffix=".pdf") as handle:
        handle.write(raw)
        handle.flush()
        rows = collector.parse_district3(handle.name)
    return collector.district3_inventory(raw), rows


def check_district(number, previous, get=fetch):
    discovered = discover(number, get)
    candidates, additions, problems = [], [], []
    for item in sorted(discovered["candidates"], key=lambda item: item["url"]):
        entry = {**item, "sha256": None, "status": "needs-review"}
        try:
            safe_url(item["url"])
            if not re.search(r"\.pdf(?:\?|$)|drive.google.com/file/", item["url"], re.I):
                raise SourceError("Result/news link requires a reviewed complete-results adapter")
            raw = pdf_bytes(item["url"], get)
            entry["sha256"] = hashlib.sha256(raw).hexdigest()
            if item["url"] in INFORMATION_DOCUMENTS:
                if entry["sha256"] != INFORMATION_DOCUMENTS[item["url"]]:
                    raise SourceError("Reviewed information document changed; inspect it for newly posted results")
                entry["status"] = "verified-information"
            elif number == 3 and item["url"] == collector.SOURCE:
                result = accepted_d3(raw, previous, item["url"])
                if result:
                    additions.append(result)
                entry["status"] = "captured" if result else "unchanged"
            elif season(inspect_pdf(raw)) == "old":
                entry["status"] = "prior-season"
            elif any(source["url"].split("#")[0] == item["url"] for source in previous["districts"][number-1]["evidence"]) and number == 3 and "2026-27_D3_Results.pdf" in item["url"]:
                collector.check_district3_finish(raw, previous["rows"] + [row for _, rows in additions for row in rows])
                entry["status"] = "verified-companion"
            else:
                raise SourceError("New result format/season needs review; no standings imported")
        except (ValueError, OSError, urllib.error.URLError, PyPdfError) as error:
            entry["detail"] = str(error)
            problems.append(str(error))
        candidates.append(entry)
    # Known published tables must still be discoverable and byte-identical.
    for inventory in previous["inventories"]:
        if number in inventory["districts"] and not any(item["url"] == inventory["source"] and item["status"] == "unchanged" for item in candidates):
            problems.append("Published source missing/unverified in discovery: " + inventory["source"])
    if discovered["inline"]:
        problems.append("Possible inline standings require a reviewed table adapter")
    if problems:
        additions = []
        for item in candidates:
            if item["status"] == "captured":
                item.update(status="needs-review", detail="District has another unverified result source; no partial district import.")
    status = "needs-review" if problems else "captured" if additions else "unchanged" if any(item["status"] == "unchanged" for item in candidates) else "pending"
    reason = "; ".join(problems) if problems else (
        "Complete supported source captured." if additions else
        "Published supported source unchanged; no additional results captured." if status == "unchanged" else
        "No supported new results captured on the bounded official indexes. This is not proof of absence, completion or a complete statewide search."
    )
    if number == 4:
        reason += (" The fingerprint-verified Drive document is a championship handbook, not results; changed contents require review."
                   if any(item["status"] == "verified-information" for item in candidates)
                   else " New Drive result formats require a reviewed complete-results adapter.")
    return {"number": number, "status": status, "reason": reason, "indexes": discovered["indexes"], "candidates": candidates, "documents": discovered["documents"]}, additions


def incremental(previous, get=fetch, now=None):
    candidate = copy.deepcopy(previous)
    recorded = (now or dt.datetime.now(EASTERN)).astimezone(EASTERN).isoformat(timespec="seconds")
    old_attempts = {item["number"]: item for item in previous.get("automation", {}).get("districts", [])}

    def attempt(number):
        try:
            return check_district(number, previous, get)
        except (ValueError, OSError, urllib.error.URLError, PyPdfError) as error:
            return {"number": number, "status": "error", "reason": str(error), "indexes": PAGES[number], "candidates": [], "documents": []}, []

    attempts = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        for report, additions in pool.map(attempt, range(1, 13)):
            old = old_attempts.get(report["number"])
            comparable = {key: value for key, value in (old or {}).items() if key != "recordedAt"}
            if old and old["status"] == "captured" and report["status"] == "unchanged":
                stable = copy.deepcopy(report)
                stable.update(status=old["status"], reason=old["reason"])
                captured = {item["url"]: item["sha256"] for item in old["candidates"] if item["status"] == "captured"}
                for item in stable["candidates"]:
                    if item["status"] == "unchanged" and item["sha256"] == captured.get(item["url"]):
                        item["status"] = "captured"
                if stable == comparable:
                    report = stable
            report["recordedAt"] = old["recordedAt"] if comparable == report else recorded
            attempts.append(report)
            for inventory, rows in additions:
                inventory["verifiedAt"] = recorded
                candidate["inventories"].append(inventory)
                candidate["rows"].extend(rows)
                district = candidate["districts"][report["number"]-1]
                district.update(status="published", eventDate=inventory["eventDate"])
                district["note"] = "Complete supported official result source captured automatically; original source labels and missing fields retained."
    candidate["automation"] = {"version": 1, "policy": POLICY, "districts": attempts}
    return candidate, [item for item in attempts if item["status"] in ("error", "needs-review")]


def atomic_replace(path, candidate, expected):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, prefix=".district-", suffix=".json", delete=False) as handle:
            temporary = Path(handle.name)
            json.dump(candidate, handle, indent=2, ensure_ascii=True, allow_nan=False)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        collector.validate(temporary)
        if path.read_bytes() != expected:
            raise SourceError("District dataset changed during refresh; refusing to overwrite")
        temporary.replace(path)
    finally:
        if temporary:
            temporary.unlink(missing_ok=True)


@contextmanager
def writer_lock(path):
    with (path.parent / ".district-refresh.lock").open("a") as handle:
        fcntl.flock(handle, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(handle, fcntl.LOCK_UN)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check-live", action="store_true", help="Non-writing discovery and validation")
    args = parser.parse_args()
    with writer_lock(DATA):
        collector.validate(DATA)
        before = DATA.read_bytes()
        previous = json.loads(before)
        candidate, failures = incremental(previous)
        # Validate even in dry-run mode; a partial/invalid candidate never reaches disk.
        with tempfile.NamedTemporaryFile(mode="w", suffix=".json") as handle:
            json.dump(candidate, handle, allow_nan=False)
            handle.flush()
            collector.validate(handle.name)
        for report in candidate["automation"]["districts"]:
            print(f"District {report['number']}: {report['status']} - {report['reason']}")
            if report["status"] in ("error", "needs-review"):
                message = report["reason"].replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
                print(f"::error title=District {report['number']} source requires attention::{message}")
        if not args.check_live and candidate != previous:
            atomic_replace(DATA, candidate, before)
            print("Validated district results/source-state changes saved; failed source standings preserved.")
        else:
            print("Non-writing check." if args.check_live else "No district changes; original bytes/checkpoints retained.")
        return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
