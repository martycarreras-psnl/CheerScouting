"""Collect every page of the official public myVarsity competition schedule."""
import copy
import datetime as dt
import json
import re
import urllib.request

from collect_results import EASTERN

CATALOG = "https://events.myvarsity.com/events/search?eventType=competitions"
API = "https://events.myvarsity.com/api/apim-public/api/events/competition/search"
BRAND_PAGE = "https://www.varsity.com/uca/school/competitions/regionals/"
START = "2026-12-01"
END = "2027-01-31"
PAGE_SIZE = 100


def request_page(page):
    payload = {
        "pageIndex": page, "pageSize": PAGE_SIZE, "eventTypeId": 1,
        "eventSessionStartDateFrom": START + "T00:00:00",
        "eventSessionStartDateTo": END + "T23:59:59",
        "sortBy": "EventStartDate", "sortDescending": False,
    }
    request = urllib.request.Request(API, data=json.dumps(payload).encode(), headers={
        "Content-Type": "application/json", "Varsity-Api-Version": "v1",
        "varsity-user-type": "myVarsity", "User-Agent": "CheerScouting/2.0",
    })
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def matches_name(name):
    return bool(re.search(r"\bUCA\b", name, re.I) and re.search(r"\bRegional\b", name, re.I))


def date_value(value):
    if not isinstance(value, str):
        raise ValueError("Schedule date is missing")
    return dt.datetime.fromisoformat(value).date().isoformat()


def event_key(name, date):
    return re.sub(r"[^a-z0-9]", "", re.sub(r"^\d{4}\s+", "", name.casefold())), date


def reconcile_status(schedule, results, as_of):
    today = dt.datetime.fromisoformat(as_of).astimezone(EASTERN).date().isoformat()
    for event in schedule:
        matching = [result for result in results if event_key(result["name"], result["date"]) == event_key(event["name"], event["date"])]
        if len(matching) > 1:
            raise ValueError("Ambiguous schedule/result event match: " + event["name"])
        event.update(resultsEventId=None, divisions=None, entries=None)
        if matching:
            result = matching[0]
            event.update(status=result["status"], resultsEventId=result["id"], divisions=result["divisions"], entries=result["entries"])
        elif event["status"] != "no-longer-listed":
            event["status"] = "scheduled" if event["endDate"] >= today else "awaiting-results"
    return schedule


def collect(previous=(), results=(), as_of=None):
    as_of = as_of or dt.datetime.now(EASTERN).isoformat()
    sessions, seen, total, pages = [], set(), None, 0
    while pages < 20:
        payload = request_page(pages)
        if payload.get("success") is not True:
            raise ValueError("Schedule API failed: " + str(payload.get("errorMessage")))
        rows, pagination = payload["data"], payload["pagination"]
        if not isinstance(rows, list) or pagination["pageIndex"] != pages or pagination["pageSize"] != PAGE_SIZE:
            raise ValueError("Unexpected schedule pagination/row shape")
        if total is None:
            total = pagination["totalRecords"]
        if not isinstance(total, int) or total < 0 or pagination["totalRecords"] != total:
            raise ValueError("Schedule total changed during pagination")
        expected_pages = max(1, (total + PAGE_SIZE - 1) // PAGE_SIZE)
        if pagination["totalPages"] != (0 if total == 0 else expected_pages):
            raise ValueError("Schedule page count mismatch")
        if len(rows) != min(PAGE_SIZE, max(0, total - pages * PAGE_SIZE)):
            raise ValueError("Truncated schedule page")
        for row in rows:
            if row["id"] in seen:
                raise ValueError("Duplicate schedule session across pages")
            seen.add(row["id"])
            if not START <= date_value(row["eventSessionStartDate"]) <= END:
                raise ValueError("Schedule ignored the requested date range")
            sessions.append(row)
        pages += 1
        has_next = pagination["hasNextPage"]
        if not isinstance(has_next, bool) or has_next != (pages < expected_pages):
            raise ValueError("Schedule continuation mismatch")
        if not has_next:
            break
    else:
        raise ValueError("Schedule exceeded pagination safety bound")
    if len(sessions) != total or total == 0:
        raise ValueError("Schedule returned incomplete or empty inventory")
    events = {}
    for row in sessions:
        name = row["eventName"]
        if not matches_name(name):
            continue
        if row["isDateTBD"] or row["isActive"] is not True or row["eventStatus"] != "Active":
            raise ValueError("Matching schedule event has unverified dates/status: " + name)
        event_id = str(row["eventId"])
        date, end = date_value(row["eventStartDate"]), date_value(row["eventEndDate"])
        if not START <= date <= END or end < date:
            raise ValueError("Matching event dates are outside schedule scope")
        event = {
            "id": "myvarsity:" + event_id, "name": name, "date": date, "endDate": end,
            "city": row["cityTown"], "state": row["stateProvince"], "location": row["primaryFacility"],
            "source": f"{CATALOG}&eventId={event_id}", "status": "scheduled",
            "entries": None, "divisions": None, "resultsEventId": None, "lastSeenAt": as_of,
        }
        if not all(event[key] for key in ("city", "state", "location")):
            raise ValueError("Matching schedule event lacks location: " + name)
        if event["id"] in events and events[event["id"]] != event:
            raise ValueError("Schedule sessions disagree on event metadata: " + name)
        events[event["id"]] = event
    for old in previous:
        if old["id"] not in events:
            events[old["id"]] = copy.deepcopy(old)
            events[old["id"]]["status"] = "no-longer-listed"
    inventory = reconcile_status(list(events.values()), results, as_of)
    inventory.sort(key=lambda event: (event["date"], event["name"], event["id"]))
    research = {
        "asOf": as_of, "startDate": START, "endDate": END, "catalogSource": CATALOG,
        "apiSource": API, "brandSource": BRAND_PAGE, "sessionsChecked": total, "pagesChecked": pages,
        "coverage": "All pages of the public myVarsity competition catalog for December 2026–January 2027, across brands. Titles must contain both UCA and Regional. Coverage is limited to this official published catalog; not unpublished events. No inferred teams, divisions or scores.",
    }
    print(f"Schedule: {total} sessions checked across {pages} pages; {len(events)} matching/retained events.", flush=True)
    return inventory, research
