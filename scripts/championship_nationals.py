"""Parse complete official Nationals CMS standings, without regional identity guesses."""
import hashlib
import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo
from html.parser import HTMLParser
from pathlib import Path

from collect_results import get, number, walk


class StandingsHTML(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.division = ""
        self.heading = None
        self.heading_text = []
        self.context = []
        self.table = None
        self.row = None
        self.cell = None
        self.tables = []
        self.divisions = []

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            if self.table is not None:
                raise ValueError("Nested championship table")
            self.table = []
        elif self.table is not None:
            if tag == "tr":
                self.row = []
            elif tag in ("td", "th"):
                self.cell = []
            elif tag in ("br", "p") and self.cell is not None:
                self.cell.append(" ")
        elif tag == "h3":
            self.heading = tag
            self.heading_text = []
        elif tag in ("br", "p", "h2", "h4", "h5", "hr"):
            self.context.append(" ")

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)
        elif self.table is None and self.heading:
            self.heading_text.append(text)
        elif self.table is None:
            self.context.append(text)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "tr" and self.row is not None:
            self.table.append(self.row)
            self.row = None
        elif tag == "table":
            self.tables.append((self.division, " ".join("".join(self.context).split()), self.table))
            self.table = None
            self.context = []
        elif tag == "h3" and self.heading:
            title = " ".join("".join(self.heading_text).split())
            if title:
                self.division = title
                self.divisions.append(title)
                self.context = []
            self.heading = None
        elif self.table is None and tag in ("p", "h2", "h4", "h5"):
            self.context.append(" ")


def exclusion(division):
    if re.search(r"junior|recreation", division, re.I) or not re.search(r"\bVarsity\b", division, re.I):
        return "Not a Varsity division"
    if re.search(r"intermediate|non[\s-]*(?:tumbling|building)", division, re.I):
        return "Intermediate / Non-Tumbling / Non-Building excluded by request"
    if re.search(r"game[\s-]*day", division, re.I):
        return "Game Day is separate from Performance"
    return None


def parse(html, event, result_id, source):
    parser = StandingsHTML()
    parser.feed(html)
    if not parser.tables or not parser.divisions:
        raise ValueError("Missing Nationals division/table inventory")
    rows, inventories = [], []
    digest = hashlib.sha256(html.encode()).hexdigest()
    for table_index, (division, context, table) in enumerate(parser.tables):
        if exclusion(division):
            continue
        match = re.search(r"\b(Semi[- ]?Finals|Prelims|Finals)\b(.*)", context, re.I)
        if not match:
            raise ValueError(f"Missing round for {division}: {context}")
        round_name = {"prelims": "Preliminaries", "finals": "Finals"}.get(match[1].lower(), "Semi-Finals")
        group = match[2].strip(" -")
        if group and not re.fullmatch(r"(?:Group )?[A-F](?:/[A-F])*", group):
            raise ValueError("Unknown source group: " + group)
        if not table:
            raise ValueError("Empty source table")
        headers = [value.lower() for value in table[0]]
        required = {"rank", "program name", "raw score", "deductions"}
        score_labels = [value for value in headers if value in ("event score", "performance score")]
        if not required.issubset(headers) or len(score_labels) != 1 or len(set(headers)) != len(headers):
            raise ValueError(f"Unknown championship score headers: {headers}")
        inventory_id = f"{event['id']}:{result_id}:{table_index}"
        entry_rows = []
        for index, cells in enumerate(table[1:]):
            if not any(cells):
                continue
            if len(cells) != len(headers):
                raise ValueError(f"Column count mismatch {inventory_id}: {cells}")
            values = dict(zip(headers, cells))
            if not values["program name"] or not re.fullmatch(r"\d+(?:\.\d+)?", values["rank"]):
                raise ValueError(f"Invalid published team/rank: {cells}")
            entry_rows.append({
                "id": f"{inventory_id}:{index}", "inventoryId": inventory_id,
                "eventId": event["id"], "division": division, "classification": event["classification"],
                "routine": "Performance", "round": round_name, "group": group,
                "program": values["program name"], "team": values.get("team name", ""),
                "rank": values["rank"], "raw": number(values["raw score"]),
                "deductions": number(values["deductions"]), "score": number(values[score_labels[0]]),
                "rawLabel": "Raw score", "scoreLabel": score_labels[0].capitalize(),
                "advanced": values.get("advanced", ""), "components": {}, "source": source,
            })
        if not entry_rows:
            raise ValueError("Published round has no standings: " + inventory_id)
        inventories.append({
            "id": inventory_id, "eventId": event["id"], "division": division,
            "classification": event["classification"], "routine": "Performance",
            "round": round_name, "group": group, "source": source, "rows": len(entry_rows),
            "sourceSha256": digest,
        })
        rows.extend(entry_rows)
    return {
        "rows": rows, "inventories": inventories,
        "excluded": [{"division": division, "reason": exclusion(division), "source": source}
                     for division in dict.fromkeys(parser.divisions) if exclusion(division)],
    }


