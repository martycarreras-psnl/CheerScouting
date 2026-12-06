import concurrent.futures
import copy
import datetime as dt
import json
import math
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

HOST = "https://tv-admin.varsity.com"
SITE = "https://tv.varsity.com"
PARAMS = {
    "version": "1.33.2",
    "tz": "America/New_York",
    "isEventHubLayoutEnabled": "true",
    "isEventHubBracketsEnabled": "false",
    "isNextGenEventHub": "false",
    "site_id": "20",
}
EASTERN = ZoneInfo("America/New_York")
AS_OF = dt.datetime.now(EASTERN)
YEAR = 2026
MONTHS = (10, 11, 12)
RESULTS_RANGE = {"startDate": "2026-10-01", "endDate": "2027-01-31"}
lock = threading.Lock()
request_count = 0


def get(path, extra=None):
    global request_count
    params = PARAMS | (extra or {})
    url = HOST + path + "?" + urllib.parse.urlencode(params)
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "VarsityResultsExplorer/1.0"})
            with urllib.request.urlopen(request, timeout=40) as response:
                data = json.load(response)
            with lock:
                request_count += 1
            if data.get("httpStatus") != 200:
                raise ValueError(f"API returned httpStatus={data.get('httpStatus')}: {url}")
            return data
        except (urllib.error.URLError, TimeoutError) as error:
            if attempt == 2:
                raise
            print(f"Retry {attempt + 1}: {url}: {error}", flush=True)
            time.sleep(1.5 * (attempt + 1))
    raise AssertionError("Unreachable retry state")


def walk(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)


def discover(search):
    found = {}
    offset = 0
    while True:
        payload = get("/api/experiences/web/results/tab", {
            "search": search, "limit": 100, "offset": offset,
        })
        cards = [
            item for section in payload["sections"] for item in section.get("items", [])
            if item.get("type") == "card:event"
        ]
        dates = []
        for card in cards:
            raw_start = card["label1Parts"].get("startDateTime")
            if not raw_start:
                raise ValueError("Catalog event is missing its date: " + card["title"])
            start = dt.datetime.fromisoformat(raw_start).astimezone(EASTERN)
            dates.append(start)
            title = card["title"]
            if not (RESULTS_RANGE["startDate"] <= start.date().isoformat() <= RESULTS_RANGE["endDate"] and start.date() <= AS_OF.date()):
                continue
            if not (re.search(r"\bUCA\b", title, re.I) and re.search(r"\bRegional\b", title, re.I)):
                continue
            action = card["action"]
            eid = str(action["analytics"]["nodeId"])
            end = dt.datetime.fromisoformat(card["label1Parts"]["endDateTime"]).astimezone(EASTERN)
            if end < start:
                raise ValueError("Catalog end precedes start: " + title)
            found[eid] = {
                "id": eid, "name": title, "date": start.date().isoformat(),
                "endDate": end.date().isoformat(), "location": card.get("subtitle1") or "",
                "url": SITE + action["url"], "source": f"{SITE}/events/{eid}/results",
                "status": "pending", "divisions": [], "entries": 0, "issues": [],
            }
        if len(cards) < 100:
            break
        offset += 100
        if offset > 2000:
            raise ValueError("Catalog pagination exceeded safety bound")
    return found


def number(value):
    if value in (None, "", "-", "---", "N/A"):
        return None
    result = float(value)
    if not math.isfinite(result):
        raise ValueError("Nonfinite score: " + str(value))
    return result


def parse_rows(table, event, division, round_name, source):
    parsed = []
    for row in table["rows"]:
        cells = {cell["key"]: cell["data"] for cell in row["cells"]}
        team = cells.get("program-team") or cells.get("program-name")
        if not team or not team.get("text"):
            raise ValueError("Table row is missing team name")
        required = ("rank", "raw-score", "deductions", "performance-score", "event-score")
        missing = [key for key in required if key not in cells]
        if missing:
            raise ValueError("Missing score columns: " + ", ".join(missing))
        replay = row.get("action")
        replay_url = replay.get("url") if replay else None
        parsed.append({
            "id": ":".join((event["id"], division, round_name, row["id"])),
            "eventId": event["id"], "division": division, "round": round_name,
            "team": team["text"].strip(), "teamDetail": team.get("subText") or "",
            "rank": cells["rank"].get("text"),
            "raw": number(cells["raw-score"].get("text")),
            "deductions": number(cells["deductions"].get("text")),
            "performance": number(cells["performance-score"].get("text")),
            "score": number(cells["event-score"].get("text")),
            "source": source,
            "replay": SITE + replay_url if replay_url else None,
        })
    return parsed


