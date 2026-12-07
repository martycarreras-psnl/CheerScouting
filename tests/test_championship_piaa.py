from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

from pypdf import PdfWriter
from pypdf.generic import (
    DecodedStreamObject, DictionaryObject, NameObject,
)

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import championship_piaa as piaa


HEADER = "Rank Team Name Cheer Building Overall Base Score Deductions Total"
TITLE = "2A Small Varsity Prelims - Group A"
TABLE = f"""{TITLE}
{HEADER}
1 Archbishop Wood High School 25.2 29.7 18.6 73.50 1 72.50
2 Hampton High School 22.3 25.2 23.7 71.20 2 69.20
"""
META = dict(division="2A Small Varsity", round_name="Preliminaries", group="Group A")


def pdf_bytes(tables):
    """Create small in-memory PDF tables without storing public source PDFs."""
    writer = PdfWriter()
    for text in tables:
        page = writer.add_blank_page(width=900, height=700)
        font = DictionaryObject({
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        })
        page[NameObject("/Resources")] = DictionaryObject({
            NameObject("/Font"): DictionaryObject({NameObject("/F1"): writer._add_object(font)}),
        })
        operations = ["BT /F1 10 Tf 20 650 Td 20 TL"]
        for line in text.splitlines():
            escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            operations.append(f"({escaped}) Tj T*")
        operations.append("ET")
        stream = DecodedStreamObject()
        stream.set_data("\n".join(operations).encode("ascii"))
        page[NameObject("/Contents")] = writer._add_object(stream)
    output = BytesIO()
    writer.write(output)
    return output.getvalue()


class TableTests(unittest.TestCase):
    def test_published_group_names_components_and_base_are_transcribed(self):
        rows = piaa.parse_table(TABLE, **META)
        self.assertEqual(rows[0]["team"], "Archbishop Wood High School")
        self.assertEqual(rows[0]["components"], {"Cheer": 25.2, "Building": 29.7, "Overall": 18.6})
        self.assertEqual((rows[0]["raw"], rows[0]["deductions"], rows[0]["score"]), (73.5, 1, 72.5))
        self.assertEqual(rows[0]["rank"], "1")
        self.assertEqual(rows[0]["advanced"], "")
        with self.assertRaises(piaa.PiaaExtractionError):
            piaa.parse_table(TABLE, **dict(META, group="Group B"))

    def test_numeric_annotation_is_not_a_score_and_zero_is_valid(self):
        text = f"""{TITLE}
{HEADER} Advanced
1 Pope John Paul II High School 19.1 26.3 21.3 66.70 0 66.70 Finals (top 3)
2 Union/A-C Valley High School 0 0 0 0 0 0 Semi-Finals
"""
        rows = piaa.parse_table(text, **META)
        self.assertEqual(rows[0]["advanced"], "Finals (top 3)")
        self.assertEqual(rows[0]["team"], "Pope John Paul II High School")
        self.assertEqual(rows[0]["score"], 66.7)
        self.assertEqual(rows[1]["team"], "Union/A-C Valley High School")
        self.assertEqual((rows[1]["raw"], rows[1]["deductions"], rows[1]["score"]), (0, 0, 0))

    def test_explicit_unavailable_and_negative_values_are_not_recalculated(self):
        # Synthetic edge cases, not claims that the 2026 sources contain these.
        text = f"{TITLE}\n{HEADER}\n1 Example Academy 21 22 23 77 -0.5 N/A\n"
        row = piaa.parse_table(text, **META)[0]
        self.assertEqual(row["raw"], 77)
        self.assertEqual(row["deductions"], -0.5)
        self.assertIsNone(row["score"])
        self.assertEqual(row["components"]["Overall"], 23)

    def test_missing_cells_unknown_lines_and_unlabelled_annotations_fail(self):
        bad_rows = (
            "1 Example School 21 22 23 77 0",
            "1 Example School 21 22 23 77 0 77 Finals 3",
            "1 Example School 21 22 23 77 0 77 3",
            "1 Example School 21 22 23 77 0 77\nUnexpected footer",
        )
        for row in bad_rows:
            with self.subTest(row=row), self.assertRaises(piaa.PiaaExtractionError):
                piaa.parse_table(f"{TITLE}\n{HEADER}\n{row}\n", **META)

    def test_terminal_rank_and_published_footer_validate_completeness(self):
        self.assertEqual(len(piaa.parse_table(TABLE + "Total Teams: 2\n", **META)), 2)
        for text in (TABLE + "Total Teams: 3\n", TABLE.replace("2 Hampton", "3 Hampton")):
            with self.subTest(text=text), self.assertRaises(piaa.PiaaExtractionError):
                piaa.parse_table(text, **META)

    def test_original_tie_rank_and_school_punctuation(self):
        text = TABLE.replace("2 Hampton", "1T Canon-McMillan")
        rows = piaa.parse_table(text, **META)
        self.assertEqual(rows[1]["rank"], "1T")
        self.assertEqual(rows[1]["team"], "Canon-McMillan High School")


