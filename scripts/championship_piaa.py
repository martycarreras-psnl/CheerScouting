"""Extract the complete, published 2026 PIAA result inventory from an offline cache.

The cache contains the official page's ordered ``piaa-links.json`` (label/url
objects) and ``piaa-0.pdf`` through ``piaa-16.pdf``. No HTTP fallback, school
aliasing, score arithmetic, or advancement inference is performed. Both layout
and independently positioned PDF text must agree on every row. The reviewed
source row totals are completeness gates, not a substitute for extraction.

Run ``python scripts/championship_piaa.py CACHE_DIR`` to write a fragment only
after all sources validate. ``collect(CACHE_DIR)`` itself is read-only.
"""

import argparse
from collections import Counter
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

from pypdf import PdfReader


SOURCE_PAGE = "https://www.piaa.org/news/details.aspx?ID=4720"
DIVISIONS = (
    "2A Small Varsity",
    "3A Small Varsity",
    "2A Large Varsity",
    "3A Large Varsity",
    "Coed Varsity",
)
# Counts were checked against every published rank on all 17 source pages.
SOURCE_SPECS = (
    ("2A Small Varsity", "Preliminaries", "Group A", 11),
    ("3A Small Varsity", "Preliminaries", "Group A", 21),
    ("2A Small Varsity", "Preliminaries", "Group B", 12),
    ("3A Small Varsity", "Preliminaries", "Group B", 20),
    ("2A Large Varsity", "Preliminaries", "", 14),
    ("3A Large Varsity", "Preliminaries", "", 19),
    ("Coed Varsity", "Preliminaries", "", 22),
    *((division, "Semi-Finals", "", count)
      for division, count in zip(DIVISIONS, (6, 10, 3, 5, 5))),
    *((division, "Finals", "", count)
      for division, count in zip(DIVISIONS, (8, 13, 5, 6, 7))),
)
_NUMBER = r"[+-]?(?:\d+(?:\.\d+)?|\.\d+)"
_CELL = rf"(?:{_NUMBER}|—|–|-|N/A)"
_HEADER = re.compile(
    r"Rank\s+Team Name\s+Cheer\s+Building\s+Overall\s+Base Score\s+"
    r"Deductions\s*Total(?:\s+(Advanced|Advancement))?"
)
_ROW = re.compile(
    rf"(?P<rank>\d+(?:T|=)?)\s+(?P<team>.+?)\s+"
    + r"\s+".join(rf"(?P<c{i}>{_CELL})" for i in range(6))
    + r"(?:\s+(?P<advanced>.+))?"
)
_FOOTER = re.compile(r"Total (?:Teams|Entries|Rows):\s*(\d+)")


class PiaaExtractionError(ValueError):
    """An official source is missing, incomplete, or cannot be read unambiguously."""


def _title_matches(line, division, round_name, group):
    if round_name == "Preliminaries":
        suffixes = ("", "Prelims", "Preliminaries")
    elif round_name == "Semi-Finals":
        suffixes = ("Semi Finals", "Semi-Finals", "Semifinals")
    else:
        suffixes = ("Finals",)
    titles = set()
    for suffix in suffixes:
        title = " ".join(part for part in (division, suffix) if part)
        titles.add(f"{title} - {group}" if group else title)
        if group:
            titles.add(f"{title} {group}")
    return line in titles


def _number(token):
    return float(token) if re.fullmatch(_NUMBER, token) else None


def parse_table(text, *, division, round_name, group=""):
    """Parse one complete published table; unknown lines/layouts are errors.

    Numeric cells are read in header order, including explicit unavailable
    markers. An advance annotation is accepted only under a published annotation
    column. It is retained verbatim rather than treated as additional numbers.
    """
    lines = [" ".join(line.split()) for line in text.splitlines() if line.strip()]
    headers = [match for line in lines if (match := _HEADER.fullmatch(line))]
    titles = [line for line in lines if _title_matches(line, division, round_name, group)]
    if len(headers) != 1 or len(titles) != 1:
        raise PiaaExtractionError("Expected one matching division/round title and score header")
    has_advanced = bool(headers[0].group(1))
    rows = []
    footers = []
    for line in lines:
        if _HEADER.fullmatch(line) or _title_matches(line, division, round_name, group):
            continue
        if footer := _FOOTER.fullmatch(line):
            footers.append(int(footer.group(1)))
            continue
        match = _ROW.fullmatch(line)
        if not match or not re.search(r"[A-Za-z]", match["team"]):
            raise PiaaExtractionError(f"Unrecognized result line: {line!r}")
        advanced = match["advanced"] or ""
        if advanced and not has_advanced:
            raise PiaaExtractionError(f"Unlabelled annotation or extra score cell: {line!r}")
        cells = [_number(match[f"c{i}"]) for i in range(6)]
        rows.append({
            "program": match["team"],
            "team": match["team"],
            "rank": match["rank"],
            "raw": cells[3],
            "deductions": cells[4],
            "score": cells[5],
            "rawLabel": "Base score",
            "scoreLabel": "Total",
            "advanced": advanced,
            "components": dict(zip(("Cheer", "Building", "Overall"), cells[:3])),
        })
    if not rows:
        raise PiaaExtractionError("Empty published result table")
    if len(footers) > 1 or (footers and footers[0] != len(rows)):
        raise PiaaExtractionError("Published footer count disagrees with extracted rows")
    ranks = [int(re.match(r"\d+", row["rank"])[0]) for row in rows]
    if ranks != sorted(ranks) or ranks[-1] - ranks[0] + 1 > len(rows):
        raise PiaaExtractionError("Published ranks are incomplete or out of order")
    if len({row["team"] for row in rows}) != len(rows):
        raise PiaaExtractionError("Duplicate school within a source table")
    return rows