def permitted_division(division, broad=False):
    return bool(
        re.search(r"\bVarsity\b", division, re.I)
        and not re.search(r"junior|recreational|recreation|non[\s-]*tumbling", division, re.I)
        and (broad or re.search(r"\bSmall\b", division, re.I))
    )


def collect_event(event, broad=False, existing_rows=None):
    base = f"/api/experiences/web/event-hub/{event['id']}/results"
    rows = copy.deepcopy(existing_rows or [])
    try:
        overview = get(base, {"facets": '{"class":"Cheer"}'})
        filters = overview["container"].get("filters")
        if not filters:
            event["status"] = "unavailable"
            event["issues"].append("Results page has no structured division filters.")
            return event, rows
        division_filters = [field for field in filters["filters"] if field.get("id") == "filter-division"]
        if len(division_filters) != 1 or not isinstance(division_filters[0].get("options"), list):
            raise ValueError("Unexpected structured division inventory")
        options = division_filters[0]["options"]
        if not options:
            event["status"] = "unavailable"
            event["issues"].append("Division inventory is not yet published.")
            return event, rows
        choices = [
            option["title"]
            for option in options
            if permitted_division(option["title"], broad)
        ]
        event["divisions"] = list(dict.fromkeys([*choices, *(row["division"] for row in rows)]))
        for division in event["divisions"]:
            if existing_rows is not None and permitted_division(division):
                continue
            summary = get(base, {"facets": json.dumps({"class": "Cheer", "division": division})})
            items = summary["container"]["content"]["items"]
            groups = 0
            for index, item in enumerate(items):
                if item.get("type") != "title-with-action":
                    continue
                groups += 1
                title = item["title"]
                round_name = title[len(division):].strip() if title.startswith(division) else title
                action = item.get("action")
                source = event["source"] + "?" + urllib.parse.urlencode({
                    "facets": json.dumps({"class": "Cheer", "division": division}),
                })
                if action and "view-all" in action.get("url", ""):
                    facets = json.loads(urllib.parse.parse_qs(
                        urllib.parse.urlsplit(action["url"]).query
                    )["facets"][0])
                    full = get(base + "/list", {"facets": json.dumps(facets)})
                    if any(obj.get("style") == "paginate" for obj in walk(full["container"]["content"])):
                        raise ValueError("Full-results link has additional uncollected pages: " + title)
                    tables = [
                        obj for obj in walk(full["container"]["content"]) if obj.get("type") == "table"
                    ]
                    source = SITE + action["url"]
                    if not tables:
                        raise ValueError("Full-results link returned no table: " + title)
                else:
                    if index + 1 >= len(items) or items[index + 1].get("type") != "table":
                        raise ValueError("Unexpected results layout: " + title)
                    tables = [items[index + 1]]
                for table in tables:
                    if not table["rows"]:
                        event.update(status="unavailable", entries=0)
                        event["issues"].append("Selected division standings are not yet published.")
                        return event, []
                    rows.extend(parse_rows(table, event, division, round_name, source))
            if not groups:
                raise ValueError("Selected division returned no results groups: " + division)
            if any(obj.get("style") == "paginate" for obj in walk(summary["container"]["content"])):
                raise ValueError("Division has additional uncollected pages: " + division)
        event["entries"] = len(rows)
        event["status"] = "collected" if rows else "no-matching-divisions"
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, TypeError) as error:
        event["status"] = "error"
        event["entries"] = len(rows)
        event["issues"].append(f"{type(error).__name__}: {error}")
        print("ERROR " + event["name"] + ": " + str(error), flush=True)
    print(f"{event['name']}: {event['status']}, {len(rows)} entries", flush=True)
    return event, rows


