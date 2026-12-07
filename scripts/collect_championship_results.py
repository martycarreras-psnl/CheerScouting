"""Build the separate historical archive; never alter the fixed CV audit or refresh."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import subprocess
import tempfile

import jsonschema

import championship_nationals
import championship_piaa

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "data/championship-results-2026.json"
SCHEMA = ROOT / "data/championship-results-2026.schema.json"


def validate(data):
    schema = json.loads(SCHEMA.read_text())
    jsonschema.Draft202012Validator(schema, format_checker=jsonschema.FormatChecker()).validate(data)
    expected = {"piaa": (17, 187), "nationals-di": (26, 395), "nationals-dii": (21, 265)}
    for event, (tables, rows) in expected.items():
        actual = (sum(item["eventId"] == event for item in data["inventories"]),
                  sum(row["eventId"] == event for row in data["rows"]))
        if actual != (tables, rows):
            raise ValueError(f"Incomplete checked official inventory for {event}: {actual}, expected {(tables, rows)}")
    result = subprocess.run(
        ["node", "-e", "const fs=require('node:fs');require('./scripts/championships.js').validate(JSON.parse(fs.readFileSync(0,'utf8')));"],
        input=json.dumps(data), text=True, capture_output=True, cwd=ROOT,
    )
    if result.returncode:
        raise ValueError(result.stderr)


def compare_fixed_audit(data):
    audit = json.loads((ROOT / "data/championships-2026.json").read_text())
    def fingerprint(row, old=False):
        round_name = row["round"]
        group = row["round"].partition(" - ")[2] if old else row["group"]
        if old:
            round_name = "Preliminaries" if round_name.startswith("Prelims") else "Semi-Finals" if round_name.startswith("Semi-Finals") else round_name
        return (row["division"], round_name, group, row["team"] if old else row["program"],
                row["rank"], row["raw"], row["deductions"], row["score"], row["rawLabel"],
                row["scoreLabel"], row["source"])
    for event, key in [("piaa", "piaa"), ("nationals", "nationals")]:
        expected = audit[key]
        if event == "nationals":
            expected = [row for row in expected if not championship_nationals.exclusion(row["division"])]
        else:
            expected = [row for row in expected if row["round"] == "Finals"]
        actual = [row for row in data["rows"] if row["eventId"].startswith(event) and (event != "piaa" or row["round"] == "Finals")]
        if Counter(fingerprint(row, True) for row in expected) != Counter(fingerprint(row) for row in actual):
            raise ValueError(f"New {event} archive differs from retained source scores; review, never change CV audit silently")


def collect(cache_dir):
    cache_dir = Path(cache_dir)
    nationals = championship_nationals.collect(cache_dir)
    piaa = championship_piaa.collect(cache_dir)
    # The timestamp belongs to the acquired source snapshots, not an offline rerun.
    snapshots = [cache_dir / f"piaa-{i}.pdf" for i in range(17)]
    snapshots += [cache_dir / f"{id}.json" for id in ("36965", "36966", "36950", "36951")]
    retrieved = datetime.fromtimestamp(max(path.stat().st_mtime for path in snapshots), timezone.utc).isoformat()
    data = {
        "version": 1, "year": 2026, "retrievedAt": retrieved,
        "events": [piaa["event"], *nationals["events"]],
        "inventories": [*piaa["inventories"], *nationals["inventories"]],
        "rows": [*piaa["rows"], *nationals["rows"]],
        "excluded": nationals["excluded"], "categories": nationals["categories"],
        "gaps": [*piaa["gaps"], *nationals["gaps"]],
    }
    validate(data)
    compare_fixed_audit(data)
    return data


def atomic_replace(data, output=OUTPUT):
    validate(data)
    output = Path(output)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent,
                                     prefix=output.name + ".", suffix=".tmp", delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(data, stream, ensure_ascii=False, indent=2)
        stream.write("\n")
        stream.flush()
        os.fsync(stream.fileno())
    try:
        os.replace(temporary, output)
    finally:
        temporary.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-cache", type=Path, help="Complete officially acquired source snapshot directory")
    parser.add_argument("--validate", action="store_true", help="Validate checked-in archive without network or writes")
    parser.add_argument("--check", action="store_true", help="Parse/validate source inventory without replacing archive")
    args = parser.parse_args()
    if args.validate:
        data = json.loads(OUTPUT.read_text())
        validate(data)
        compare_fixed_audit(data)
    else:
        if not args.source_cache:
            parser.error("--source-cache is required; never rebuild from the Finals-only audit")
        data = collect(args.source_cache)
        if not args.check:
            atomic_replace(data)
    print(f"Valid championship v1: {len(data['inventories'])} full source tables, {len(data['rows'])} records")


if __name__ == "__main__":
    main()
