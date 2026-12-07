import copy
import datetime as dt
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import urllib.error

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
SPEC = importlib.util.spec_from_file_location("district_refresh", ROOT / "scripts/refresh_districts.py")
refresh = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(refresh)
NOW = dt.datetime(2026, 12, 14, 8, tzinfo=dt.timezone.utc)


class DistrictRefreshTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(refresh.DATA.read_bytes())

    def discovery(self, candidates=None, inline=False):
        return {"indexes": refresh.PAGES[3], "candidates": candidates or [], "documents": [], "inline": inline}

    def source(self, url=refresh.collector.SOURCE):
        return {"url": url, "label": "2026-27 Complete Results", "season": "current"}

    def report(self, number, status="pending"):
        return {"number": number, "status": status, "reason": "No supported results captured.", "indexes": refresh.PAGES[number], "candidates": [], "documents": []}

    def test_sport_season_discovery_and_dynamic_indexes(self):
        d3 = {"name": "sports-nav", "extra": {"sport": {"title": "Competitive Spirit"}},
              "items": [{"title": "2026 COMPLETE RESULTS", "url": refresh.collector.SOURCE},
                        {"title": "2025 COMPLETE RESULTS", "url": "/documents/2025/12/6/2025-26-results.pdf"}]}
        html = '<script>var obj = ' + json.dumps(d3) + ';</script>'
        found = refresh.discover(3, lambda _: html.encode())
        self.assertEqual(found["candidates"], [self.source() | {"label": "2026 COMPLETE RESULTS"}])
        model = {"title": "2026 Competitive Spirit", "custom_html1": '&lt;a href="/documents/2026/12/19/spirit-results.pdf"&gt;Results&lt;/a&gt;'}
        found = refresh.discover(7, lambda _: ("var vm = new Championship(" + json.dumps(model) + ");").encode())
        self.assertEqual(found["candidates"][0]["url"], "https://wpial.org/documents/2026/12/19/spirit-results.pdf")
        script = refresh.STORAGE + "sites/official.js"
        asset = {"urlAddress": {"type": "Asset", "url": {"title": "2026-2027 Competitive Spirit Results.pdf", "ownerID": 27645184, "storageServer": 6, "fileName": "hash/spirit-results.pdf"}}}
        responses = {
            refresh.PAGES[10][0]: ("var SiteFilesMap = " + json.dumps({"page-30": script}) + ";").encode(),
            script: ("PagesStructures['30'] = " + json.dumps({"structures": [asset]}) + ";").encode(),
        }
        found = refresh.discover(10, responses.__getitem__)
        self.assertEqual(found["candidates"][0]["url"], refresh.STORAGE + "documents/hash/spirit-results.pdf")
        self.assertEqual(found["indexes"], [refresh.PAGES[10][0], script])

    def test_all_twelve_district_indexes_are_attempted_even_after_failure(self):
        called = []

        def check(number, *_):
            called.append(number)
            if number == 8:
                raise urllib.error.URLError("HTTP 403: Forbidden")
            return self.report(number), []

        with patch.object(refresh, "check_district", side_effect=check):
            candidate, failures = refresh.incremental(self.data, now=NOW)
        self.assertEqual(sorted(called), list(range(1, 13)))
        self.assertEqual([item["number"] for item in failures], [8])
        self.assertIn("403", failures[0]["reason"])
        self.assertEqual(candidate["rows"], self.data["rows"])
        self.assertEqual(candidate["inventories"], self.data["inventories"])
        self.assertEqual(candidate["checkedAt"], self.data["checkedAt"])

    def test_unrecognized_structured_layout_is_an_explicit_source_error(self):
        examples = {
            3: b'<script>var obj = ["sports-nav"];</script>',
            7: b'var vm = new Championship([]);',
            10: b'var SiteFilesMap = [];',
            6: b'<main>Unrelated information</main>',
        }
        for number, response in examples.items():
            with self.subTest(district=number), self.assertRaises(refresh.SourceError):
                refresh.discover(number, lambda _: response)

    def test_pending_state_is_not_completed_or_absent_and_repeat_is_byte_stable(self):
        with patch.object(refresh, "check_district", side_effect=lambda n, *_: (self.report(n), [])):
            first, _ = refresh.incremental(self.data, now=NOW)
            second, failures = refresh.incremental(first, now=NOW + dt.timedelta(days=7))
        self.assertEqual(first, second)
        self.assertFalse(failures)
        for key in ["rows", "inventories", "districts", "checkedAt"]:
            self.assertEqual(first[key], self.data[key])

    def test_completed_capture_does_not_create_an_extra_commit_on_unchanged_check(self):
        source = self.source() | {"sha256": "a" * 64, "status": "captured"}
        old = self.report(3, "captured") | {"reason": "Complete supported source captured.", "candidates": [source], "recordedAt": NOW.isoformat()}
        before = copy.deepcopy(self.data)
        before["automation"] = {"version": 1, "policy": refresh.POLICY, "districts": [old]}

        def check(number, *_):
            report = self.report(number)
            if number == 3:
                report.update(status="unchanged", candidates=[source | {"status": "unchanged"}], reason="Published supported source unchanged; no additional results captured.")
            return report, []

        with patch.object(refresh, "check_district", side_effect=check):
            result, _ = refresh.incremental(before, now=NOW + dt.timedelta(days=7))
        self.assertEqual(result["automation"]["districts"][2], old)

    def test_new_supported_publication_is_parsed_completely_and_keeps_source_text(self):
        before = copy.deepcopy(self.data)
        before["inventories"] = []
        before["rows"] = []
        raw = b"%PDF-checked-complete-sheet"
        with patch.object(refresh, "discover", return_value=self.discovery([self.source()])), patch.object(refresh.collector, "parse_district3", return_value=self.data["rows"]) as parse:
            report, additions = refresh.check_district(3, before, lambda _: raw)
        self.assertEqual(report["status"], "captured")
        self.assertEqual(additions[0][1], self.data["rows"])
        self.assertEqual(additions[0][0]["sourceSha256"], hashlib.sha256(raw).hexdigest())
        self.assertEqual(additions[0][0]["divisions"], refresh.collector.EXPECTED)
        parse.assert_called_once()
        self.assertEqual(before["rows"], [])

    def test_unchanged_supported_source_skips_parser_changed_source_requires_review(self):
        raw = b"%PDF-original"
        before = copy.deepcopy(self.data)
        before["inventories"][0]["sourceSha256"] = hashlib.sha256(raw).hexdigest()
        with patch.object(refresh, "discover", return_value=self.discovery([self.source()])), patch.object(refresh.collector, "parse_district3") as parse:
            report, additions = refresh.check_district(3, before, lambda _: raw)
            self.assertEqual(report["status"], "unchanged")
            self.assertFalse(additions)
            parse.assert_not_called()
            report, additions = refresh.check_district(3, before, lambda _: raw + b"corrected")
        self.assertEqual(report["status"], "needs-review")
        self.assertIn("source changed", report["reason"])
        self.assertFalse(additions)
        self.assertEqual(before["rows"], self.data["rows"])

    def test_new_unsupported_source_is_visible_not_silently_captured(self):
        item = self.source("https://districtxi.com/uploads/26-27/Spirit-results.pdf")
        with patch.object(refresh, "discover", return_value=self.discovery([item])), patch.object(refresh, "inspect_pdf", return_value="2026-2027 Competitive Spirit Results"):
            report, additions = refresh.check_district(11, self.data, lambda _: b"%PDF-source")
        self.assertEqual(report["status"], "needs-review")
        self.assertIn("New result format", report["reason"])
        self.assertFalse(additions)
        self.assertEqual(report["candidates"][0]["sha256"], hashlib.sha256(b"%PDF-source").hexdigest())

    def test_reviewed_drive_handbook_is_not_results_and_changed_contents_require_review(self):
        url = next(iter(refresh.INFORMATION_DOCUMENTS))
        raw = b"%PDF-checked-information"
        item = self.source(url)
        with patch.object(refresh, "INFORMATION_DOCUMENTS", {url: hashlib.sha256(raw).hexdigest()}), patch.object(refresh, "discover", return_value=self.discovery([item])):
            report, additions = refresh.check_district(4, self.data, lambda _: raw)
            self.assertEqual(report["status"], "pending")
            self.assertEqual(report["candidates"][0]["status"], "verified-information")
            self.assertFalse(additions)
            report, additions = refresh.check_district(4, self.data, lambda _: raw + b"new-results")
            self.assertEqual(report["status"], "needs-review")
            self.assertIn("information document changed", report["reason"])
            self.assertFalse(additions)

    def test_missing_published_source_partial_or_inaccessible_pdf_never_replaces_standings(self):
        for body in [b"not a PDF", b"<html>Access denied</html>"]:
            with patch.object(refresh, "discover", return_value=self.discovery([self.source()])):
                report, additions = refresh.check_district(3, self.data, lambda _: body)
            self.assertEqual(report["status"], "needs-review")
            self.assertFalse(additions)
        with patch.object(refresh, "discover", return_value=self.discovery()):
            report, additions = refresh.check_district(3, self.data)
        self.assertIn("Published source missing", report["reason"])
        self.assertFalse(additions)

    def test_no_partial_district_capture_if_companion_or_other_table_fails(self):
        before = copy.deepcopy(self.data)
        before["rows"] = []
        before["inventories"] = []
        other = self.source("https://piaad3.org/documents/2026/12/5/unrecognized-results.pdf")
        with patch.object(refresh, "discover", return_value=self.discovery([self.source(), other])), patch.object(refresh.collector, "parse_district3", return_value=self.data["rows"]), patch.object(refresh, "inspect_pdf", return_value="2026-27 results"):
            report, additions = refresh.check_district(3, before, lambda _: b"%PDF-content")
        self.assertEqual(report["status"], "needs-review")
        self.assertFalse(additions)
        self.assertEqual(report["candidates"][0]["status"], "needs-review")

    def test_past_and_ambiguous_sources_inline_results_and_blocked_hosts_are_safe(self):
        self.assertEqual(refresh.season("December 20, 2025"), "old")
        self.assertEqual(refresh.season("/documents/2026/1/5/results.pdf"), "old")
        self.assertEqual(refresh.season("/documents/2026/12/19/results.pdf"), "current")
        self.assertEqual(refresh.season("2026 result"), "unknown")
        for source in ["http://piaad3.org/results.pdf", "https://localhost/results.pdf", "https://127.0.0.1/results.pdf", "https://piaad3.org@evil.example/results.pdf"]:
            with self.assertRaises(refresh.SourceError):
                refresh.safe_url(source)
        item = self.source("https://districtxi.com/uploads/old-results.pdf")
        with patch.object(refresh, "discover", return_value=self.discovery([item])), patch.object(refresh, "inspect_pdf", return_value="2025-2026 Competitive Spirit Results"):
            report, additions = refresh.check_district(11, self.data, lambda _: b"%PDF-old")
        self.assertEqual(report["status"], "pending")
        self.assertEqual(report["candidates"][0]["status"], "prior-season")
        with patch.object(refresh, "discover", return_value=self.discovery(inline=True)):
            report, _ = refresh.check_district(11, self.data)
        self.assertEqual(report["status"], "needs-review")

    def test_new_linked_sport_page_is_discovered_and_old_news_not_imported(self):
        url = refresh.PAGES[12][0]
        linked = "https://www.piaad12.org/competitive-cheer-championships/"
        responses = {
            url: f'<main>Competitive Cheer<a href="{linked}">2026-27 Competitive Cheer Championships</a></main>'.encode(),
            linked: b'<main>2026-27 Competitive Cheer<a href="/uploads/26-27/spirit-results.pdf">Complete Results</a></main>',
        }
        result = refresh.discover(12, responses.__getitem__)
        self.assertIn(linked, result["indexes"])
        self.assertTrue(any(item["url"].endswith("spirit-results.pdf") for item in result["candidates"]))
        old_news = b'<main>Competitive Spirit<article><span class="posts-date">December 20, 2025</span><a href="/old-spirit-titles/">Competitive Spirit Titles</a></article></main>'
        result = refresh.discover(9, lambda _: old_news)
        self.assertFalse(result["candidates"])

    def test_atomic_validation_and_concurrent_edit_failures_preserve_bytes(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "district.json"
            original = json.dumps(self.data).encode()
            target.write_bytes(original)
            bad = copy.deepcopy(self.data)
            bad["rows"].pop()
            with self.assertRaises(subprocess.CalledProcessError):
                refresh.atomic_replace(target, bad, original)
            self.assertEqual(target.read_bytes(), original)
            external = original + b"\n"
            target.write_bytes(external)
            with self.assertRaisesRegex(refresh.SourceError, "changed during refresh"):
                refresh.atomic_replace(target, self.data, original)
            self.assertEqual(target.read_bytes(), external)
            self.assertEqual(list(Path(directory).iterdir()), [target])

    def test_deliberate_source_check_preserves_automatic_inventory_verification_metadata(self):
        raw = b"%PDF-reviewed"
        candidate = copy.deepcopy(self.data)
        candidate["inventories"][0] = refresh.collector.district3_inventory(raw) | {"verifiedAt": NOW.isoformat()}
        with tempfile.TemporaryDirectory() as directory:
            target, pdf = Path(directory) / "district.json", Path(directory) / "source.pdf"
            target.write_text(json.dumps(candidate))
            pdf.write_bytes(raw)
            before = target.read_bytes()
            with patch.object(refresh.collector, "DATA", target), patch.object(refresh.collector, "parse_district3", return_value=candidate["rows"]), patch.object(sys, "argv", ["collector", "--district3-pdf", str(pdf), "--check"]):
                refresh.collector.main()
            self.assertEqual(target.read_bytes(), before)

    def test_future_captured_inventory_keeps_its_own_verification_date_after_later_failure(self):
        candidate = copy.deepcopy(self.data)
        candidate["inventories"][0].update(eventDate="2026-12-12", verifiedAt="2026-12-14T03:00:00-05:00")
        candidate["districts"][2]["eventDate"] = "2026-12-12"
        with patch.object(refresh, "check_district", side_effect=lambda n, *_: (self.report(n, "error"), [])):
            candidate, _ = refresh.incremental(candidate, now=NOW)
        with tempfile.NamedTemporaryFile(mode="w", suffix=".json") as handle:
            json.dump(candidate, handle)
            handle.flush()
            refresh.collector.validate(handle.name)
        self.assertEqual(candidate["checkedAt"], self.data["checkedAt"])

    @unittest.skipUnless(os.environ.get("DISTRICT_DISCOVERY_CACHE"), "Requires actual reviewed official response cache")
    def test_actual_official_sources_preserve_every_published_row(self):
        root = Path(os.environ["DISTRICT_DISCOVERY_CACHE"])
        index = json.loads((root / "sources.json").read_text())

        def get(url):
            if url not in index:
                raise OSError("Uncached/blocked official source: " + url)
            return (root / index[url]).read_bytes()

        candidate, _ = refresh.incremental(self.data, get, now=NOW)
        self.assertEqual(candidate["rows"], self.data["rows"])
        self.assertEqual(candidate["inventories"], self.data["inventories"])
        d3 = candidate["automation"]["districts"][2]
        self.assertEqual(d3["status"], "unchanged")
        self.assertEqual([item["status"] for item in d3["candidates"]], ["unchanged", "verified-companion"])


class RefreshWorkflowTests(unittest.TestCase):
    def test_independent_failures_remain_visible_without_blocking_valid_publication(self):
        workflow = (ROOT / ".github/workflows/refresh.yml").read_text()
        self.assertEqual(workflow.count("cron:"), 1)
        self.assertIn("cron: '0 8 * * 1'", workflow)
        for collector in ["regionals", "districts"]:
            self.assertRegex(workflow, rf"id: {collector}\n\s+continue-on-error: true")
            self.assertIn("${{ steps." + collector + ".outcome }}", workflow)
        self.assertIn("if: always() && needs.refresh.outputs.changed == 'true'", workflow)
        self.assertIn('if [ "$REGIONALS" != "success" ] || [ "$DISTRICTS" != "success" ]', workflow)
        self.assertIn("exit 1", workflow)

    def test_any_collector_failure_marks_action_failed_and_describes_independent_publication(self):
        workflow = (ROOT / ".github/workflows/refresh.yml").read_text()
        block = workflow.split("name: Report independent collection outcomes", 1)[1].split("run: |\n", 1)[1].split("  publish:", 1)[0]
        commands = "\n".join(line[10:] for line in block.splitlines())
        for regionals, districts in [("success", "success"), ("failure", "success"), ("success", "failure"), ("failure", "failure")]:
            with self.subTest(regionals=regionals, districts=districts), tempfile.TemporaryDirectory() as directory:
                summary = Path(directory) / "summary"
                env = {**os.environ, "GITHUB_STEP_SUMMARY": str(summary), "REGIONALS": regionals, "DISTRICTS": districts}
                result = subprocess.run(["bash", "-e", "-c", commands], env=env, capture_output=True, text=True)
                self.assertEqual(result.returncode, 0 if regionals == districts == "success" else 1)
                self.assertIn("Only validated changes are committed", summary.read_text())
                if result.returncode:
                    self.assertIn("Valid independent changes may still be published", result.stdout)

    def test_commit_and_publish_gate_for_regional_district_both_and_no_change(self):
        workflow = (ROOT / ".github/workflows/refresh.yml").read_text()
        block = workflow.split("id: save\n        run: |\n", 1)[1].split("      - name:", 1)[0]
        commands = "\n".join(line[10:] for line in block.splitlines())
        for regionals, districts in [(False, False), (True, False), (False, True), (True, True)]:
            with self.subTest(regionals=regionals, districts=districts), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                repo = root / "repo"
                repo.mkdir()

                def git(*args):
                    return subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True, text=True).stdout.strip()

                subprocess.run(["git", "init", "--bare", str(root / "remote")], check=True, capture_output=True)
                git("init")
                git("config", "user.name", "test")
                git("config", "user.email", "test@example.invalid")
                (repo / "data").mkdir()
                (repo / "scripts").mkdir()
                for script in ["refresh.py", "collect_district_results.py"]:
                    (repo / "scripts" / script).write_text("raise SystemExit(0)\n")
                files = ["data/scouting.json", "data/district-results-2026-2027.json"]
                for path in files:
                    (repo / path).write_text("{}\n")
                (repo / "unrelated.txt").write_text("preserve\n")
                git("add", ".")
                git("commit", "-m", "baseline")
                git("remote", "add", "origin", str(root / "remote"))
                for path, changed in zip(files, [regionals, districts]):
                    if changed:
                        (repo / path).write_text('{"new":true}\n')
                (repo / "unrelated.txt").write_text("not staged\n")
                output = root / "output"
                env = {**os.environ, "GITHUB_OUTPUT": str(output), "PATH": str(Path(sys.executable).parent) + os.pathsep + os.environ["PATH"]}
                subprocess.run(["bash", "-e", "-c", commands], cwd=repo, env=env, check=True, capture_output=True)
                self.assertIn("changed=" + str(regionals or districts).lower(), output.read_text())
                if regionals or districts:
                    changed = git("diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD").splitlines()
                    self.assertEqual(set(changed), {path for path, enabled in zip(files, [regionals, districts]) if enabled})
                    self.assertIn("Co-authored-by: Copilot App", git("log", "-1", "--format=%B"))
                self.assertEqual(git("diff", "--name-only"), "unrelated.txt")


if __name__ == "__main__":
    unittest.main()