def collect(cache_dir=None):
    events, rows, inventories, excluded, categories = [], [], [], [], []
    for event_id, classification in [
        ("14479046", "DI"),
        ("14479050", "DII"),
    ]:
        event = {"id": "nationals-" + classification.lower(), "classification": classification,
                 "name": "2026 UCA Nationals " + classification,
                 "source": f"https://tv.varsity.com/events/{event_id}/results",
                 "notes": ["Performance only; Game Day is a separate routine and is not included."]}
        base = f"/api/experiences/web/event-hub/{event_id}/results"
        overview = json.loads((Path(cache_dir) / f"{event_id}-inventory.json").read_text()) if cache_dir else get(base)
        metadata = json.loads(overview["seo"]["schema"]["innerText"])
        dates = [datetime.fromisoformat(metadata[key]).astimezone(ZoneInfo("America/New_York")).date().isoformat()
                 for key in ("startDate", "endDate")]
        if any(not date.startswith("2026-") for date in dates):
            raise ValueError("Championship event is not in 2026")
        event["date"] = " – ".join(dates)
        options = [item for item in walk(overview["container"]) if item.get("type") == "filter-option"]
        if not options or len({option["id"] for option in options}) != len(options):
            raise ValueError("Invalid source category inventory")
        selected = [option for option in options if option["title"] in ("Varsity", "Varsity Coed")]
        if len(selected) != 2:
            raise ValueError("Missing Varsity/Coed result page")
        events.append(event)
        for option in options:
            categories.append({"eventId": event["id"], "title": option["title"],
                               "source": "https://tv.varsity.com" + option["action"]["url"],
                               "included": option in selected})
        for option in selected:
            result_id = option["id"]
            payload = json.loads((Path(cache_dir) / f"{result_id}.json").read_text()) if cache_dir else get(base, {"resultId": result_id})
            html_items = [item for item in walk(payload["container"]) if item.get("type") == "html-view" and item["id"] == result_id]
            if len(html_items) != 1:
                raise ValueError("CMS selection returned wrong/missing full results")
            parsed = parse(html_items[0]["htmlContent"], event, result_id,
                           f"https://tv.varsity.com/events/{event_id}/results/?resultId={result_id}")
            rows.extend(parsed["rows"])
            inventories.extend(parsed["inventories"])
            excluded.extend(parsed["excluded"])
    gaps = []
    for event in events:
        divisions = sorted({item["division"] for item in inventories if item["eventId"] == event["id"]})
        for division in divisions:
            published = {item["round"] for item in inventories
                         if item["eventId"] == event["id"] and item["division"] == division}
            for round_name in ("Preliminaries", "Semi-Finals", "Finals"):
                if round_name not in published:
                    gaps.append(f"{event['name']} / {division}: no {round_name} table in the checked official source.")
    return {"events": events, "rows": rows, "inventories": inventories,
            "excluded": excluded, "categories": categories, "gaps": gaps}
