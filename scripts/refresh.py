"""Incrementally refresh new/pending regionals and research only new Varsity IDs."""
import argparse
import collections
from contextlib import contextmanager
import copy
import datetime as dt
import fcntl
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

from jsonschema import Draft202012Validator, FormatChecker

import collect_results
import collect_schedule
import research_schools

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
        for school in [*data["schools"], *data["planning"]["schools"]]:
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


def reconcile(previous, regional, audit, research_new=False):
    if regional["year"] != previous["year"] or regional["months"] != previous["months"]:
        raise ValueError("Refresh cannot silently change the configured scope")
    if not {event["id"] for event in previous["events"]} <= {event["id"] for event in regional["events"]}:
        raise ValueError("Refresh lost previously collected events")
    if not {row["id"] for row in previous["rows"]} <= {row["id"] for row in regional["rows"]}:
        raise ValueError("Refresh lost previously collected standings; source correction requires review")
    for key in ("events", "rows"):
        if not {item["id"] for item in previous["planning"][key]} <= {item["id"] for item in regional["planning"][key]}:
            raise ValueError("Refresh lost previously collected planning observations; correction requires review")
    result = copy.deepcopy(regional)
    result["schemaVersion"] = 4
    result["resultsRefresh"] = copy.deepcopy(regional["resultsRefresh"])
    result["resultsRange"] = collect_results.RESULTS_RANGE.copy()
    result["scheduleEvents"] = copy.deepcopy(regional["scheduleEvents"])
    result["scheduleResearch"] = copy.deepcopy(previous.get("scheduleResearch", {}))
    result["schoolResearch"] = copy.deepcopy(previous["schoolResearch"])
    result["championshipResearch"] = copy.deepcopy(previous["championshipResearch"])
    existing = {school["id"]: school for school in [*previous["schools"], *previous["planning"]["schools"]]}
    main_ids = set()
    by_school = collections.defaultdict(list)
    for row in result["rows"]:
        main_ids.add("varsity:" + row["id"].rsplit("-", 1)[-1])
    for row in [*result["rows"], *result["planning"]["rows"]]:
        program_id = row["id"].rsplit("-", 1)[-1]
        if not program_id.isdigit():
            raise ValueError("Results row lacks a numeric Varsity program ID")
        row["schoolId"] = "varsity:" + program_id
        by_school[row["schoolId"]].append(row)
    schools = []
    audit = copy.deepcopy(audit)
    overrides = read(OVERRIDES)
    index = None
    program_names = {school_id: rows[0]["team"] for school_id, rows in by_school.items()}
    duplicate_names = collections.Counter(research_schools.normalize(name) for name in program_names.values())
    for school_id, rows in by_school.items():
        school = copy.deepcopy(existing[school_id]) if school_id in existing else unknown_school(school_id.split(":")[1], rows[0]["team"], audit)
        if school_id not in existing and research_new:
            if len({row["team"] for row in rows}) != 1:
                raise ValueError("New program ID has conflicting names; research needs review")
            if index is None:
                index = research_schools.load_index()
            school, reason, sources = research_schools.enrich(
                school, index, audit, duplicate_names[research_schools.normalize(school["name"])] > 1)
            result["resultsRefresh" if school_id in main_ids else "planning"]["schoolAttempts"].append({
                "schoolId": school_id, "status": "unresolved" if school["identityStatus"] == "unresolved" else "resolved",
                "attemptedAt": regional["asOf"], "reason": reason, "sources": sources,
            })
        elif school_id not in existing:
            result["resultsRefresh" if school_id in main_ids else "planning"]["schoolAttempts"].append({
                "schoolId": school_id, "status": "retained", "attemptedAt": None,
                "reason": "Unresearched replacement record; no external lookup was requested.", "sources": [],
            })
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
    ordering = lambda school: (school["name"], school["state"] or "", school["city"] or "", school["id"])
    result["schools"] = sorted((school for school in schools if school["id"] in main_ids), key=ordering)
    result["planning"]["schools"] = sorted((school for school in schools if school["id"] not in main_ids), key=ordering)
    # A previously planning-only ID may later enter the Small main view.
    moved_attempts = [attempt for attempt in result["planning"]["schoolAttempts"] if attempt["schoolId"] in main_ids]
    result["planning"]["schoolAttempts"] = [attempt for attempt in result["planning"]["schoolAttempts"] if attempt["schoolId"] not in main_ids]
    result["resultsRefresh"]["schoolAttempts"].extend(moved_attempts)
    schools = result["schools"]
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


def atomic_replace(path, data, expected=None):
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
        if expected is not None and path.read_bytes() != expected:
            raise ValueError("Dataset changed during refresh; refusing to overwrite concurrent work")
        os.replace(temporary, path)
    finally:
        if temporary and temporary.exists():
            temporary.unlink()


