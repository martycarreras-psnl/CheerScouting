---
name: refresh-cheer-scouting
description: Refresh and validate CheerScouting regional results JSON, preserve curated school and historical championship evidence, and troubleshoot weekly Actions or Pages failures.
---

# Refresh CheerScouting

Work from this repository's checkout, not another session or its main checkout.

1. Prepare runtimes: Python 3.12+ and Node 22+. Create `.venv`, activate it, and run `pip install -r requirements.txt`.
2. Run `python scripts/refresh.py --validate` before changes.
3. Run `python scripts/refresh.py --check-live` for a non-writing incremental check, or `python scripts/refresh.py` to atomically add only new/pending regional results and new-program research.
4. Run `python -m unittest discover -s tests -p 'test_*.py'`.
5. Preview with `python -m http.server 8080 --bind 127.0.0.1` and open `http://127.0.0.1:8080/`. Do not claim `file://` works.

The page fetches JSON directly: never embed a duplicate dataset or rebuild HTML after replacing JSON. For a supplied replacement JSON, validate it using `node scripts/validate.js path/to/candidate.json`, then use `refresh.atomic_replace` for backend audit validation and atomic replacement. Keep all 2026 championship scores identical to `data/championships-2026.json`.

Results scope is explicitly October 2026–January 2027, retaining all original October–December standings. The separate scheduled inventory covers December 2026–January 2027. Titles must contain both UCA and Regional (not Challenges or Nationals). Current as-of time is Eastern; historical evidence dates stay historical. Never roll championship years, certify current enrollment, merge program IDs by names, or use three-row previews as full standings.

Contract v4 retains `resultsRefresh.checkedThrough`, `pendingEvents`, and per-ID `schoolAttempts`, and adds a separate `planning` partition. Discover catalog metadata, but never re-fetch complete event tables or existing school detail sources by default. New events fetch all permitted Varsity sizes once: main rows stay Small-only; planning rows contain only extra non-Small observations. Select newly elapsed events by Eastern end date with cutoff-day overlap; wait until the inclusive final day has passed. Retry pending TV IDs even if no longer listed, and retained scheduled events as their results appear. Missing filters/empty selected standings remain pending, not nonparticipation.

For an explicitly authorized one-time broader inventory use `python scripts/refresh.py --planning-backfill --check-live`, then `--planning-backfill`. It checks only missing broader inventories for retained events and reuses published Small rows without fetching their tables. Never schedule this backfill or advance the main cutoff from it. Default incremental refresh retries planning-only pending event IDs while preserving complete Small rows. Planning-only schools/attempts migrate to main if subsequently found in Small, without another lookup. Both partitions validate and replace atomically.

Preserve the separate CV outlook and its planning caveats: three distinct Traditional Small DI, non-coed Game Day Small DI, and PA States 3A Small fields. Deepest prior round and original score labels/ties are retained; latest regional performance is side-by-side, not an improvement delta. Regional category is projected under a planning assumption, never verified registration. Unknown/possible identity, absent current observations and conflicting categories remain Unconfirmed. PIAA Finals not-found is not nonparticipation. Results defaults to Small and independently searches Medium/Large/Super from the validated planning partition, including filtered CSV; do not merge those rows into the stored Small partition or alter CV scenario cohorts. Do not refresh the fixed 2026 audit.

Do not re-fetch the future schedule weekly. Preserve its inventory, source snapshot and citations; only reconcile availability/link state. Future entries/divisions are null, not zero. Source-disappeared events retain prior evidence.

Research NEW IDs before committing: frozen `data/school-lookup.json.gz` provides the prior public/private lookup, aliases and PIAA caches. Query only the unique new public school's directory/grades, private locator, or missing PA profile; never download nationwide files in the weekly path. Preserve historical survey years and source citations. Duplicate names remain unresolved, not merged. Missing/suppressed evidence is unknown; HTTP/parser failures must abort. Persist attempted status even for unresolved new IDs; do not retry them automatically.

No-op checks keep JSON/checkpoint byte-for-byte unchanged. Changed successful results and research are one atomic replacement; failed runs keep the old cutoff. The local file lock serializes runs and external changes reject replacement. Never derive the results cutoff from unrelated global retrievedAt.

For deliberate missing historical IDs use `python scripts/refresh.py --backfill --check-live`, then `--backfill`; complete IDs still stay untouched. For an explicit unresolved identity retry use `python scripts/refresh.py --research-school varsity:ID --check-live`, then the same command without `--check-live`. This single-school operation does not fetch results/schedule or advance the results watermark. Reviewed corrections to complete tables require a validated replacement, not an automatic re-fetch.

Preserve `data/school-overrides.json`: Springfield Varsity 110035 is user-provided NCES 422260001950, Springfield (Delco), PA, not Springfield Township. Historical grades 9–12 enrollment 1,434 supports UCA DI estimate; PIAA profile 11030 explicitly confirms 3A using 578 classification girls. Do not use the NCES all-grade female count, assign all same-name IDs, or upgrade ambiguous Nationals name-only matches to verified program matches.