def _positioned_text(page):
    """Reassemble PDF text by position, never by PDF content-stream order.

    The 3A Small Finals stream places rank 3 before rank 2, and concatenates
    rank 2 to the preceding score in plain extraction. Layout and this separate
    coordinate grouping both recover the actual printed rows.
    """
    pieces = []

    def visit(text, cm, tm, font, size):
        if text.strip():
            pieces.append((tm[5], tm[4], text.strip()))

    page.extract_text(visitor_text=visit)
    groups = []
    for y, x, text in sorted(pieces):
        if not groups or abs(y - groups[-1][0]) > 1:
            groups.append((y, []))
        groups[-1][1].append((x, text))
    # Different PDFs use opposite vertical directions; parsing checks rank order.
    lines = [" ".join(text for x, text in sorted(group)) for y, group in groups]
    rank_lines = [line for line in lines if re.match(r"^\d+\s", line)]
    if len(rank_lines) > 1:
        first = int(rank_lines[0].split()[0].rstrip("T="))
        last = int(rank_lines[-1].split()[0].rstrip("T="))
        if first > last:
            lines.reverse()
    return "\n".join(lines)


def parse_pdf(content, *, division, round_name, group=""):
    """Return every PDF result row, including its actual one-based page number."""
    try:
        reader = PdfReader(BytesIO(content), strict=True)
        if reader.is_encrypted or not reader.pages:
            raise PiaaExtractionError("Encrypted or empty PDF")
        rows = []
        metadata = dict(division=division, round_name=round_name, group=group)
        for page_number, page in enumerate(reader.pages, 1):
            layout = parse_table(page.extract_text(extraction_mode="layout"), **metadata)
            positioned = parse_table(_positioned_text(page), **metadata)
            if layout != positioned:
                raise PiaaExtractionError(
                    f"Layout/positioned extraction disagreement on page {page_number}"
                )
            rows.extend(dict(row, page=page_number) for row in layout)
        if len({row["team"] for row in rows}) != len(rows):
            raise PiaaExtractionError("Duplicate school across PDF pages")
        ranks = [int(re.match(r"\d+", row["rank"])[0]) for row in rows]
        if ranks != sorted(ranks) or ranks[0] != 1 or ranks[-1] > len(rows):
            raise PiaaExtractionError("Published ranks are incomplete across PDF pages")
        return rows
    except PiaaExtractionError:
        raise
    except Exception as error:
        raise PiaaExtractionError(f"Cannot extract official PDF: {error}") from error


def _validate_link(link, spec, index):
    division, round_name, group, count = spec
    expected_label = f"{division} ({group})" if group else division
    if not isinstance(link, dict) or link.get("label") != expected_label:
        raise PiaaExtractionError(f"Unexpected official link label at index {index}")
    url = link.get("url")
    if not isinstance(url, str):
        raise PiaaExtractionError(f"Missing official PDF URL at index {index}")
    parts = urlsplit(url)
    if (parts.scheme != "https" or parts.netloc != "www.piaa.org"
            or not parts.path.startswith("/assets/web/documents/")
            or not parts.path.lower().endswith(".pdf") or parts.query or parts.fragment):
        raise PiaaExtractionError(f"Not an official result PDF URL: {url!r}")
    filename = unquote(parts.path.rsplit("/", 1)[1]).upper()
    tokens = ("COED",) if division == "Coed Varsity" else tuple(division.upper().split()[:2])
    tokens += ({"Preliminaries": "PRELIMS", "Semi-Finals": "SEMIS", "Finals": "FINALS"}[round_name],)
    if group:
        tokens += (group.upper(),)
    if not all(token in filename for token in tokens):
        raise PiaaExtractionError(f"URL division/round/group disagreement at index {index}")
    return url