class PdfTests(unittest.TestCase):
    def test_actual_pdf_extraction_and_real_page_numbers(self):
        second = (TABLE.replace("1 Archbishop Wood", "3 Pope John Paul II")
                  .replace("2 Hampton", "4 Wilson Area"))
        rows = piaa.parse_pdf(pdf_bytes([TABLE, second]), **META)
        self.assertEqual(len(rows), 4)
        self.assertEqual([row["page"] for row in rows], [1, 1, 2, 2])
        self.assertEqual(rows[2]["team"], "Pope John Paul II High School")

    def test_independent_layout_disagreement_is_an_error(self):
        with patch.object(piaa, "_positioned_text", return_value=TABLE.replace("73.50", "73.51")):
            with self.assertRaisesRegex(piaa.PiaaExtractionError, "disagreement"):
                piaa.parse_pdf(pdf_bytes([TABLE]), **META)

    def test_unreadable_or_empty_page_cannot_silently_truncate(self):
        for content in (b"not a PDF", pdf_bytes([TABLE, ""])):
            with self.subTest(size=len(content)), self.assertRaises(piaa.PiaaExtractionError):
                piaa.parse_pdf(content, **META)

    def test_skipped_first_page_and_interpage_rank_gap_fail(self):
        third = TABLE.replace("1 Archbishop Wood", "5 Pope John Paul II").replace("2 Hampton", "6 Wilson Area")
        for tables in ([third], [TABLE, third]):
            with self.subTest(tables=tables), self.assertRaisesRegex(piaa.PiaaExtractionError, "across PDF"):
                piaa.parse_pdf(pdf_bytes(tables), **META)