@contextmanager
def refresh_lock(path):
    # Keep the lock inode in place: deleting it allows overlapping writers to
    # acquire different locks. It is ignored and never published.
    with (Path(path).parent / ".refresh.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def incremental(previous, as_of=None, backfill=False):
    delta = collect_results.collect_incremental(previous, as_of=as_of, backfill=backfill)
    candidate = copy.deepcopy(previous)
    candidate["events"].extend(delta["events"])
    candidate["rows"].extend(delta["rows"])
    candidate["planning"]["events"].extend(delta["planningEvents"])
    candidate["planning"]["rows"].extend(delta["planningRows"])
    candidate["planning"]["pendingEvents"] = delta["planningPendingEvents"]
    candidate["resultsRefresh"]["pendingEvents"] = delta["pendingEvents"]
    candidate["scheduleEvents"] = collect_schedule.reconcile_status(
        candidate["scheduleEvents"], candidate["events"], delta["asOf"])
    # No-op checks do not advance unrelated metadata or create daily commits.
    # Keeping the older cutoff is safe: complete IDs are always excluded.
    if candidate == previous:
        return previous
    candidate["asOf"] = delta["asOf"]
    candidate = reconcile(previous, candidate, read(AUDIT), research_new=True)
    candidate["retrievedAt"] = dt.datetime.now(collect_results.EASTERN).isoformat()
    candidate["resultsRefresh"]["checkedThrough"] = delta["asOf"]
    candidate["planning"]["asOf"] = delta["asOf"]
    through = dt.datetime.fromisoformat(delta["asOf"]).strftime("%B %d, %Y")
    candidate["scope"] = (
        f"Events whose titles contain UCA and Regional, October 2026–January 2027, through {through} Eastern. "
        "Small Varsity variants only; Junior Varsity and Non Tumbling excluded. "
        "Incremental new/pending events only; existing standings and scheduled source inventory are retained."
    )
    candidate["notes"] = [
        f"Coverage stops at {through} Eastern; events absent from discovery require a reviewed backfill."
        if note.startswith("Coverage stops at ") else note for note in candidate["notes"]
    ]
    return candidate


def planning_backfill(previous):
    delta = collect_results.collect_planning_backfill(previous)
    candidate = copy.deepcopy(previous)
    candidate["planning"]["events"].extend(delta["events"])
    candidate["planning"]["rows"].extend(delta["rows"])
    candidate["planning"]["pendingEvents"] = delta["pendingEvents"]
    if candidate == previous:
        return previous
    candidate["planning"]["asOf"] = delta["asOf"]
    # School research was performed now, but this job did not check new results.
    snapshot = candidate["asOf"]
    candidate["asOf"] = delta["asOf"]
    candidate = reconcile(previous, candidate, read(AUDIT), research_new=True)
    candidate["asOf"] = snapshot
    candidate["retrievedAt"] = dt.datetime.now(collect_results.EASTERN).isoformat()
    return candidate


def retry_school(previous, school_id):
    all_schools = [*previous["schools"], *previous["planning"]["schools"]]
    school = next((school for school in all_schools if school["id"] == school_id), None)
    if school is None or school["identityStatus"] != "unresolved" or school_id in read(OVERRIDES):
        raise ValueError("Manual research retry requires an existing unresolved, non-overridden Varsity ID")
    candidate = copy.deepcopy(previous)
    duplicate = sum(research_schools.normalize(s["name"]) == research_schools.normalize(school["name"]) for s in all_schools) > 1
    school, reason, sources = research_schools.enrich(school, research_schools.load_index(), read(AUDIT), duplicate)
    candidate["schools"] = [school if s["id"] == school_id else s for s in candidate["schools"]]
    candidate["planning"]["schools"] = [school if s["id"] == school_id else s for s in candidate["planning"]["schools"]]
    attempted_at = dt.datetime.now(collect_results.EASTERN).isoformat()
    for attempt in [*candidate["resultsRefresh"]["schoolAttempts"], *candidate["planning"]["schoolAttempts"]]:
        if attempt["schoolId"] == school_id:
            attempt.update(status="unresolved" if school["identityStatus"] == "unresolved" else "resolved",
                           attemptedAt=attempted_at, reason=reason, sources=sources)
    candidate = reconcile(candidate, candidate, read(AUDIT))
    candidate["retrievedAt"] = dt.datetime.now(collect_results.EASTERN).isoformat()
    return candidate


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--validate", action="store_true", help="Validate local data without network or writes")
    parser.add_argument("--check-live", action="store_true", help="Collect and validate live candidate without replacing data")
    parser.add_argument("--backfill", action="store_true", help="Manually collect missing historical event IDs; never re-fetch complete events")
    parser.add_argument("--research-school", metavar="varsity:ID", help="Explicitly retry one unresolved school only; no results/schedule fetch")
    parser.add_argument("--planning-backfill", action="store_true", help="One-time broader Varsity planning collection for missing completed event IDs; retained Small tables are not fetched")
    args = parser.parse_args()
    if args.research_school and args.backfill:
        parser.error("Research retry and results backfill are separate operations")
    if args.planning_backfill and (args.research_school or args.backfill):
        parser.error("Planning backfill is a separate manual operation")
    if args.validate:
        validate(read(DATA))
        return
    with refresh_lock(DATA):
        original = DATA.read_bytes()
        previous = read(DATA)
        validate(previous)
        candidate = planning_backfill(previous) if args.planning_backfill else retry_school(previous, args.research_school) if args.research_school else incremental(previous, backfill=args.backfill)
        validate(candidate)
        if candidate == previous:
            print("Successful no-op: no new results or availability changes; JSON/checkpoint unchanged.")
        elif args.check_live:
            print("Live incremental candidate validated; published JSON/checkpoint unchanged.")
        else:
            atomic_replace(DATA, candidate, expected=original)
            print("Validated incremental refresh replaced data/scouting.json and checkpoint atomically.")


if __name__ == "__main__":
    main()