def collect(pending_schedule=()):
    global AS_OF
    AS_OF = dt.datetime.now(EASTERN)
    started = time.monotonic()
    inventory = discover("UCA Regional")
    cross_check = discover("Regional")
    difference = sorted(set(cross_check) - set(inventory))
    inventory.update(cross_check)
    if not inventory:
        raise ValueError("Catalog returned no qualifying events; refusing empty refresh")
    print(f"Catalog: {len(inventory)} events; cross-check added {len(difference)}", flush=True)
    events, rows = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        futures = [executor.submit(collect_event, event) for event in inventory.values()]
        for future in concurrent.futures.as_completed(futures):
            event, entries = future.result()
            events.append(event)
            rows.extend(entries)
    events.sort(key=lambda event: (event["date"], event["name"]), reverse=True)
    # A known scheduled event may legitimately have no published results yet.
    pending_keys = {
        (re.sub(r"[^a-z0-9]", "", re.sub(r"^\d{4}\s+", "", event["name"].casefold())), event["date"])
        for event in pending_schedule
    }
    events = [
        event for event in events
        if not (
            event["status"] == "unavailable" and event["entries"] == 0
            and (re.sub(r"[^a-z0-9]", "", re.sub(r"^\d{4}\s+", "", event["name"].casefold())), event["date"]) in pending_keys
        )
    ]
    rows.sort(key=lambda row: (row["eventId"], row["division"], row["round"], str(row["rank"])))
    ids = [row["id"] for row in rows]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate row IDs")
    if any(re.search(r"non[\s-]*tumbling", row["division"], re.I) for row in rows):
        raise ValueError("Non Tumbling leaked into results")
    errors = [event for event in events if event["status"] in ("error", "unavailable")]
    if errors:
        raise ValueError(f"{len(errors)} events require resolution; no dataset written")
    if not rows:
        raise ValueError("No result entries collected; refusing empty refresh")
    through = AS_OF.strftime("%B %d, %Y")
    payload = {
        "asOf": AS_OF.isoformat(), "retrievedAt": dt.datetime.now(EASTERN).isoformat(),
        "year": YEAR, "months": list(MONTHS), "resultsRange": RESULTS_RANGE.copy(), "events": events, "rows": rows,
        "scope": f"Events whose titles contain UCA and Regional, October 2026–January 2027, through {through} Eastern. Small Varsity variants only; Junior Varsity and Non Tumbling excluded. Future schedule inventory is separate from published standings.",
        "catalogChecks": ["UCA Regional", "Regional"], "catalogCrossCheckAdded": difference,
        "themeSource": "https://en.wikipedia.org/wiki/Cumberland_Valley_High_School",
        "notes": [
            "Scores are event-local, not a common cross-event ranking. Divisions and rounds may use different scoring rubrics.",
            "Results are a frozen snapshot, not a live feed. Open official source links for updates.",
            f"Coverage stops at {through} Eastern; future competitions and events absent from the source catalog are not included.",
            "Team identity uses the exact program name supplied by Varsity. Team aliases are not automatically merged.",
        ],
    }
    print(f"Collected {len(events)} events, {len(rows)} entries; {request_count} requests; {time.monotonic()-started:.1f}s", flush=True)
    return payload