def collect(cache_dir):
    """Read and validate all 17 cached official sources, returning the PIAA fragment."""
    cache_dir = Path(cache_dir)
    try:
        links = json.loads((cache_dir / "piaa-links.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise PiaaExtractionError(f"Cannot read official result-link inventory: {error}") from error
    if not isinstance(links, list) or len(links) != len(SOURCE_SPECS):
        raise PiaaExtractionError("Expected all 17 official result links; partial inventories are errors")
    urls = [_validate_link(link, spec, i) for i, (link, spec) in enumerate(zip(links, SOURCE_SPECS))]
    if len(set(urls)) != len(urls):
        raise PiaaExtractionError("Duplicate official PDF URL")
    inventories, rows = [], []
    for index, (source, spec) in enumerate(zip(urls, SOURCE_SPECS)):
        division, round_name, group, expected_count = spec
        pdf_path = cache_dir / f"piaa-{index}.pdf"
        try:
            content = pdf_path.read_bytes()
        except OSError as error:
            raise PiaaExtractionError(f"Missing/unreadable official result PDF {pdf_path}: {error}") from error
        try:
            extracted = parse_pdf(content, division=division, round_name=round_name, group=group)
            if len(extracted) != expected_count:
                raise PiaaExtractionError(
                    f"Reviewed source total {expected_count}, extracted {len(extracted)}"
                )
        except PiaaExtractionError as error:
            raise PiaaExtractionError(f"Source {index} ({source}): {error}") from error
        inventory_id = f"piaa:{index}"
        common = {
            "eventId": "piaa", "division": division,
            "classification": "Combined" if division == "Coed Varsity" else division[:2],
            "routine": "Traditional", "round": round_name, "group": group,
        }
        inventories.append({
            "id": inventory_id, **common, "source": f"{source}#page=1",
            "rows": len(extracted), "sourceSha256": sha256(content).hexdigest(),
        })
        page_counts = Counter()
        for row in extracted:
            page = row.pop("page")
            page_counts[page] += 1
            rows.append({
                "id": f"{inventory_id}:page:{page}:row:{page_counts[page]}",
                "inventoryId": inventory_id, **common, **row,
                "source": f"{source}#page={page}",
            })
    return {
        "event": {
            "id": "piaa", "name": "2026 PIAA States",
            "date": "2026-01-09 – 2026-01-10", "source": SOURCE_PAGE,
            "notes": [
                "All 17 official result PDFs: seven preliminary groups/divisions, five semi-final divisions, and five final divisions.",
                "Coed Varsity is published as a combined division; no 2A/3A coed classifications are invented.",
                "Each row is a published round observation, not an inferred entry list or progression path.",
                "The published tables contain no text advancement column; empty advanced values do not mean a team did not advance.",
                "School names remain exactly as printed, including punctuation differences across rounds; no identities are merged.",
                "Scores and Cheer/Building/Overall components are transcribed, not recalculated or corrected.",
            ],
        },
        "inventories": inventories, "rows": rows, "gaps": [],
    }


def validate_finals_against_audit(fragment, audit_rows):
    """Report retained-audit discrepancies without changing either input.

    The fixed audit is Finals-only and is not used to populate extracted rows.
    """
    extracted = {
        (row["division"], row["rank"]): row
        for row in fragment["rows"] if row["round"] == "Finals"
    }
    retained = {(row["division"], row["rank"]): row for row in audit_rows}
    discrepancies = []
    for key in sorted(extracted.keys() | retained.keys()):
        actual, audit = extracted.get(key), retained.get(key)
        if actual is None or audit is None:
            discrepancies.append({"division": key[0], "rank": key[1], "field": "row",
                                  "published": actual, "audit": audit})
            continue
        fields = ("team", "raw", "deductions", "score", "rawLabel", "scoreLabel", "source")
        comparisons = [(field, actual[field], audit.get(field)) for field in fields]
        comparisons += [(field.lower(), value, audit.get(field.lower()))
                        for field, value in actual["components"].items()]
        for field, published, old in comparisons:
            if published != old:
                discrepancies.append({"division": key[0], "rank": key[1], "field": field,
                                      "published": published, "audit": old})
    return discrepancies


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache_dir", type=Path)
    args = parser.parse_args()
    fragment = collect(args.cache_dir)
    output = args.cache_dir / "piaa-fragment.json"
    output.write_text(json.dumps(fragment, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(fragment['inventories'])} sources, {len(fragment['rows'])} rows: {output}")


if __name__ == "__main__":
    main()
