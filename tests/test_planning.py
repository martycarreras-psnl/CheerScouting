import copy
from email.message import Message
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
import urllib.error
from unittest.mock import patch

import test_refresh as fixtures

collector = fixtures.collector
refresh = fixtures.refresh
research = fixtures.research


class PlanningTests(unittest.TestCase):
    def setUp(self):
        fixtures.IncrementalTests.setUp(self)
        self.data["planning"].update(asOf=self.data["asOf"], events=[], rows=[], schools=[], pendingEvents=[], schoolAttempts=[])
        self.data = refresh.reconcile(self.data, self.data, self.audit)
    event = fixtures.IncrementalTests.event
    collect = fixtures.IncrementalTests.collect
    index = fixtures.IncrementalTests.index
    school_response = fixtures.IncrementalTests.school_response

    def refresh_at(self, previous, as_of):
        with patch.object(refresh.dt, "datetime", wraps=fixtures.dt.datetime) as clock:
            clock.now.return_value = max(as_of + fixtures.dt.timedelta(minutes=1), fixtures.dt.datetime.fromisoformat(previous["retrievedAt"]))
            return refresh.incremental(previous, as_of)

    def seed(self):
        self.data["planning"].update(events=copy.deepcopy(self.data["events"]), rows=[], schools=[], pendingEvents=[], schoolAttempts=[])
        self.target = next(event for event in self.data["events"] if event["entries"])
        self.data["planning"]["events"] = [event for event in self.data["planning"]["events"] if event["id"] != self.target["id"]]

    def broad(self, event, broad, existing_rows):
        self.assertTrue(broad)
        self.assertEqual(existing_rows, [row for row in self.data["rows"] if row["eventId"] == event["id"]])
        extra = copy.deepcopy(existing_rows[0])
        extra.update(division="Medium Varsity", id=extra["id"].replace(":Small", ":Medium"))
        self.assertNotEqual(extra["id"], existing_rows[0]["id"])
        rows = [*existing_rows, extra]
        event.update(entries=len(rows), divisions=list(dict.fromkeys([*(row["division"] for row in existing_rows), "Medium Varsity"])), status="collected")
        return event, rows

    def test_backfill_only_missing_event_reuses_small_and_old_schools_and_does_not_advance_cutoff(self):
        self.seed()
        with patch.object(collector, "collect_event", side_effect=self.broad) as tables, patch.object(research, "get_json") as school_sources:
            result = refresh.planning_backfill(self.data)
            again = refresh.planning_backfill(result)
        self.assertEqual(tables.call_count, 1)
        school_sources.assert_not_called()
        self.assertEqual(result, again)
        for key in ("events", "rows", "schools", "resultsRefresh", "scheduleEvents", "scheduleResearch", "asOf"):
            self.assertEqual(result[key], self.data[key])
        self.assertEqual(len(result["planning"]["rows"]), 1)
        refresh.validate(result)

    def test_pending_broader_inventory_recovers_without_refetching_retained_small(self):
        self.seed()
        def unavailable(event, **kwargs):
            event.update(status="unavailable", issues=["Broader inventory unavailable."])
            return event, []
        with patch.object(collector, "collect_event", side_effect=unavailable):
            waiting = refresh.planning_backfill(self.data)
        self.assertEqual(waiting["planning"]["pendingEvents"][0]["id"], self.target["id"])
        self.assertIsNone(waiting["planning"]["pendingEvents"][0]["entries"])
        self.data = waiting
        with patch.object(collector, "discover", return_value={event["id"]: event for event in self.data["events"]}), patch.object(collector, "collect_event", side_effect=self.broad) as tables:
            result = self.refresh_at(waiting, self.as_of + fixtures.dt.timedelta(days=1))
        self.assertEqual(tables.call_count, 1)
        self.assertEqual(result["planning"]["pendingEvents"], [])
        self.assertEqual(result["rows"], waiting["rows"])
        refresh.validate(result)

    def test_new_event_is_fetched_once_partitioned_and_new_program_researched_once(self):
        event = self.event()
        def collect(event, **kwargs):
            self.assertTrue(kwargs["broad"])
            result, rows = self.collect(event)
            extra = copy.deepcopy(rows[0])
            extra.update(id=f"{event['id']}:Medium Varsity:Finals:row-0-999999999",
                         schoolId="varsity:999999999", team="Test Academy High School", division="Medium Varsity")
            result.update(entries=2, divisions=[rows[0]["division"], "Medium Varsity"])
            return result, [*rows, extra]
        with patch.object(collector, "discover", return_value={event["id"]: event}), patch.object(collector, "collect_event", side_effect=collect) as tables, patch.object(research, "load_index", return_value=self.index()), patch.object(research, "get_json", side_effect=self.school_response) as sources:
            result = refresh.incremental(self.data, self.as_of)
            again = refresh.incremental(result, self.as_of)
        self.assertEqual(tables.call_count, 1)
        self.assertEqual(sources.call_count, 5)
        self.assertEqual(result, again)
        self.assertEqual(result["rows"][:-1], self.data["rows"])
        self.assertEqual(result["planning"]["rows"][-1]["schoolId"], "varsity:999999999")
        self.assertEqual(result["planning"]["schools"][-1]["enrollment"]["total"], 1600)
        self.assertEqual(result["planning"]["schoolAttempts"][-1]["status"], "resolved")
        refresh.validate(result)
        next_event = self.event("55556", date="2026-12-05")
        with patch.object(collector, "discover", return_value={next_event["id"]: next_event}), patch.object(collector, "collect_event", side_effect=lambda e, **kw: self.collect(e, "999999999", "Test Academy High School")), patch.object(research, "get_json") as sources:
            moved = self.refresh_at(result, self.as_of + fixtures.dt.timedelta(days=1))
        sources.assert_not_called()
        self.assertFalse(any(s["id"] == "varsity:999999999" for s in moved["planning"]["schools"]))
        self.assertTrue(any(s["id"] == "varsity:999999999" for s in moved["schools"]))
        refresh.validate(moved)

    def test_backfill_source_or_enrichment_failure_preserves_authoritative_bytes(self):
        for failure in ("table", "research"):
            with self.subTest(failure=failure), tempfile.TemporaryDirectory() as directory:
                self.seed()
                path = Path(directory) / "scouting.json"
                path.write_text(json.dumps(self.data))
                original = path.read_bytes()
                def source(event, **kwargs):
                    if failure == "table":
                        raise TimeoutError("Source failed")
                    event, rows = self.broad(event, **kwargs)
                    rows[-1].update(id=rows[-1]["id"].rsplit("-", 1)[0] + "-999999999",
                                    schoolId="varsity:999999999", team="Test Academy High School")
                    return event, rows
                with patch.object(refresh, "DATA", path), patch.object(sys, "argv", ["refresh.py", "--planning-backfill"]), patch.object(collector, "collect_event", side_effect=source), patch.object(research, "load_index", return_value=self.index()), patch.object(research, "get_json", side_effect=TimeoutError("Research failed")):
                    with self.assertRaises(TimeoutError):
                        refresh.main()
                self.assertEqual(path.read_bytes(), original)

    def test_broad_complete_table_skips_small_and_excludes_non_varsity(self):
        divisions = ["Small Varsity", "Medium Varsity", "Super Varsity Game Day", "Large Junior Varsity", "Junior High", "Varsity Non Tumbling", "Recreational Varsity"]
        event = fixtures.CollectorTests().event()
        retained = collector.parse_rows(fixtures.CollectorTests().table(), event, "Small Varsity", "Finals", event["source"])
        calls = []
        def get(path, params):
            facets = json.loads(params["facets"])
            if "division" not in facets:
                return {"container": {"filters": {"filters": [{"id": "filter-division", "options": [{"title": d} for d in divisions]}]}}}
            calls.append(facets["division"])
            return {"container": {"content": {"items": [
                {"type": "title-with-action", "title": facets["division"] + " Finals"},
                fixtures.CollectorTests().table(str(len(calls) + 123)),
            ]}}}
        with patch.object(collector, "get", side_effect=get):
            result, rows = collector.collect_event(event, broad=True, existing_rows=retained)
        self.assertEqual(calls, ["Medium Varsity", "Super Varsity Game Day"])
        self.assertEqual(rows[0], retained[0])
        self.assertEqual(result["entries"], 3)

    def test_planning_loss_and_scope_corruption_are_rejected(self):
        self.seed()
        with patch.object(collector, "collect_event", side_effect=self.broad):
            result = refresh.planning_backfill(self.data)
        for key in ("events", "rows"):
            missing = copy.deepcopy(result)
            missing["planning"][key].pop()
            with self.assertRaisesRegex(ValueError, "lost previously collected planning"):
                refresh.reconcile(result, missing, self.audit)
        for mutate in (
            lambda d: d["planning"]["rows"][0].update(division="Small Varsity"),
            lambda d: d["planning"]["events"][0].update(date="2027-01-01"),
            lambda d: d["planning"]["rows"][0].update(schoolId="varsity:888888888"),
        ):
            invalid = copy.deepcopy(result)
            mutate(invalid)
            with self.assertRaises(Exception):
                refresh.validate(invalid)

    def test_boundary_fixture_stays_valid_after_future_main_and_planning_additions(self):
        future = copy.deepcopy(self.data)
        event = self.event("55555", date="2026-12-10")
        event, rows = self.collect(event)
        future["events"].append(event)
        future["rows"].extend(rows)
        future["planning"]["events"].append(copy.deepcopy(event))
        future["asOf"] = future["resultsRefresh"]["checkedThrough"] = "2026-12-11T12:00:00-05:00"
        future["retrievedAt"] = max(fixtures.dt.datetime.fromisoformat(future["retrievedAt"]), fixtures.dt.datetime.fromisoformat(future["asOf"])).isoformat()
        future["scheduleEvents"] = fixtures.schedule.reconcile_status(future["scheduleEvents"], future["events"], future["asOf"])
        refresh.validate(future)
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "future.json"
            path.write_text(json.dumps(future))
            with patch.object(refresh, "DATA", path):
                fixture = fixtures.incremental_fixture()
        self.assertFalse(any(item["id"] == "55555" for item in fixture["events"]))
        self.assertFalse(any(item["id"] == "55555" for item in fixture["planning"]["events"]))
        self.assertEqual(fixture["rows"], self.data["rows"])
        refresh.validate(fixture)

    def test_legacy_nces_encoding_and_bounded_rate_limit_retry(self):
        response = io.BytesIO(b'<meta charset="windows-1252">School\x92s profile')
        response.headers = Message()
        with patch.object(research.urllib.request, "urlopen", return_value=response):
            self.assertIn("School’s", research.get_profile("https://nces.ed.gov/example"))
        error = urllib.error.HTTPError("https://example.com", 429, "limited", Message(), None)
        with patch.object(research.urllib.request, "urlopen", side_effect=error) as requests, patch.object(research.time, "sleep"):
            with self.assertRaises(urllib.error.HTTPError):
                research.get_json("https://example.com")
        self.assertEqual(requests.call_count, 3)

    def test_official_public_grade_alternative_checks_year_identity_and_suppression(self):
        source = self.index()["schools"][0]
        page = f"""School Name: {source['name']} NCES School ID: {source['ncesId']}
        Physical Address: 1 Main Road Test Town NC Phone: 123
        Enrollment Characteristics (2024-2025 school year)
        Enrollment by Grade:<table><tr><td></td><td>9</td><td>10</td><td>11</td><td>12</td></tr>
        <tr><td>Students</td><td>400</td><td>410</td><td>-</td><td>420</td></tr></table>
        Enrollment by Gender:"""
        with patch.object(research, "get_profile", return_value=page):
            grades, url = research.nces_public_grades(source)
        self.assertEqual(grades, {"9": 400, "10": 410, "11": None, "12": 420})
        self.assertEqual(url, source["source"])
        for invalid in (page.replace("2024-2025", "2025-2026"), page.replace(source["ncesId"], "999"),
                        page.replace("Test Town NC", "Other Town PA"), page.replace("<td>410</td>", "<td>bad</td>")):
            with patch.object(research, "get_profile", return_value=invalid):
                with self.assertRaises(ValueError):
                    research.nces_public_grades(source)

    def test_new_private_single_gender_or_imputed_counts_do_not_establish_uca_class(self):
        for flag in ("singleGender", "imputed"):
            index = self.index()
            index["schools"][0].update(kind="private", year="2023–2024", grades={str(g): 400 for g in range(9, 13)}, completeGradeSpan=True, **{flag: True})
            school = refresh.unknown_school("999999999", "Test Academy High School", self.audit)
            with patch.object(research, "get_profile", return_value="PSS Private School Universe Survey data for the 2023-24 school year Test Academy High School Test Town"):
                result, _, _ = research.enrich(school, index, self.audit)
            self.assertEqual(result["enrollment"]["total"], 1600)
            self.assertIsNone(result["uca"]["estimatedDivision"])
