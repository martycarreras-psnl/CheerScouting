import copy
import concurrent.futures
import datetime as dt
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import collect_results as collector
import refresh
import collect_schedule as schedule
import research_schools as research


def incremental_fixture():
    # Boundary tests model December 3–5, regardless of later weekly additions.
    data = refresh.read(refresh.DATA)
    data["events"] = [event for event in data["events"] if event["date"] <= "2026-12-05"]
    events = {event["id"] for event in data["events"]}
    data["rows"] = [row for row in data["rows"] if row["eventId"] in events]
    for key in ("events", "rows"):
        data["planning"][key] = [item for item in data["planning"][key] if item["id" if key == "events" else "eventId"] in events]
    main_ids = {row["schoolId"] for row in data["rows"]}
    planning_ids = {row["schoolId"] for row in data["planning"]["rows"]} - main_ids
    schools = [*data["schools"], *data["planning"]["schools"]]
    attempts = [*data["resultsRefresh"]["schoolAttempts"], *data["planning"]["schoolAttempts"]]
    data["schools"] = [school for school in schools if school["id"] in main_ids]
    data["planning"]["schools"] = [school for school in schools if school["id"] in planning_ids]
    data["resultsRefresh"]["schoolAttempts"] = [attempt for attempt in attempts if attempt["schoolId"] in main_ids]
    data["planning"]["schoolAttempts"] = [attempt for attempt in attempts if attempt["schoolId"] in planning_ids]
    data["asOf"] = "2026-12-05T22:14:46.129363-05:00"
    data["resultsRefresh"].update(checkedThrough="2026-12-03T20:00:00-05:00", pendingEvents=[])
    data["planning"]["pendingEvents"] = []
    for event in data["scheduleEvents"]:
        if event["resultsEventId"] not in events:
            event.update(resultsEventId=None, entries=None, divisions=None)
    schedule.reconcile_status(data["scheduleEvents"], data["events"], data["asOf"])
    return refresh.reconcile(data, data, refresh.read(refresh.AUDIT))


class ModelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = refresh.read(refresh.DATA)
        cls.audit = refresh.read(refresh.AUDIT)

    def test_initial_model_and_retained_audit(self):
        refresh.validate(self.data)
        self.assertEqual(sum(e["entries"] for e in self.data["events"]), len(self.data["rows"]))
        self.assertEqual(self.data["schoolResearch"]["programs"], len(self.data["schools"]))
        self.assertEqual((len(self.audit["nationals"]), len(self.audit["piaa"])), (1668, 39))
        for name in ("John Glenn", "Oak Grove", "Oxford", "Sycamore"):
            schools = [s for s in self.data["schools"] if name.casefold() in s["name"].casefold()]
            self.assertGreaterEqual(len(schools), 2)
            self.assertEqual(len({s["id"] for s in schools}), len(schools))

    def test_reconcile_retains_curated_identity_and_championships(self):
        result = refresh.reconcile(self.data, self.data, self.audit)
        refresh.validate(result)
        old = {s["id"]: s for s in self.data["schools"]}
        for school in result["schools"]:
            for key in ("city", "state", "identityStatus", "identitySource", "enrollment", "piaa"):
                self.assertEqual(school[key], old[school["id"]][key])
            for key in ("pastNationals", "pastPiaa"):
                self.assertEqual((school[key] or {}).get("rows"), (old[school["id"]][key] or {}).get("rows"))
        self.assertEqual(result["schoolResearch"]["publicYear"], self.data["schoolResearch"]["publicYear"])

    def test_new_id_is_unknown_not_merged_and_updates_reports(self):
        regional = copy.deepcopy(self.data)
        row = copy.deepcopy(regional["rows"][0])
        row["id"] = row["id"].rsplit("-", 1)[0] + "-999999999"
        regional["rows"].append(row)
        event = next(e for e in regional["events"] if e["id"] == row["eventId"])
        event["entries"] += 1
        for planning_event in regional["planning"]["events"]:
            if planning_event["id"] == event["id"]:
                planning_event["entries"] += 1
        result = refresh.reconcile(self.data, regional, self.audit)
        school = next(s for s in result["schools"] if s["id"] == "varsity:999999999")
        self.assertIsNone(school["city"])
        self.assertIsNone(school["enrollment"])
        self.assertEqual(school["identityStatus"], "unresolved")
        self.assertNotEqual(school["pastNationals"]["status"], "name-match")
        self.assertIsNone(school["pastPiaa"])
        refresh.validate(result)
        reports = refresh.uca_for([
            {"division": "Small Varsity Division II", "source": "https://example.com/a"},
            {"division": "Small Varsity Division I", "source": "https://example.com/b"},
        ], "DI")
        self.assertEqual(reports["basis"], "conflict")
        self.assertIsNone(reports["division"])
        self.assertTrue(reports["review"])
        self.assertEqual(refresh.uca_for([], "DI")["basis"], "estimate")

    def test_schema_semantic_and_audit_rejections(self):
        def mutate(key, value):
            data = copy.deepcopy(self.data)
            data[key] = value
            return data
        candidates = [mutate("schemaVersion", 99), mutate("rows", []), mutate("schools", []), mutate("asOf", "bad")]
        for change in [
            lambda d: d["rows"][0].update(schoolId="varsity:99999999"),
            lambda d: d["rows"][0].update(raw="88.3"),
            lambda d: d["rows"][0].update(source="javascript:alert(1)"),
            lambda d: d["events"][0].update(entries=999),
            lambda d: d["rows"].append(copy.deepcopy(d["rows"][0])),
            lambda d: d["schools"][0]["uca"].update(reported=[] , basis="regional"),
            lambda d: next(s for s in d["schools"] if s["pastNationals"]["rows"])["pastNationals"]["rows"][0].update(score=999),
        ]:
            data = copy.deepcopy(self.data)
            change(data)
            candidates.append(data)
        for candidate in candidates:
            with self.subTest(candidate=candidate.get("schemaVersion")):
                with self.assertRaises(Exception):
                    refresh.validate(candidate)

    def test_atomic_failure_keeps_good_json_byte_for_byte(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "scouting.json"
            original = refresh.DATA.read_bytes()
            path.write_bytes(original)
            bad = copy.deepcopy(self.data)
            bad["rows"] = []
            with self.assertRaises(Exception):
                refresh.atomic_replace(path, bad)
            self.assertEqual(path.read_bytes(), original)
            candidate = copy.deepcopy(self.data)
            candidate["scope"] += " Updated test metadata."
            with patch.object(refresh.os, "replace", side_effect=OSError("simulated disk failure")):
                with self.assertRaises(OSError):
                    refresh.atomic_replace(path, candidate)
            self.assertEqual(path.read_bytes(), original)
            self.assertEqual(list(Path(directory).iterdir()), [path])
            refresh.atomic_replace(path, candidate)
            self.assertEqual(refresh.read(path)["scope"], candidate["scope"])

    def test_atomic_json_refresh_retains_checked_in_manual_planning_override(self):
        root = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "scouting.json"
            candidate = copy.deepcopy(self.data)
            candidate["scope"] += " Refreshed metadata."
            refresh.atomic_replace(path, candidate)
            result = subprocess.run(
                ["node", "-e",
                 "const fs=require('node:fs');const [modulePath,dataPath,auditPath]=process.argv.slice(1);"
                 "const model=require(modulePath),data=JSON.parse(fs.readFileSync(dataPath)),audit=JSON.parse(fs.readFileSync(auditPath));"
                 "const row=model.simulate(data,audit).excluded.find(row=>row.name==='Owasso High School');"
                 "console.log(JSON.stringify({manual:row.manualOverride.division,score:row.score,school:row.school}));",
                 str(root / "scripts/outlook.js"), str(path), str(root / "data/championships-2026.json")],
                check=True, capture_output=True, text=True,
            )
            self.assertEqual(json.loads(result.stdout), {
                "manual": "Small Varsity Coed", "score": 94.1, "school": None,
            })

    def test_lost_standings_and_network_failure_never_write(self):
        regional = copy.deepcopy(self.data)
        regional["rows"].pop()
        with self.assertRaisesRegex(ValueError, "lost previously"):
            refresh.reconcile(self.data, regional, self.audit)
        original = refresh.DATA.read_bytes()
        with patch.object(sys, "argv", ["refresh.py"]), patch.object(collector, "collect_incremental", side_effect=TimeoutError("source unavailable")):
            with self.assertRaises(TimeoutError):
                refresh.main()
        self.assertEqual(refresh.DATA.read_bytes(), original)

    def test_freedom_area_is_not_freedom(self):
        self.assertNotEqual(refresh.name_key("Freedom High School"), refresh.name_key("Freedom Area High School"))

    def test_springfield_override_persists_and_other_program_is_not_assigned(self):
        result = refresh.reconcile(self.data, self.data, self.audit)
        springfield = next(s for s in result["schools"] if s["id"] == "varsity:110035")
        self.assertEqual(springfield["identityStatus"], "user-provided")
        self.assertEqual(springfield["state"], "PA")
        self.assertEqual(springfield["enrollment"]["grades"], {"9": 396, "10": 344, "11": 326, "12": 368})
        self.assertEqual(springfield["uca"]["estimatedDivision"], "DI")
        self.assertEqual(springfield["piaa"]["femaleEnrollment"], 578)
        self.assertEqual(springfield["piaa"]["classification"], "3A")
        self.assertEqual(springfield["pastNationals"]["status"], "possible")
        self.assertEqual(springfield["pastPiaa"]["status"], "name-match")
        other = refresh.unknown_school("99999999", "Springfield Township High School", self.audit)
        self.assertIsNone(other["state"])
        springfield["identitySource"] = "https://example.com/wrong"
        with self.assertRaisesRegex(ValueError, "override was lost"):
            refresh.validate(result)


class CollectorTests(unittest.TestCase):
    def event(self):
        return {"id": "1", "name": "2026 UCA Regional", "source": "https://tv.varsity.com/events/1/results",
                "issues": [], "entries": 0, "divisions": [], "status": "pending"}

    def table(self, program="123"):
        values = {"program-team": "School", "rank": "1", "raw-score": "90", "deductions": "1",
                  "performance-score": "89", "event-score": "89"}
        return {"type": "table", "rows": [{"id": "row-0-" + program,
                 "cells": [{"key": key, "data": {"text": value}} for key, value in values.items()]}]}

    def test_complete_results_link_not_preview_and_excluded_divisions(self):
        divisions = ["Small Varsity", "Small Varsity Junior Varsity", "Small Varsity Non Tumbling", "Small Varsity Coed Game Day"]
        overview = {"container": {"filters": {"filters": [{"id": "filter-division", "options": [{"title": d} for d in divisions]}]}}}
        calls = []
        def get(path, params):
            calls.append((path, params))
            if len(calls) == 1:
                return overview
            if path.endswith("/list"):
                tables = [self.table(str(i)) for i in range(100, 105)]
                return {"container": {"content": {"items": tables}}}
            division = json.loads(params["facets"])["division"]
            url = "/events/1/results/view-all?facets=%7B%22division%22%3A%22Small%20Varsity%22%7D"
            return {"container": {"content": {"items": [{"type": "title-with-action", "title": division + " Finals",
                                                        "action": {"url": url}}, self.table("0")]}}}
        with patch.object(collector, "get", side_effect=get):
            event, rows = collector.collect_event(self.event())
        self.assertEqual(event["status"], "collected")
        self.assertEqual(event["divisions"], [divisions[0], divisions[3]])
        self.assertEqual(len(rows), 10)
        self.assertTrue(all(not r["id"].endswith("-0") for r in rows))
        self.assertEqual(sum(path.endswith("/list") for path, _ in calls), 2)

    def test_parser_failure_marks_error_and_empty_catalog_fails(self):
        with patch.object(collector, "get", return_value={"container": {"filters": None}}):
            event, _ = collector.collect_event(self.event())
        self.assertEqual(event["status"], "unavailable")
        with patch.object(collector, "discover", return_value={}):
            with self.assertRaisesRegex(ValueError, "no qualifying"):
                collector.collect()
        self.assertLess(abs((dt.datetime.now(collector.EASTERN) - collector.AS_OF).total_seconds()), 10)

    def test_empty_selected_standings_are_pending_not_nonparticipation_and_parser_failure_is_error(self):
        overview = {"container": {"filters": {"filters": [{"id": "filter-division", "options": [{"title": "Small Varsity"}]}]}}}
        summary = {"container": {"content": {"items": [
            {"type": "title-with-action", "title": "Small Varsity Finals"}, {"type": "table", "rows": []},
        ]}}}
        with patch.object(collector, "get", side_effect=[overview, summary]):
            event, rows = collector.collect_event(self.event())
        self.assertEqual(event["status"], "unavailable")
        self.assertEqual(rows, [])
        with patch.object(collector, "get", return_value={"wrong": "shape"}):
            event, _ = collector.collect_event(self.event())
        self.assertEqual(event["status"], "error")

    def test_catalog_pagination_filters_and_shared_brand_titles(self):
        def card(i, title, date):
            return {"type": "card:event", "title": title, "label1Parts": {"startDateTime": date, "endDateTime": date},
                    "action": {"analytics": {"nodeId": i}, "url": "/events/" + str(i)}}
        first = [card(i, "2026 UCA Regional", "2026-11-01T12:00:00-05:00") for i in range(100)]
        second = [card(101, "2026 UCA/NCA/UDA/USA Regional", "2026-12-01T12:00:00-05:00"),
                  card(102, "2026 NCA Regional", "2026-11-01T12:00:00-05:00"),
                  card(103, "2027 UCA Regional", "2027-11-01T12:00:00-05:00")]
        with patch.object(collector, "get", side_effect=[{"sections": [{"items": first}]}, {"sections": [{"items": second}]}]) as get:
            with patch.object(collector, "AS_OF", dt.datetime(2026, 12, 5, tzinfo=collector.EASTERN)):
                found = collector.discover("Regional")
        self.assertEqual(len(found), 101)
        self.assertIn("101", found)
        self.assertNotIn("102", found)
        self.assertEqual(get.call_args_list[1].args[1]["offset"], 100)

    def test_january_2027_can_be_collected_but_february_is_excluded(self):
        def card(i, date):
            return {"type": "card:event", "title": "2027 UCA Test Regional",
                    "label1Parts": {"startDateTime": date, "endDateTime": date},
                    "action": {"analytics": {"nodeId": i}, "url": "/events/" + str(i)}}
        cards = [card(1, "2027-01-10T12:00:00-05:00"), card(2, "2027-02-01T12:00:00-05:00")]
        with patch.object(collector, "get", return_value={"sections": [{"items": cards}]}), patch.object(collector, "AS_OF", dt.datetime(2027, 2, 2, tzinfo=collector.EASTERN)):
            self.assertEqual(set(collector.discover("Regional")), {"1"})

    def test_known_schedule_without_result_filters_is_not_claimed_empty_standings(self):
        good = self.event()
        good.update(date="2026-11-10", endDate="2026-11-10", url=good["source"], location="")
        awaiting = self.event()
        awaiting.update(id="2", date="2026-12-06", endDate="2026-12-06", url=good["source"], location="")
        def collect(event):
            if event["id"] == "2":
                event.update(status="unavailable", issues=["Results page has no structured division filters."])
                return event, []
            event.update(status="collected", entries=1, divisions=["Small Varsity"])
            rows = collector.parse_rows(self.table(), event, "Small Varsity", "Finals", event["source"])
            return event, rows
        with patch.object(collector, "discover", return_value={"1": good, "2": awaiting}), patch.object(collector, "collect_event", side_effect=collect):
            result = collector.collect(pending_schedule=[awaiting])
        self.assertEqual([e["id"] for e in result["events"]], ["1"])
        with patch.object(collector, "discover", return_value={"1": good, "2": awaiting}), patch.object(collector, "collect_event", side_effect=collect):
            with self.assertRaisesRegex(ValueError, "events require resolution"):
                collector.collect()


class ScheduleTests(unittest.TestCase):
    def row(self, i, name="UCA/NCA/UDA/USA - Regional", date="2027-01-09"):
        return {"id": i, "eventId": i, "eventName": name, "eventSessionStartDate": date + "T00:00:00",
                "eventStartDate": date + "T00:00:00", "eventEndDate": date + "T00:00:00",
                "isDateTBD": False, "isActive": True, "eventStatus": "Active",
                "cityTown": "Town", "stateProvince": "PA", "primaryFacility": "Arena"}

    def page(self, rows, page=0, total=None):
        total = len(rows) if total is None else total
        return {"success": True, "data": rows, "pagination": {"pageIndex": page, "pageSize": 100,
                "totalRecords": total, "totalPages": (total + 99) // 100,
                "hasNextPage": (page + 1) * 100 < total}}

    def test_all_pages_shared_brand_filter_year_and_null_availability(self):
        first = [self.row(i, "NCA Other Event", "2026-12-10") for i in range(100)]
        second = [self.row(100), self.row(101, "UCA Nationals"), self.row(102, "UCA Garden State Challenge")]
        with patch.object(schedule, "request_page", side_effect=[self.page(first, total=103), self.page(second, 1, 103)]):
            events, metadata = schedule.collect(as_of="2026-12-05T23:00:00-05:00")
        self.assertEqual(len(events), 1)
        self.assertEqual(events[0]["date"], "2027-01-09")
        self.assertEqual(events[0]["status"], "scheduled")
        self.assertIsNone(events[0]["entries"])
        self.assertIsNone(events[0]["divisions"])
        self.assertEqual(metadata["sessionsChecked"], 103)
        self.assertEqual(metadata["pagesChecked"], 2)

    def test_empty_partial_duplicate_and_failed_sources_raise(self):
        cases = [self.page([]), self.page([self.row(1)], total=2),
                 self.page([self.row(1), self.row(1)]), {"success": False, "errorMessage": "unavailable"},
                 self.page([self.row(1, date="2027-02-01")])]
        for payload in cases:
            with self.subTest(payload=payload):
                with patch.object(schedule, "request_page", return_value=payload):
                    with self.assertRaises(ValueError):
                        schedule.collect()

    def test_transition_to_awaiting_results_collected_and_removed_is_explicit(self):
        with patch.object(schedule, "request_page", return_value=self.page([self.row(1)])):
            events, _ = schedule.collect(as_of="2026-12-05T23:00:00-05:00")
        schedule.reconcile_status(events, [], "2027-01-10T12:00:00-05:00")
        self.assertEqual(events[0]["status"], "awaiting-results")
        self.assertIsNone(events[0]["entries"])
        result = {"id": "tv1", "name": "2027 UCA/NCA/UDA/USA Regional", "date": "2027-01-09",
                  "entries": 2, "divisions": ["Small Varsity"], "status": "collected"}
        schedule.reconcile_status(events, [result], "2027-01-10T12:00:00-05:00")
        self.assertEqual(events[0]["status"], "collected")
        self.assertEqual(events[0]["resultsEventId"], "tv1")
        with patch.object(schedule, "request_page", return_value=self.page([self.row(2, "NCA Other Event")])):
            retained, _ = schedule.collect(previous=events, as_of="2027-01-10T12:00:00-05:00")
        self.assertEqual(retained[0]["status"], "no-longer-listed")
        self.assertIsNone(retained[0]["entries"])

    def test_schedule_network_failure_keeps_published_json(self):
        original = refresh.DATA.read_bytes()
        with patch.object(schedule, "request_page", side_effect=TimeoutError("schedule unavailable")):
            with self.assertRaises(TimeoutError):
                schedule.collect()
        self.assertEqual(refresh.DATA.read_bytes(), original)


class IncrementalTests(unittest.TestCase):
    def setUp(self):
        self.data = incremental_fixture()
        self.data["resultsRefresh"]["checkedThrough"] = "2026-12-03T20:00:00-05:00"
        self.as_of = dt.datetime(2026, 12, 5, 12, tzinfo=collector.EASTERN)
        self.audit = refresh.read(refresh.AUDIT)

    def event(self, event_id="55555", date="2026-12-04", end=None):
        return {
            "id": event_id, "name": "2026 UCA Test Regional", "date": date, "endDate": end or date,
            "location": "Test arena", "url": f"https://tv.varsity.com/events/{event_id}",
            "source": f"https://tv.varsity.com/events/{event_id}/results",
            "status": "pending", "entries": 0, "divisions": [], "issues": [],
        }

    def collect(self, event, program=None, team=None, **kwargs):
        row = copy.deepcopy(self.data["rows"][0])
        program = program or row["schoolId"].split(":")[1]
        row.update(eventId=event["id"], id=f"{event['id']}:Small Varsity:Finals:row-0-{program}",
                   schoolId="varsity:" + program, team=team or row["team"])
        event.update(status="collected", entries=1, divisions=[row["division"]])
        return event, [row]

    def index(self, pa=False):
        source = {"id": "nces:420000000001", "ncesId": "420000000001", "name": "Test Academy High School",
                  "city": "Test Town", "state": "PA" if pa else "NC", "kind": "public",
                  "year": "2024–2025", "source": "https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=420000000001"}
        piaa = {"piaaId": "12345", "name": source["name"], "classification": "AAA", "femaleEnrollment": 400,
                "district": 1, "classificationSeason": "2026–2027 / 2027–2028",
                "classSource": "https://www.piaa.org/schools/classifications/sportDistrict.aspx?sportID=43&district=1",
                "schoolSource": "https://www.piaa.org/schools/directory/details.aspx?ID=12345"}
        profile = {"piaaId": "12345", "name": source["name"], "city": source["city"], "classification": "AAA",
                   "femaleEnrollment": 400, "enrollmentDate": "Monday, October 13, 2025"}
        return {"version": 1, "schools": [source], "aliases": {}, "piaa": [piaa], "piaaProfiles": [profile]}

    def school_response(self, url):
        source = self.index()["schools"][0]
        row = {"ncessch": source["ncesId"], "year": 2024}
        if "directory" in url:
            row.update(school_name=source["name"], city_location=source["city"], state_location=source["state"],
                       lowest_grade_offered=9, highest_grade_offered=12)
        else:
            row.update(grade=int(url.split("grade-")[1].split("/")[0]), race=99, sex=99, enrollment=400)
        return {"results": [row], "count": 1, "next": None}

    def test_only_new_and_pending_ids_fetch_old_tables_and_schools_never_fetch(self):
        late = self.event("55556", date="2026-11-30")
        late.update(status="awaiting-results", entries=None, divisions=None, issues=["Not yet published."])
        self.data["resultsRefresh"]["pendingEvents"] = [late]
        inventory = {e["id"]: e for e in copy.deepcopy(self.data["events"])}
        inventory["55555"] = self.event()
        with patch.object(collector, "discover", return_value=inventory), patch.object(collector, "collect_event", side_effect=self.collect) as tables, patch.object(research, "get_json") as schools, patch.object(research, "get_profile") as profiles, patch.object(schedule, "request_page") as scheduled:
            result = refresh.incremental(self.data, self.as_of)
        self.assertEqual({call.args[0]["id"] for call in tables.call_args_list}, {"55555", "55556"})
        schools.assert_not_called()
        profiles.assert_not_called()
        scheduled.assert_not_called()
        self.assertEqual(result["rows"][:len(self.data["rows"])], self.data["rows"])
        self.assertEqual(result["events"][:len(self.data["events"])], self.data["events"])
        self.assertEqual(result["scheduleResearch"], self.data["scheduleResearch"])
        self.assertEqual(result["schools"], refresh.reconcile(self.data, result, self.audit)["schools"])
        for old in self.data["schools"]:
            new = next(s for s in result["schools"] if s["id"] == old["id"])
            self.assertEqual({k:v for k,v in old.items() if k != "uca"}, {k:v for k,v in new.items() if k != "uca"})
        refresh.validate(result)

    def test_eastern_end_date_overlap_and_no_ongoing_event_tables(self):
        inventory = {
            "55555": self.event(date="2026-12-01", end="2026-12-04"),
            "55556": self.event("55556", date="2026-12-03", end="2026-12-03"),
            "55557": self.event("55557", date="2026-12-05", end="2026-12-06"),
            "55558": self.event("55558", date="2026-12-01", end="2026-12-02"),
        }
        with patch.object(collector, "discover", return_value=inventory), patch.object(collector, "collect_event", side_effect=self.collect) as tables:
            delta = collector.collect_incremental(self.data, self.as_of)
        self.assertEqual({call.args[0]["id"] for call in tables.call_args_list}, {"55555", "55556"})
        self.assertEqual(delta["pendingEvents"][0]["id"], "55557")
        self.assertEqual(delta["pendingEvents"][0]["status"], "in-progress")
        # 01:00 UTC December 5 is still December 4 in Eastern: no Dec 4 tables.
        with patch.object(collector, "discover", return_value={"55555": self.event()}), patch.object(collector, "collect_event") as tables:
            delta = collector.collect_incremental(self.data, dt.datetime(2026, 12, 5, 1, tzinfo=dt.timezone.utc))
        tables.assert_not_called()
        self.assertEqual(delta["pendingEvents"][0]["status"], "in-progress")

    def test_late_posting_retries_even_if_id_disappears_from_catalog_and_noop_is_stable(self):
        def unavailable(event, **kwargs):
            event.update(status="unavailable", issues=["Results page has no structured division filters."])
            return event, []
        inventory = {"55555": self.event()}
        with patch.object(collector, "discover", return_value=inventory), patch.object(collector, "collect_event", side_effect=unavailable):
            first = refresh.incremental(self.data, self.as_of)
            second = refresh.incremental(first, self.as_of + dt.timedelta(hours=1))
        self.assertEqual(first, second)
        self.assertEqual(first["resultsRefresh"]["checkedThrough"], self.as_of.isoformat())
        self.assertIsNone(first["resultsRefresh"]["pendingEvents"][0]["entries"])
        with patch.object(collector, "discover", return_value={e["id"]: e for e in self.data["events"]}), patch.object(collector, "collect_event", side_effect=self.collect) as tables:
            posted = refresh.incremental(first, self.as_of + dt.timedelta(hours=2))
        self.assertEqual(tables.call_count, 1)
        self.assertEqual(posted["resultsRefresh"]["pendingEvents"], [])
        self.assertEqual(len(posted["rows"]), len(self.data["rows"]) + 1)
        with patch.object(collector, "discover", return_value=inventory), patch.object(collector, "collect_event") as tables:
            again = refresh.incremental(posted, self.as_of + dt.timedelta(hours=3))
        tables.assert_not_called()
        self.assertEqual(again, posted)
        refresh.validate(posted)

    def test_successful_noop_preserves_bytes_watermark_and_no_external_school_or_schedule_calls(self):
        with tempfile.TemporaryDirectory() as directory:
            data_path = Path(directory) / "scouting.json"
            data_path.write_text(json.dumps(self.data))
            original = data_path.read_bytes()
            with patch.object(refresh.dt, "datetime", wraps=dt.datetime) as clock, patch.object(refresh, "DATA", data_path), patch.object(sys, "argv", ["refresh.py"]), patch.object(collector, "discover", return_value={e["id"]: e for e in self.data["events"]}), patch.object(collector, "collect_event") as tables, patch.object(research, "load_index") as index, patch.object(schedule, "collect") as schedule_fetch:
                clock.now.return_value = self.as_of
                refresh.main()
                refresh.main()
            tables.assert_not_called()
            index.assert_not_called()
            schedule_fetch.assert_not_called()
            self.assertEqual(data_path.read_bytes(), original)

    def test_retained_schedule_transitions_without_source_refresh_and_links_new_results(self):
        self.data["scheduleResearch"]["asOf"] = "2026-12-03T20:00:00-05:00"
        for event in self.data["scheduleEvents"]:
            event["lastSeenAt"] = self.data["scheduleResearch"]["asOf"]
        scheduled = self.data["scheduleEvents"][0]
        scheduled.update(date="2026-12-04", endDate="2026-12-04")
        with patch.object(collector, "discover", return_value={e["id"]: e for e in self.data["events"]}), patch.object(schedule, "request_page") as schedule_source, patch.object(collector, "collect_event") as tables:
            waiting = refresh.incremental(self.data, self.as_of)
        schedule_source.assert_not_called()
        tables.assert_not_called()
        self.assertEqual(waiting["scheduleEvents"][0]["status"], "awaiting-results")
        self.assertEqual(waiting["scheduleResearch"], self.data["scheduleResearch"])
        self.assertEqual(waiting["scheduleEvents"][0]["lastSeenAt"], scheduled["lastSeenAt"])
        refresh.validate(waiting)
        event = self.event()
        event["name"] = "2026 " + scheduled["name"]
        with patch.object(collector, "discover", return_value={event["id"]: event}), patch.object(collector, "collect_event", side_effect=self.collect):
            linked = refresh.incremental(waiting, self.as_of + dt.timedelta(hours=1))
        self.assertEqual(linked["scheduleEvents"][0]["status"], "collected")
        self.assertEqual(linked["scheduleEvents"][0]["resultsEventId"], event["id"])
        self.assertEqual(linked["scheduleResearch"], self.data["scheduleResearch"])
        refresh.validate(linked)

    def test_new_program_enriched_once_targeted_only_and_retained_on_next_run(self):
        event = self.event()
        with patch.object(collector, "discover", return_value={event["id"]: event}), patch.object(collector, "collect_event", side_effect=lambda e, **kw: self.collect(e, "999999999", "Test Academy High School")), patch.object(research, "load_index", return_value=self.index()), patch.object(research, "get_json", side_effect=self.school_response) as sources:
            result = refresh.incremental(self.data, self.as_of)
            again = refresh.incremental(result, self.as_of + dt.timedelta(hours=1))
        self.assertEqual(sources.call_count, 5)
        self.assertTrue(all("ncessch_num=420000000001" in call.args[0] for call in sources.call_args_list))
        self.assertEqual(result, again)
        school = next(s for s in result["schools"] if s["id"] == "varsity:999999999")
        self.assertEqual(school["enrollment"]["total"], 1600)
        self.assertEqual(school["enrollment"]["year"], "2024–2025")
        self.assertEqual(school["uca"]["estimatedDivision"], "DI")
        self.assertEqual(school["piaa"]["status"], "outside-pa")
        self.assertEqual(len(school["enrollment"]["gradeSources"]), 4)
        self.assertEqual(result["resultsRefresh"]["schoolAttempts"][-1]["status"], "resolved")
        self.assertEqual(next(s for s in result["schools"] if s["id"] == "varsity:110035"), next(s for s in self.data["schools"] if s["id"] == "varsity:110035"))
        refresh.validate(result)

    def test_unresolved_duplicate_ids_are_attempted_once_without_name_merges(self):
        name = self.data["schools"][0]["name"]
        event = self.event()
        with patch.object(collector, "discover", return_value={event["id"]: event}), patch.object(collector, "collect_event", side_effect=lambda e, **kw: self.collect(e, "999999999", name)), patch.object(research, "get_json") as sources:
            result = refresh.incremental(self.data, self.as_of)
            again = refresh.incremental(result, self.as_of + dt.timedelta(hours=1))
        sources.assert_not_called()
        self.assertEqual(result, again)
        school = next(s for s in result["schools"] if s["id"] == "varsity:999999999")
        self.assertEqual(school["identityStatus"], "unresolved")
        self.assertIsNone(school["enrollment"])
        self.assertEqual(result["resultsRefresh"]["schoolAttempts"][-1]["status"], "unresolved")
        self.assertTrue(school["candidates"])
        refresh.validate(result)
        self.assertNotEqual(research.normalize("Freedom High School"), research.normalize("Freedom Area High School"))

    def test_fetch_and_enrichment_failures_leave_bytes_and_checkpoint_unchanged(self):
        for kind in ("results", "school"):
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as directory:
                data_path = Path(directory) / "scouting.json"
                data_path.write_text(json.dumps(self.data))
                original = data_path.read_bytes()
                event = self.event()
                collect = (lambda e, **kw: (_ for _ in ()).throw(TimeoutError("results failed"))) if kind == "results" else (lambda e, **kw: self.collect(e, "999999999", "Test Academy High School"))
                with patch.object(refresh, "DATA", data_path), patch.object(sys, "argv", ["refresh.py"]), patch.object(collector, "discover", return_value={event["id"]: event}), patch.object(collector, "collect_event", side_effect=collect), patch.object(research, "load_index", return_value=self.index()), patch.object(research, "get_json", side_effect=TimeoutError("NCES failed")):
                    with self.assertRaises(TimeoutError):
                        refresh.main()
                self.assertEqual(data_path.read_bytes(), original)

    def test_concurrent_external_edit_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "scouting.json"
            original = refresh.DATA.read_bytes()
            path.write_bytes(original + b" ")
            with self.assertRaisesRegex(ValueError, "concurrent"):
                refresh.atomic_replace(path, self.data, expected=original)
            self.assertEqual(path.read_bytes(), original + b" ")
            self.assertEqual([p.name for p in Path(directory).iterdir()], ["scouting.json"])

    def test_local_writer_lock_serializes_independent_invocations(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "scouting.json"
            attempted, acquired = threading.Event(), threading.Event()
            def writer():
                attempted.set()
                with refresh.refresh_lock(path):
                    acquired.set()
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
                with refresh.refresh_lock(path):
                    future = executor.submit(writer)
                    self.assertTrue(attempted.wait(timeout=5))
                    self.assertFalse(acquired.wait(timeout=0.1))
                future.result(timeout=5)
            self.assertTrue(acquired.is_set())

    def test_manual_backfill_only_missing_ids_and_manual_research_never_advances_results_checkpoint(self):
        old = self.event(date="2026-11-01")
        inventory = {old["id"]: old, **{e["id"]: e for e in self.data["events"]}}
        with patch.object(collector, "discover", return_value=inventory), patch.object(collector, "collect_event", side_effect=self.collect) as tables:
            self.assertEqual(collector.collect_incremental(self.data, self.as_of)["events"], [])
            delta = collector.collect_incremental(self.data, self.as_of, backfill=True)
        self.assertEqual(tables.call_count, 1)
        self.assertEqual(delta["events"][0]["id"], old["id"])
        unresolved = next(s for s in self.data["schools"] if s["identityStatus"] == "unresolved")
        with patch.object(research, "enrich", return_value=(unresolved, "Explicit unresolved retry.", [])):
            retried = refresh.retry_school(self.data, unresolved["id"])
        self.assertEqual(retried["resultsRefresh"]["checkedThrough"], self.data["resultsRefresh"]["checkedThrough"])
        refresh.validate(retried)
        with self.assertRaisesRegex(ValueError, "unresolved"):
            refresh.retry_school(self.data, "varsity:110035")

    def test_missing_evidence_is_unknown_but_truncated_wrong_id_and_bad_grade_fail(self):
        school = refresh.unknown_school("999999999", "Test Academy High School", self.audit)
        with patch.object(research, "get_json", return_value={"results": [], "count": 0, "next": None}):
            result, reason, sources = research.enrich(school, self.index(), self.audit)
        self.assertIsNone(result["enrollment"])
        self.assertIn("no 2024", reason)
        for payload in [
            {"results": [], "count": 1, "next": None},
            {"results": [{"ncessch": "wrong", "year": 2024}], "count": 1, "next": None},
            {"results": [], "count": 0, "next": "https://example.com/next"},
        ]:
            with patch.object(research, "get_json", return_value=payload):
                with self.assertRaises(ValueError):
                    research.enrich(school, self.index(), self.audit)
        def missing_grade(url):
            return {"results": [], "count": 0, "next": None} if "grade-10" in url else self.school_response(url)
        with patch.object(research, "get_json", side_effect=missing_grade):
            result, _, _ = research.enrich(school, self.index(), self.audit)
        self.assertFalse(result["enrollment"]["complete"])
        self.assertIsNone(result["uca"]["estimatedDivision"])
        def wrong_value(url):
            result = self.school_response(url)
            if "grade-" in url:
                result["results"][0]["enrollment"] = "400"
            return result
        with patch.object(research, "get_json", side_effect=wrong_value), self.assertRaisesRegex(ValueError, "integer"):
            research.enrich(school, self.index(), self.audit)

    def test_official_piaa_uses_cached_profile_and_fixed_audit_without_network_refetch(self):
        source = self.index(pa=True)["schools"][0]
        with patch.object(research, "get_profile") as profiles:
            piaa, sources = research.piaa_for(source, self.index(pa=True))
        profiles.assert_not_called()
        self.assertEqual(piaa["classification"], "3A")
        self.assertEqual(piaa["femaleEnrollment"], 400)
        self.assertEqual(len(sources), 2)
        index = self.index(pa=True)
        index["piaaProfiles"] = []
        with patch.object(research, "get_profile", side_effect=TimeoutError("PIAA unavailable")):
            with self.assertRaises(TimeoutError):
                research.piaa_for(source, index)
        # This row/label shape is from the inspected official Springfield profile.
        html = "<h1>Test Academy High School</h1><p>Test Town PA</p><p>Female Enrollment 400</p><table><tr><td>Girls Competitive Spirit</td><td>AAA</td><td></td></tr></table>"
        with patch.object(research, "get_profile", return_value=html):
            piaa, _ = research.piaa_for(source, index)
        self.assertEqual(piaa["classification"], "3A")
        with patch.object(research, "get_profile", return_value=html.replace("AAA", "AA")), self.assertRaisesRegex(ValueError, "Spirit class"):
            research.piaa_for(source, index)
        self.assertEqual(research.normalize("Abington Senior High School"), research.normalize("Abington SHS"))

    def test_pending_schema_rejects_fabricated_entries_complete_ids_and_future_checkpoint(self):
        for mutation in ("entries", "complete", "checkpoint"):
            candidate = copy.deepcopy(self.data)
            event = self.event(date="2026-12-02")
            event.update(status="awaiting-results", entries=None, divisions=None, issues=["Pending."])
            candidate["resultsRefresh"]["pendingEvents"] = [event]
            if mutation == "entries":
                event["entries"] = 0
            elif mutation == "complete":
                event["id"] = candidate["events"][0]["id"]
            else:
                candidate["resultsRefresh"]["checkedThrough"] = "2027-01-01T12:00:00-05:00"
            with self.subTest(mutation=mutation), self.assertRaises(Exception):
                refresh.validate(candidate)


if __name__ == "__main__":
    unittest.main()
