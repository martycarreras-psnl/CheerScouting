import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("district_collector", ROOT / "scripts/collect_district_results.py")
collector = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(collector)


class DistrictResultsTests(unittest.TestCase):
    def test_published_contract(self):
        data = json.loads(collector.DATA.read_text())
        schema = json.loads((ROOT / "data/district-results-2026-2027.schema.json").read_text())
        Draft202012Validator(schema, format_checker=Draft202012Validator.FORMAT_CHECKER).validate(data)

    def test_partial_or_prior_season_pdf_is_rejected(self):
        title = "2026-27 PIAA DISTRICT III WELLSPAN HEALTH COMPETITIVE SPIRIT CHAMPIONSHIP RESULTS"
        for source in [title + "\n Cumberland Valley AAA Small A 37.3 26.9 29.2 93.4 0 93.4 1", title.replace("2026-27", "2025-26")]:
            page = Mock()
            page.extract_text.return_value = source
            with patch.object(collector, "PdfReader", return_value=Mock(pages=[page])):
                with self.assertRaises(ValueError):
                    collector.parse_district3("not-read.pdf")

    def test_external_edit_during_parsing_is_preserved(self):
        published = json.loads(collector.DATA.read_text())
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "districts.json"
            source = Path(directory) / "source.pdf"
            target.write_text(json.dumps(published))
            source.write_bytes(b"mocked source parsing")
            edited = {**published, "scope": published["scope"] + " External reviewed edit."}
            edited_bytes = json.dumps(edited).encode()

            def parse(_):
                target.write_bytes(edited_bytes)
                return published["rows"]

            with patch.object(collector, "DATA", target), patch.object(collector, "parse_district3", side_effect=parse), patch.object(sys, "argv", ["collector", "--district3-pdf", str(source)]):
                with self.assertRaisesRegex(RuntimeError, "changed during validation"):
                    collector.main()
            self.assertEqual(target.read_bytes(), edited_bytes)
            self.assertEqual(sorted(path.name for path in Path(directory).iterdir()), ["districts.json", "source.pdf"])

    @unittest.skipUnless(os.environ.get("DISTRICT_SOURCE_PDF"), "Requires reviewed official District 3 PDF cache")
    def test_all_published_rows_equal_complete_official_pdf(self):
        rows = collector.parse_district3(Path(os.environ["DISTRICT_SOURCE_PDF"]))
        published = json.loads(collector.DATA.read_text())
        self.assertEqual(rows, [row for row in published["rows"] if row["inventoryId"] == "d3-complete"])


if __name__ == "__main__":
    unittest.main()
