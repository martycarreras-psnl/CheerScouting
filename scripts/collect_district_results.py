"""Validate district data or deliberately import a reviewed District 3 PDF."""

import argparse
from collections import Counter
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
import tempfile

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/district-results-2026-2027.json"
SOURCE = "https://piaad3.org/documents/2026/12/5/2026-27_D3_Complete_Results.pdf"
EXPECTED = {"AA Large": 1, "AA Small": 7, "AAA Small": 9, "AAA Large": 5, "AAA CO-ED": 5}
ROW = re.compile(
    r"^\s*(.*?)\s+(AAA? (?:Large|Small|CO-ED))\s+([A-Z])\s+"
    + r"\s+".join([r"(\d+(?:\.\d+)?)"] * 7)
    + r"(.*)$"
)


def parse_district3(path):
    reader = PdfReader(path)
    if len(reader.pages) != 1:
        raise ValueError("District 3 source page inventory changed; review the entire PDF")
    text = reader.pages[0].extract_text(extraction_mode="layout")
    if not re.search(r"2026-27 PIAA DISTRICT III.*COMPETITIVE SPIRIT CHAMPIONSHIP RESULTS", text):
        raise ValueError("Not the checked 2026-27 District 3 complete results")
    rows = []
    class_ranks = {}
    for line in text.splitlines():
        match = ROW.match(line)
        ranking_columns = match.group(11) if match else line
        # These are separate published tables, not ranks derived from scores.
        for ranking in re.finditer(r"(?<!\S)(\d+)\s{2,}([A-Za-z][A-Za-z -]*?)\s{2,}(\d+(?:\.\d+)?)(?=\s|$)", ranking_columns):
            rank, team, score = ranking.groups()
            key = team.strip()
            if key in class_ranks:
                raise ValueError("Duplicate/ambiguous published class ranking")
            class_ranks[key] = (rank, score)
        if not match:
            continue
        team, division, panel, one, two, three, total, deductions, final, rank, _ = match.groups()
        rows.append({
            "id": f"d3:page:1:row:{len(rows)+1}",
            "inventoryId": "d3-complete",
            "team": team.strip(), "division": division, "round": None, "group": None,
            "panel": panel, "rank": rank, "tie": None,
            "classRank": None, "qualification": None,
            "scores": {"Score 1": one, "Score 2": two, "Score 3": three,
                       "Total": total, "Deductions": deductions, "Final Total": final},
            "scoreLabel": "Final Total", "score": float(final),
            "source": SOURCE + "#page=1", "sourceOrder": len(rows)+1
        })
    if Counter(row["division"] for row in rows) != EXPECTED or len(class_ranks) != 27:
        raise ValueError("Incomplete District 3 division/class-ranking inventory")
    for row in rows:
        rank, score = class_ranks[row["team"]]
        if float(score) != row["score"]:
            raise ValueError("Published class score differs from division score")
        row["classRank"] = rank
    return rows


def validate(path):
    subprocess.run(["node", str(ROOT / "scripts/validate-districts.js"), str(path)], check=True)
    from jsonschema import Draft202012Validator
    schema = json.loads((ROOT / "data/district-results-2026-2027.schema.json").read_text())
    Draft202012Validator(schema).validate(json.loads(Path(path).read_text()))

def district3_inventory(raw):
    return {
        "id": "d3-complete", "districts": [3], "season": "2026-2027",
        "name": "District III WellSpan Health Competitive Spirit Championship",
        "eventDate": "2026-12-05", "source": SOURCE,
        "sourceSha256": hashlib.sha256(raw).hexdigest(),
        "rows": sum(EXPECTED.values()), "divisions": EXPECTED.copy(),
        "notes": [
            "All five division tables and both AA/AAA ranking columns retained; no round name is published.",
            "The sheet states SIX AA ADVANCE, TWELVE AAA ADVANCE and DIVISION WINNERS AUTO QUALIFY, and colors some ranking cells yellow or green without a color legend or per-team status field. Rules and highlights are not converted into individual qualification statuses.",
            "Score 1 = Music Building; Score 2 = Music Overall; Score 3 = Cheer, as labeled on the sheet.",
            "Original published team names and score precision are retained. The separate order-of-finish PDF uses Central Dauphin East for CD East and Northern for Northern York.",
            "No same-name school is linked to a Varsity ID or CV scenario."
        ]
    }


def check_district3_finish(raw, rows):
    reader = PdfReader(BytesIO(raw))
    if len(reader.pages) != 1:
        raise ValueError("District 3 order-of-finish page inventory changed")
    text = reader.pages[0].extract_text()
    if not re.search(r"2026-(?:20)?27", text) or "COMPETITIVE SPIRIT" not in text.upper():
        raise ValueError("District 3 order-of-finish season/title changed")
    divisions = {"Coed Division": "AAA CO-ED", "Class 2A Small Squad": "AA Small",
                 "Class 3A Small Squad": "AAA Small", "Class 2A Large Squad": "AA Large",
                 "Class 3A Large Squad": "AAA Large"}
    aliases = {"Central Dauphin East": "CD East", "Northern": "Northern York"}
    found, division = [], None
    for line in text.splitlines():
        line = line.strip()
        if line in divisions:
            division = divisions[line]
        match = re.fullmatch(r"(\d+)\.\s+(.+?)\s+(\d+\.\d+)", line)
        if match:
            rank, team, score = match.groups()
            found.append((division, rank, aliases.get(team, team), float(score)))
    expected = [(row["division"], row["rank"], row["team"], row["score"]) for row in rows if row["inventoryId"] == "d3-complete"]
    if len(found) != 27 or (expected and sorted(found) != sorted(expected)):
        raise ValueError("District 3 companion results differ from retained complete standings")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--validate", action="store_true")
    parser.add_argument("--district3-pdf", type=Path)
    parser.add_argument("--check", action="store_true", help="Compare source with published rows without writing")
    args = parser.parse_args()
    if args.validate:
        validate(DATA)
        return
    if not args.district3_pdf:
        parser.error("Supply --validate or the reviewed complete --district3-pdf")
    before = DATA.read_bytes()
    data = json.loads(before)
    rows = parse_district3(args.district3_pdf)
    inventory = district3_inventory(args.district3_pdf.read_bytes())
    old_inventory = next((item for item in data["inventories"] if item["id"] == inventory["id"]), None)
    if old_inventory and old_inventory.get("sourceSha256") == inventory["sourceSha256"] and "verifiedAt" in old_inventory:
        inventory["verifiedAt"] = old_inventory["verifiedAt"]
    if args.check:
        if [row for row in data["rows"] if row["inventoryId"] == inventory["id"]] != rows:
            raise ValueError("Published district rows differ from complete official source")
        if old_inventory != inventory:
            raise ValueError("Published source inventory/hash differs")
        validate(DATA)
        return
    data["rows"] = [row for row in data["rows"] if row["inventoryId"] != inventory["id"]] + rows
    data["inventories"] = [item for item in data["inventories"] if item["id"] != inventory["id"]] + [inventory]
    with tempfile.NamedTemporaryFile(mode="w", dir=DATA.parent, suffix=".json", delete=False) as handle:
        candidate = Path(handle.name)
        json.dump(data, handle, indent=2, ensure_ascii=True)
        handle.write("\n")
    try:
        validate(candidate)
        if DATA.read_bytes() != before:
            raise RuntimeError("District data changed during validation; refusing to overwrite")
        candidate.replace(DATA)
    finally:
        candidate.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