def collect_incremental(previous, as_of=None, backfill=False):
    """Discover metadata, but request tables only for new elapsed or pending IDs."""
    global AS_OF, request_count
    AS_OF = as_of or dt.datetime.now(EASTERN)
    AS_OF = AS_OF.astimezone(EASTERN)
    request_count = 0
    checkpoint = previous["resultsRefresh"]
    through = dt.datetime.fromisoformat(checkpoint["checkedThrough"]).astimezone(EASTERN)
    if AS_OF < through:
        raise ValueError("Current cutoff precedes successful results checkpoint")
    inventory = discover("UCA Regional")
    cross_check = discover("Regional")
    for event_id in inventory.keys() & cross_check.keys():
        if inventory[event_id] != cross_check[event_id]:
            raise ValueError("Catalog queries disagree on event metadata")
    inventory.update(cross_check)
    if not inventory:
        raise ValueError("Catalog returned no qualifying events; refusing incomplete discovery")
    known = {event["id"] for event in previous["events"]}
    pending = {event["id"]: copy.deepcopy(event) for event in checkpoint["pendingEvents"]}
    planning_pending = {event["id"]: copy.deepcopy(event) for event in previous.get("planning", {}).get("pendingEvents", [])}
    pending.update(planning_pending)
    scheduled_keys = {
        (re.sub(r"[^a-z0-9]", "", re.sub(r"^\d{4}\s+", "", event["name"].casefold())), event["date"])
        for event in previous["scheduleEvents"] if not event["resultsEventId"]
    }
    selected = {}
    for event_id, event in (pending | inventory).items():
        if event_id in known and event_id not in planning_pending:
            continue
        event_key = (re.sub(r"[^a-z0-9]", "", re.sub(r"^\d{4}\s+", "", event["name"].casefold())), event["date"])
        if event_id in pending or backfill or event["endDate"] >= through.date().isoformat() or event_key in scheduled_keys:
            if event["date"] <= AS_OF.date().isoformat():
                selected[event_id] = copy.deepcopy(event)
    events, rows, planning_events, planning_rows = [], [], [], []
    for event_id, event in sorted(selected.items()):
        # End dates are inclusive Eastern calendar days. Wait until the whole
        # event has elapsed; overlap with the checkpoint catches multi-day events.
        if event["endDate"] >= AS_OF.date().isoformat():
            event.update(status="in-progress", entries=None, divisions=None,
                         issues=["Event has not ended; results will be checked after its end date."])
            pending[event_id] = event
            continue
        event.update(status="pending", entries=0, divisions=[], issues=[])
        broad = "planning" in previous
        retained = [row for row in previous["rows"] if row["eventId"] == event_id] if event_id in known else None
        event, entries = collect_event(event, broad=True, existing_rows=retained) if broad else collect_event(event)
        if event["status"] == "error":
            raise ValueError("Incremental event failed: " + "; ".join(event["issues"]))
        if event["status"] == "unavailable":
            event.update(status="awaiting-results", entries=None, divisions=None)
            pending[event_id] = event
        else:
            if broad:
                planning_events.append(copy.deepcopy(event))
                planning_rows.extend(row for row in entries if not permitted_division(row["division"]))
                entries = [row for row in entries if permitted_division(row["division"])]
                event = copy.deepcopy(event)
                event.update(entries=len(entries), divisions=[division for division in event["divisions"] if permitted_division(division)],
                             status="collected" if entries else "no-matching-divisions")
            if event_id not in known:
                events.append(event)
                rows.extend(entries)
            pending.pop(event_id, None)
    print(f"Incremental: {len(inventory)} catalog IDs; {len(events)} newly completed; "
          f"{len(pending)} pending; {request_count} source requests.", flush=True)
    return {
        "events": events, "rows": rows,
        "pendingEvents": sorted((event for event in pending.values() if event["id"] not in known), key=lambda event: (event["date"], event["id"])),
        "planningPendingEvents": sorted((event for event in pending.values() if event["id"] in known), key=lambda event: (event["date"], event["id"])),
        "asOf": AS_OF.isoformat(), "planningEvents": planning_events, "planningRows": planning_rows,
    }


def collect_planning_backfill(previous):
    """One-time missing broader sizes; reuse published Small rows, never re-fetch them."""
    as_of = dt.datetime.now(EASTERN)
    complete = {event["id"] for event in previous["planning"]["events"]}
    selected = [event for event in previous["events"] if event["id"] not in complete]
    def collect(event):
        retained = [row for row in previous["rows"] if row["eventId"] == event["id"]]
        return collect_event(copy.deepcopy(event), broad=True, existing_rows=retained)
    events, rows, pending = [], [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        for event, entries in executor.map(collect, selected):
            if event["status"] == "error":
                raise ValueError("Planning backfill failed: " + "; ".join(event["issues"]))
            if event["status"] == "unavailable":
                event.update(status="in-progress" if event["endDate"] >= as_of.date().isoformat() else "awaiting-results", entries=None, divisions=None)
                pending.append(event)
            else:
                events.append(event)
                rows.extend(row for row in entries if not permitted_division(row["division"]))
    return {"events": events, "rows": rows, "pendingEvents": pending,
            "asOf": as_of.isoformat()}


if __name__ == "__main__":
    raise SystemExit("Run python3 scripts/refresh.py instead; collector never writes published data directly.")
