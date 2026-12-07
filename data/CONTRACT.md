# CheerScouting JSON contract v4

## Independent district results contract v1

`district-results-2026-2027.json` is separate from this v4 regional model and
both 2026 championship files. Its draft-2020-12 schema is
`district-results-2026-2027.schema.json`; `scripts/districts.js` validates
relationships before rendering, and `collect_district_results.py --validate`
checks both the runtime contract and schema before Pages publication.

`season` is exactly `2026-2027`; `checkedAt` is the actual offset-bearing
all-district source-review timestamp, not a regional refresh checkpoint.
`districts` documents exactly districts 1-12, each with explicit `published`,
`upcoming`, `completed-unpublished` or `not-verified` status, nullable date/location,
limitations and labeled official evidence/finding URLs. Statuses are as of
that review; never infer that an event occurred from a past schedule date.

`inventories` describes each complete reviewed official source, its SHA-256,
season/date, exact per-division counts and source notes. `districts` on an
inventory is an array so a verified joint event can reference several districts
without duplicating observations. No such current-season joint event is yet
verified. A published district must reference a complete inventory; unpublished
districts cannot own result rows.

`rows` retains source-scoped IDs/order, team, division, nullable original round,
group, judging panel, division rank, explicit tie marker, separate published class
rank and qualification status. Null means not published/verified, not zero,
elimination or failure to qualify. `scores` maps original column labels to original
numeric strings (retaining printed decimal precision) or null. `scoreLabel`
selects the original final-score column, with numeric `score` required to match.
General qualification rules belong in notes, never inferred row statuses.
Source links retain PDF page anchors. No Varsity IDs, inferred aliases, cross-event
school merges, normalized scores or CV simulation inputs are added.

District 3 includes the entire 27-row, five-division complete sheet. Its separate
AA/AAA rankings are retained rather than recalculated; an unlabeled round stays
null, not invented Finals. Deliberate source import validates all tables before
atomic replacement, preserves other districts and rejects concurrent disk edits.
The regional collector must leave this file untouched. The existing Monday
workflow runs the separate district collector and stages either dataset only
after validation; neither collector changes the other model.

Optional `automation` v1 records bounded official-source monitoring separately
from manual coverage evidence. It contains a policy and exactly 12 district
records with `number`, `status` (`pending`, `captured`, `unchanged`, `needs-review`
or `error`), reason, HTTPS index URLs, candidate/document metadata and an
offset-bearing `recordedAt`. Candidate states distinguish captured/unchanged
results, verified companion/information documents, prior-season content and
review-required sources. Discovered metadata may retain an original HTTP link,
but automatic downloads require an approved HTTPS host. SHA-256 fingerprints
refer to actual downloaded bytes; inaccessible candidates keep a null hash.

`recordedAt` changes only when the represented source state changes, not on
every attempt. A successful capture remains recorded when subsequent checks
find the exact same source. Equivalent runs preserve the JSON bytes. Failed or
unsupported sources return a nonzero collector exit and keep all previous
standings; source-state metadata may still be saved atomically to make failures
visible. Independent successful changes can publish despite the failed collector
outcome. This metadata never advances `checkedAt`, infers event completion,
deletes a published inventory or claims statewide completeness.

An automatically captured complete inventory may have its own `verifiedAt`.
Its event date is checked against that inventory's verification date rather than
the older manual global `checkedAt`; this date persists through later source
failures. Only the reviewed District 3 complete-sheet adapter currently imports
rows. Other new formats, changed published sources, new hosts and ambiguous
seasons require review. The District 4 Drive handbook has a reviewed
information-only fingerprint, not a results inventory.

## Regional model

`scouting.json` is the authoritative current UI model. `schemaVersion: 4` selects
`scouting.schema.json` (JSON Schema draft 2020-12). The browser validates both
shape and relationships with `scripts/model.js`; the refresh/publish command
also uses Python `jsonschema` and checks every attached championship row against
the fixed audit. Additive research fields are permitted; incompatible changes
require a new version and a corresponding renderer/validator update.