class InventoryTests(unittest.TestCase):
    def test_partial_manifest_is_an_error_not_finals_only_success(self):
        with patch.object(Path, "read_text", return_value="[]"):
            with self.assertRaisesRegex(piaa.PiaaExtractionError, "17 official"):
                piaa.collect("unused")

    def test_source_division_and_round_must_match_published_link(self):
        spec = piaa.SOURCE_SPECS[0]
        good = {"label": "2A Small Varsity (Group A)",
                "url": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20GROUP%20A%20PRELIMS.pdf"}
        self.assertEqual(piaa._validate_link(good, spec, 0), good["url"])
        for changes in ({"label": "3A Small Varsity (Group A)"},
                        {"url": good["url"].replace("PRELIMS", "FINALS")},
                        {"url": good["url"].replace("www.piaa.org", "example.com")}):
            with self.subTest(changes=changes), self.assertRaises(piaa.PiaaExtractionError):
                piaa._validate_link(dict(good, **changes), spec, 0)

    def test_missing_pdf_and_truncated_source_are_not_availability_gaps(self):
        links = []
        for division, round_name, group, count in piaa.SOURCE_SPECS:
            size = "COED" if division == "Coed Varsity" else " ".join(division.upper().split()[:2])
            token = {"Preliminaries": "PRELIMS", "Semi-Finals": "SEMIS", "Finals": "FINALS"}[round_name]
            filename = " ".join(part for part in (size, group.upper(), token) if part)
            links.append({
                "label": f"{division} ({group})" if group else division,
                "url": f"https://www.piaa.org/assets/web/documents/{filename.replace(' ', '%20')}.pdf",
            })
        with patch.object(Path, "read_text", return_value=json.dumps(links)):
            with patch.object(Path, "read_bytes", side_effect=FileNotFoundError("missing")):
                with self.assertRaisesRegex(piaa.PiaaExtractionError, "Missing/unreadable"):
                    piaa.collect("unused")
            with patch.object(Path, "read_bytes", return_value=pdf_bytes([TABLE])):
                with self.assertRaisesRegex(piaa.PiaaExtractionError, "source total 11, extracted 2"):
                    piaa.collect("unused")

    def test_retained_audit_discrepancies_are_reported_without_mutation(self):
        row = dict(piaa.parse_table(TABLE, **META)[0], division="2A Small Varsity",
                   round="Finals", source="official.pdf#page=1")
        audit = {key: value for key, value in row.items() if key != "components"}
        audit.update({key.lower(): value for key, value in row["components"].items()})
        fragment = {"rows": [row]}
        self.assertEqual(piaa.validate_finals_against_audit(fragment, [audit]), [])
        audit["score"] = 0
        before = json.dumps(audit)
        discrepancies = piaa.validate_finals_against_audit(fragment, [audit])
        self.assertEqual(discrepancies[0]["field"], "score")
        self.assertEqual(discrepancies[0]["published"], 72.5)
        self.assertEqual(json.dumps(audit), before)


@unittest.skipUnless(os.environ.get("PIAA_CACHE_DIR"), "Set PIAA_CACHE_DIR to the downloaded official cache")
class OfficialCacheTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cache = Path(os.environ["PIAA_CACHE_DIR"])
        cls.fragment = piaa.collect(cls.cache)

    def test_all_seventeen_sources_and_reviewed_row_totals(self):
        fragment = self.fragment
        self.assertEqual(len(fragment["inventories"]), 17)
        self.assertEqual([item["rows"] for item in fragment["inventories"]],
                         [11, 21, 12, 20, 14, 19, 22, 6, 10, 3, 5, 5, 8, 13, 5, 6, 7])
        self.assertEqual(len(fragment["rows"]), 187)
        self.assertEqual(len({row["id"] for row in fragment["rows"]}), 187)
        self.assertEqual(fragment["gaps"], [])
        self.assertEqual({row["round"] for row in fragment["rows"]},
                         {"Preliminaries", "Semi-Finals", "Finals"})
        for index, item in enumerate(fragment["inventories"]):
            content = (self.cache / f"piaa-{index}.pdf").read_bytes()
            self.assertEqual(item["sourceSha256"], sha256(content).hexdigest())
            self.assertEqual(sum(row["inventoryId"] == item["id"] for row in fragment["rows"]),
                             item["rows"])
            if item["division"] == "Coed Varsity":
                self.assertEqual(item["classification"], "Combined")

    def test_fixed_finals_audit_matches_every_original_score_and_name(self):
        audit_path = Path(__file__).resolve().parents[1] / "data/championships-2026.json"
        audit = json.loads(audit_path.read_text())["piaa"]
        self.assertEqual(len(audit), 39)
        self.assertEqual(piaa.validate_finals_against_audit(self.fragment, audit), [])

    def test_printed_name_variants_and_unusual_component_are_preserved(self):
        rows = self.fragment["rows"]
        self.assertTrue(any(row["team"] == "Canon-McMillan High School" for row in rows))
        self.assertTrue(any(row["team"] == "Canon McMillan High School" for row in rows))
        easton = next(row for row in rows if row["team"] == "Easton Area High School"
                      and row["round"] == "Semi-Finals")
        self.assertEqual(easton["components"], {"Cheer": 25, "Building": 24.7, "Overall": 34.2})
        self.assertEqual(easton["raw"], 83.9)
        self.assertTrue(all(row["advanced"] == "" for row in rows))


if __name__ == "__main__":
    unittest.main()
