# CheerScouting JSON contract v2

`scouting.json` is the entire authoritative UI model. `schemaVersion: 2` selects
`scouting.schema.json` (JSON Schema draft 2020-12). The browser validates both
shape and relationships with `scripts/model.js`; the refresh/publish command
also uses Python `jsonschema` and checks every attached championship row against
the fixed audit. Additive research fields are permitted; incompatible changes
require a new version and a corresponding renderer/validator update.

| Field | Meaning |
| --- | --- |
| `asOf`, `retrievedAt` | Offset-bearing timestamps; current collection cutoff and retrieval completion in Eastern time. Historical snapshot initially remains December 5, 2026. |
| `year`, `months`, `resultsRange`, `scope` | Original 2026 `[10,11,12]` scope is preserved and explicitly extended by `resultsRange` from October 1, 2026 to January 31, 2027; both UCA and Regional in title; all Small Varsity variants except Junior Varsity/Non Tumbling. |
| `scheduleEvents[]` | Separately counted official myVarsity event ID/title/date/endDate/venue/city/state/source, evidence lastSeenAt, status, nullable linked resultsEventId, entries and divisions. |
| `scheduleResearch` | Schedule asOf, fixed December 2026–January 2027 date range, public catalog/API/UCA citations, verified session/page counts, explicit coverage boundary. |
| `events[]` | Original catalog ID/title, date/endDate, location, source URLs, included division labels, status and verified row count. |
| `rows[]` | Original row ID, eventId, `schoolId`, division, round, team/detail, published rank and raw/deductions/performance/event score, source and optional replay URL. Null scores are unknown, never zero. |
| `schools[]` | One per distinct Varsity program ID: identity, city/state, identity citation and candidates, historical enrollment, UCA evidence, PIAA evidence, prior championship matches. |
| `schoolResearch` | Retained public/private source years and PIAA season plus recomputed identity/evidence counts. This is not a new research certification date. |
| `championshipResearch` | Fixed January/February 2026 (2025–2026) audit metadata/citations, complete source counts, current supported/possible match counts. |
| `catalogChecks`, `catalogCrossCheckAdded`, `themeSource`, `notes` | Discovery provenance, coverage boundaries and theme citation. |

School IDs are `varsity:<numeric program ID>`, taken from the original row-ID
suffix. School names are not keys. Duplicate John Glenn, Oak Grove, Oxford and
Sycamore programs remain distinct; Freedom is not Freedom Area. A supported
identity has original external evidence; new unknown programs have null location,
identity and enrollment, empty candidates and fully shaped designation records.
An explicitly `user-provided` identity carries `identityEvidence` (basis,
review date, directory year, address, county, source). Its original directory
and enrollment years are separate. Repository `school-overrides.json` persists
the exact ID-specific reviewed evidence; backend validation rejects its loss.

`scheduleEvents` IDs are `myvarsity:<event ID>`, a different namespace from
Varsity TV IDs. The schedule collector deduplicates sessions by ID, checks every
page and total, and verifies consistent dates/location across sessions. Titles
must contain both UCA and Regional; dates are December 2026 or January 2027.
An unplayed/unmatched event has null `entries`, `divisions`, `resultsEventId`.
Statuses are `scheduled` (future relative to the schedule snapshot Eastern date),
`awaiting-results` (date reached but no verified results), `collected`,
`no-matching-divisions` (verified results with none), and `no-longer-listed`
(retained prior source evidence, not a claim of cancellation/nonparticipation).
Results links require unique normalized title/date correspondence. Original
2026 standings are not erased or mixed with hypothetical future scores.

`enrollment` retains total/grade values, completeness, year, source/gradeSources
and caveats, or is null. UCA `estimatedDivision` retains the curated historical
eligible grades 9–12 estimate: DI >=1400, DII <1400. It is not current registration.
`reported[]` records current regional division labels and URLs. `division`,
`basis` (`regional`, `estimate`, `conflict`, `unknown`) and `review` reconcile
these without upgrading an estimate to certification.

PIAA official Competitive Spirit `classification` is 3A for >=311 girls grades
9–11, 2A for 1–310; official status requires supported PA identity, school and
classification citations, and the 2026–2028 season. Squad size does not determine
the sport class. Unresolved/outside-PA records do not acquire guessed classes.

`pastNationals` and nullable `pastPiaa` contain `{status, rows}`. Status is
`name-match` (supported identity), `possible` (uncertain/ambiguous identity), or
`not-found` (empty rows). The retained complete audit is
`championships-2026.json`: 1,668 Nationals and 39 PIAA Finals rows.
The original Nationals parser reused row IDs across CMS pages: championship
identity is the pair `(source URL, original id)`, not the ID alone. Original
divisions, rounds/groups, ranks/ties, raw/base and score labels, scores,
maximum/component scores when supplied, and source URLs remain intact. The audit
contains more results than current schools' matched rows and is not a national
cross-event ranking. Not listed in PIAA Finals does not establish nonparticipation.

Validation rejects missing fields, invalid scores/URLs/timestamps, unsupported
versions, duplicate IDs, dangling references, excluded scope/divisions, stale
reported UCA evidence, count mismatches and changed attached championship scores.
Automatic refresh additionally rejects loss of previously collected event/row IDs,
schedule pagination/count failures and explicit school override loss.
This intentionally flags source deletions/corrections for review rather than
publishing silently truncated standings.
