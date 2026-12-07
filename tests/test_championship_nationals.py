import json
from pathlib import Path
import sys
import tempfile
import unittest
import jsonschema

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import championship_nationals as collector
import collect_championship_results as archive


class NationalsParserTests(unittest.TestCase):
    def table(self, rows, score="Event Score"):
        return ("<table><tr><td>ADVANCED</td><td>Rank</td><td>Program Name</td>"
                f"<td>Team Name</td><td>Raw Score</td><td>Deductions</td><td>{score}</td></tr>"
                + "".join("<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>" for row in rows)
                + "</table>")

    def parse(self, html):
        return collector.parse(html, {"id": "nationals-di", "classification": "DI"}, "example", "https://tv.varsity.com/results")

    def test_all_rounds_groups_original_scores_and_zero(self):
        html = ("<h3>Small Varsity D1</h3><p>Finals</p>"
                + self.table([["", "1", "School &amp; Academy", "Varsity", "0", "0", "0"]])
                + "<p>Semi-Finals - Group A/B/C</p>"
                + self.table([["X", "1", "School &amp; Academy", "Varsity", "91.456", ".25", "91.206"]], "Performance Score")
                + "<p>Prelims - Group A</p>"
                + self.table([["X", "1", "School &amp; Academy", "Varsity", "-", "-", "-"]]))
        data = self.parse(html)
        self.assertEqual([row["round"] for row in data["rows"]], ["Finals", "Semi-Finals", "Preliminaries"])
        self.assertEqual(data["rows"][1]["group"], "Group A/B/C")
        self.assertEqual(data["rows"][1]["scoreLabel"], "Performance score")
        self.assertEqual(data["rows"][1]["advanced"], "X")
        self.assertEqual(data["rows"][1]["score"], 91.206)
        self.assertEqual(data["rows"][0]["score"], 0)
        self.assertEqual(data["rows"][2]["score"], None)
        self.assertEqual(data["rows"][0]["program"], "School & Academy")
        self.assertEqual(sum(item["rows"] for item in data["inventories"]), 3)

    def test_excludes_game_day_and_requested_levels_but_keeps_coed(self):
        html = ""
        for division in ["Small Varsity Coed DII", "Small Varsity DII Game Day", "Small Varsity DII Intermediate", "Varsity Non-Building", "Varsity Non Tumbling"]:
            html += "<h3>" + division + "</h3><p>Finals</p>" + self.table([["", "1", "School", "Team", "90", "0", "90"]])
        data = self.parse(html)
        self.assertEqual([row["division"] for row in data["rows"]], ["Small Varsity Coed DII"])
        self.assertEqual(len(data["excluded"]), 4)

    def test_incomplete_or_unknown_layout_fails(self):
        for html in ["<p>Empty</p>", "<h3>Small Varsity D1</h3>" + self.table([["", "1", "School", "Team", "90", "0", "90"]]),
                     "<h3>Small Varsity D1</h3><p>Finals</p>" + self.table([["", "1", "School"]])]:
            with self.subTest(html=html), self.assertRaises(ValueError):
                self.parse(html)

    def test_checked_archive_passes_full_schema_source_count_and_fixed_audit(self):
        data = json.loads(archive.OUTPUT.read_text())
        archive.validate(data)
        archive.compare_fixed_audit(data)
        self.assertEqual(len([row for row in data["rows"] if row["eventId"].startswith("nationals")]), 660)
        self.assertEqual(len([item for item in data["inventories"] if item["eventId"].startswith("nationals")]), 47)

    def test_failed_validation_never_overwrites_good_archive(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "archive.json"
            output.write_text("last good")
            with self.assertRaises(jsonschema.ValidationError):
                archive.atomic_replace({"version": 99}, output)
            self.assertEqual(output.read_text(), "last good")


if __name__ == "__main__":
    unittest.main()