Automatic refresh runs Monday **08:00 UTC** (`0 8 * * 1`). Actions → **Refresh regional results** → **Run workflow** is the manual option. This same action now runs regional and district collectors independently; do not create a second automation. Valid changes to either `data/scouting.json` or `data/district-results-2026-2027.json` commit only those JSON files and call validated Pages explicitly because `GITHUB_TOKEN` pushes do not start another push workflow. An independent collector failure remains a failed Actions outcome, but does not block publication of valid changes from the other collector. No-op runs skip commits and deployment.

## Independent district refresh

Use `python scripts/refresh_districts.py --check-live` for non-writing discovery/validation, or `python scripts/refresh_districts.py` for deliberate atomic updates. Never run the writing command or manually trigger Actions when the user requested implementation only. The collector checks bounded official indexes for all 12 districts, follows one level of same-site sport pages and approved linked hosts, and preserves every existing result/source inventory. It must not change regional JSON, CV scenarios or either championship archive.

Only the reviewed District 3 complete-sheet adapter can currently import standings. Check all 27 rows/five divisions, original component text and separate class ranks; the companion order of finish must agree. Changed published bytes require reviewed correction, never automatic replacement. Other districts' new result formats/seasons, inaccessible sources, possible inline standings, new hosts and unrecognized/image-only PDFs require review and a nonzero exit, not guessed scores or a successful capture claim.

Districts 1/2/6/9/11/12 use official sport/news pages; 3 uses Sidearm sport-navigation JSON; 4 uses the current championship-calendar Spirit row and official Drive document; 5 uses the exact Competitive Cheer index block; 7 uses WPIAL structured championship HTML; 10 uses the official tournament asset map. District 8 has only the generic Pittsburgh Public Schools athletics homepage, not a verified dedicated Spirit results index. These are bounded discovery paths, not exhaustive statewide coverage. The Drive file is a fingerprint-reviewed 2026-27 District 4 handbook, not results; changed contents require inspection. Do not follow District 5's old mislabeled golf link as cheer results.

Optional `automation` metadata exposes pending/captured/unchanged/review/error source states and candidate hashes/links in district coverage. Its `recordedAt` is the state-change timestamp, not last execution or completeness. Equivalent attempts retain bytes/timestamps; the first metadata addition can publish even without new scores. Preserve the manual all-district `checkedAt`, existing dated upcoming/unverified evidence and all original scores. New supported source inventories use individual `verifiedAt`; elapsed schedule dates alone do not prove completion. A failed district/source cannot publish partial additions for that district. Atomic validation/external-edit guards and the independent writer lock must remain enabled.

Run `python -m unittest discover -s tests -p 'test_district*.py'` plus `npx playwright test tests/district-results.spec.js` for focused changes. Reviewed deliberate PDF import remains `python scripts/collect_district_results.py --district3-pdf PATH --check` before the writing form. Add/test a complete source-specific adapter and inventory for a newly posted unsupported district format; never relax checks to silence the Monday failure. README lists every discovery surface and limitation.

## Troubleshooting

The separate **Results → 2026 championships** archive uses `data/championship-results-2026.json` v1, not the fixed CV audit. Validate it with `python scripts/collect_championship_results.py --validate`. Weekly refresh must leave it untouched. Deliberate recollection requires a complete official source cache, parsed/validated using `--source-cache PATH --check` before atomic replacement; README documents the 17-PDF and four-CMS inventory. Never rebuild it from sampled Finals or infer identities/advancement from missing rounds. PIAA combined Coed remains Combined; Nationals Performance excludes Game Day and requested Intermediate/Non-Tumbling/Non-Building divisions.

- HTTP, API shape, parser, pagination, or validation failures: the command must fail. Keep the prior JSON; inspect the failing URL/layout and fix the collector, never bypass validation.
- Lost event/row IDs: review the complete source standings. The safety gate also flags legitimate source corrections; make a deliberate reviewed dataset update, not a relaxed automatic deletion rule.
- New programs without unique dated lookup evidence remain fully shaped unknown identities with an explicit attempted reason. Review/refresh the lookup or retry the specific unresolved ID manually; preserve the original Varsity ID. A blocked NCES/PIAA request is a failure, not evidence of absence.
- Page reports a load error: inspect `data/scouting.json`, schema, network response, and console. Missing/invalid data must never fall back to embedded stale data.
- Pages deployment failure: enable Settings → Pages → Source → GitHub Actions. Check Actions write permissions, branch protections, and `github-pages` environment approval requirements.
- Protected `main`: direct refresh commits may be rejected. Report the permissions blocker; do not bypass protection or open an unsolicited PR.
- Changing the range requires an explicit model/schema/UI review; automatic refresh remains on October 2026–January 2027 even after the season ends.

See `README.md` for publishing and `data/CONTRACT.md` for the versioned model.
