import copy
import datetime as dt
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import collect_results as collector
import refresh
import collect_schedule as schedule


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

    def test_lost_standings_and_network_failure_never_write(self):
        regional = copy.deepcopy(self.data)
        regional["rows"].pop()
        with self.assertRaisesRegex(ValueError, "lost previously"):
            refresh.reconcile(self.data, regional, self.audit)
        original = refresh.DATA.read_bytes()
        with patch.object(sys, "argv", ["refresh.py"]), patch.object(schedule, "collect", return_value=(self.data["scheduleEvents"], self.data["scheduleResearch"])), patch.object(collector, "collect", side_effect=TimeoutError("source unavailable")):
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
        with patch.object(sys, "argv", ["refresh.py"]), patch.object(schedule, "request_page", side_effect=TimeoutError("schedule unavailable")):
            with self.assertRaises(TimeoutError):
                refresh.main()
        self.assertEqual(refresh.DATA.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