| Field | Meaning |
| --- | --- |
| `asOf`, `retrievedAt` | Offset-bearing timestamps; current collection cutoff and retrieval completion in Eastern time. Historical snapshot initially remains December 5, 2026. |
| `year`, `months`, `resultsRange`, `scope` | Original 2026 `[10,11,12]` scope is preserved and explicitly extended by `resultsRange` from October 1, 2026 to January 31, 2027; both UCA and Regional in title; all Small Varsity variants except Junior Varsity/Non Tumbling. |
| `resultsRefresh.checkedThrough` | Dedicated successful incremental results cutoff. Seeded from the verified full results collection at `2026-12-05T22:14:46.129363-05:00`; not inferred from unrelated global retrieval dates. No-op checks keep this older cutoff without re-fetching complete IDs. |
| `resultsRefresh.pendingEvents[]` | Discovered Varsity TV ID/name/start/end dates/location/source, `in-progress` or `awaiting-results`, explicit issues, null entries/divisions. IDs must not also be complete events; retries survive catalog disappearance. |
| `resultsRefresh.schoolAttempts[]` | One per program ID; `retained` (no invented attempt date), `resolved` or `unresolved`, offset-bearing attemptedAt, reason and source URLs. Default collection never retries existing IDs. Explicit unresolved-school retry can change retrievedAt but not checkedThrough. |
| `scheduleEvents[]` | Separately counted official myVarsity event ID/title/date/endDate/venue/city/state/source, evidence lastSeenAt, status, nullable linked resultsEventId, entries and divisions. |
| `scheduleResearch` | Schedule asOf, fixed December 2026–January 2027 date range, public catalog/API/UCA citations, verified session/page counts, explicit coverage boundary. |
| `events[]` | Original catalog ID/title, date/endDate, location, source URLs, included division labels, status and verified row count. |
| `rows[]` | Original row ID, eventId, `schoolId`, division, round, team/detail, published rank and raw/deductions/performance/event score, source and optional replay URL. Null scores are unknown, never zero. |
| `schools[]` | One per distinct Varsity program ID: identity, city/state, identity citation and candidates, historical enrollment, UCA evidence, PIAA evidence, prior championship matches. |
| `planning` | Separate broader Varsity scope/asOf, complete event inventories, extra non-Small rows, planning-only schools, pending inventories and per-ID schoolAttempts. Small rows are reused from the main partition, never duplicated. |
| `schoolResearch` | Retained public/private source years and PIAA season plus recomputed identity/evidence counts. This is not a new research certification date. |
| `championshipResearch` | Fixed January/February 2026 (2025–2026) audit metadata/citations, complete source counts, current supported/possible match counts. |
| `catalogChecks`, `catalogCrossCheckAdded`, `themeSource`, `notes` | Discovery provenance, coverage boundaries and theme citation. |

School IDs are `varsity:<numeric program ID>`, taken from the original row-ID
suffix. School names are not keys. Duplicate John Glenn, Oak Grove, Oxford and
Sycamore programs remain distinct; Freedom is not Freedom Area. A supported
identity has original external evidence. New IDs are researched against the frozen
dated lookup and targeted school sources; unresolved programs have null location,
identity and enrollment, any candidate evidence, and fully shaped designation records.
Duplicate Varsity names never inherit another program's external identity.
An explicitly `user-provided` identity carries `identityEvidence` (basis,
review date, directory year, address, county, source). Its original directory
and enrollment years are separate. Repository `school-overrides.json` persists
the exact ID-specific reviewed evidence; backend validation rejects its loss.

`scheduleEvents` IDs are `myvarsity:<event ID>`, a different namespace from
Varsity TV IDs. The schedule collector deduplicates sessions by ID, checks every
page and total, and verifies consistent dates/location across sessions. Titles
must contain both UCA and Regional; dates are December 2026 or January 2027.
An unplayed/unmatched event has null `entries`, `divisions`, `resultsEventId`.
Statuses are `scheduled` (end day not yet passed relative to the later of schedule
evidence and successful results cutoff, Eastern),
`awaiting-results` (end day passed but no verified results), `collected`,
`no-matching-divisions` (verified results with none), and `no-longer-listed`
(retained prior source evidence, not a claim of cancellation/nonparticipation).
Results links require unique normalized title/date correspondence. Original
2026 standings are not erased or mixed with hypothetical future scores.
Default refresh preserves the inventory, lastSeenAt, and scheduleResearch exactly;
only availability/link fields are reconciled without another schedule request.

Incremental discovery reads metadata only for both results queries. Known complete
IDs are excluded, regardless of later catalog changes. End dates are inclusive,
with same-day cutoff overlap for multi-day events. New/pending rows are appended
without rewriting old standings. An empty selected table or absent division filters
is pending availability, not a zero-entry completed event. A verified division
inventory with no qualifying divisions may be `no-matching-divisions`.
Pending retries and retained schedule matching cover late postings. Entirely
undiscovered older events require explicit missing-ID backfill.

For v4, new/pending events fetch all permitted Varsity sizes once, then partition
Small rows into main results and non-Small rows into planning. Both exclude
Junior High/Junior Varsity, recreational and Non Tumbling. `planning.events`
uses the same event identity/date/source as the main inventory; its entry count
equals main Small entries plus additional observations. Planning-only schools
and attempts use the same ID/evidence contract and must not duplicate main schools.
An ID moving into the Small main view retains its researched record and attempt
without a new external lookup.

`planning.pendingEvents` retries unavailable broader inventories for retained
main event IDs without re-fetching their Small tables. The explicit one-time
`--planning-backfill` populates only missing broader inventories, preserving all
main events/rows, external old-school evidence and the successful results cutoff.
Its own dated coverage/retrieval metadata is separate from the main results check.
Failed collection/enrichment/validation publishes neither partition.

`scripts/outlook.js` derives the three CV fields from main + planning observations
and the fixed full `championships-2026.json` audit, also loaded/validated by the
browser. No second matched-results copy or fabricated rankings are stored. Prior
target-category entrants plus current target possibilities form the field; absent
current evidence never proves departure. Prior deepest rounds are selected per
division without choosing a highest score, and all relevant category conflicts,
rounds, ties and original score labels remain available. Regional category is a
planning projection to Nationals, not registration. Supported current official
PIAA class and PA identity are required for States. Unknown eligibility or possible
historical identities remain Unconfirmed. Enrollment class is not squad size;
routine/coed/intermediate categories remain distinct. Main counts/CSV are unchanged.

The JSON and checkpoint are one atomic unit: local writers lock, validate the
candidate and fixed audit, check the original bytes for external edits, then
validate/fsync/replace. Failure publishes neither partial rows nor research
attempts/checkpoint. A successful no-op writes nothing. The frozen
`school-lookup.json.gz` is backend-only public research evidence, not another UI
model; it retains only identity lookup fields/private grade evidence and PIAA
classification/profile caches, with original source years.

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
Automatic refresh additionally preserves complete events/rows, skips all old
school detail sources, and rejects explicit school override loss. Manual schedule
collection still validates pagination/counts.
This intentionally flags source deletions/corrections for review rather than
publishing silently truncated standings.
# Separate championship archive v1

`championship-results-2026.json` is independent of the regional v4 model and the retained `championships-2026.json` CV audit. Its machine-readable schema is `championship-results-2026.schema.json`; `scripts/championships.js` additionally validates unique IDs, every row's inventory metadata/provenance, finite/null scores and exact inventory row totals before browser rendering. `collect_championship_results.py --validate` runs JSON Schema, browser-semantic validation and exact retained-audit score equivalence before deployment.

Root: `version:1`, `year:2026`, actual source-snapshot `retrievedAt`, three `events`, full `inventories`, `rows`, catalog `categories`, `excluded` divisions and explicit `gaps`. Events retain official name/date/source/notes. Inventories contain exact division/classification/routine, normalized `round` (Preliminaries, Semi-Finals, Finals), separate original `group`, official source URL, positive row count, and SHA-256 of the acquired PDF or CMS HTML.

Each row preserves a source-scoped ID, inventory/event IDs, exact published `program` and `team` strings, original rank (including ties), raw/deductions/score as number or null, original `rawLabel`/`scoreLabel`, verbatim `advanced` annotation, named PIAA `components`, and official URL including PDF page where applicable. Zero is a score, not missing; scores/components are not recalculated. No regional Varsity IDs, inferred enrollment, assumed class or manual planning overrides are introduced into this archive.

Exact published name/squad tracks are limited to one event and division; duplicate round candidates are not merged. Missing or differently named source records remain unknown, not failed advancement. The archive is manually recollected only from complete official source snapshots; weekly regional refresh never changes it or the CV audit.
