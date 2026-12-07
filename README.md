# CheerScouting

Cumberland Valley red/black/white explorer of official 2026 UCA regional Small
Varsity standings, curated school evidence and previous 2026 championships.
Original snapshot: **29 events, 472 entries, 335 distinct Varsity programs**.
Published refresh: **31 results events, 507 entries, 362 programs**. The separate
official December 2026–January 2027 schedule is retained in JSON contract v4.

`index.html` loads `data/scouting.json` by relative URL and validates it against
`data/scouting.schema.json` before rendering, alongside the validated fixed
`data/championships-2026.json` audit used by the outlook. Replace valid JSON and reload:
no HTML rebuild or duplicate embedded dataset. Loading/missing/malformed data
has an explicit status/error; no stale fallback. Source links remain authoritative.

## Local preview and refresh

Requires Python 3.12+ and Node 22+ on macOS/Linux (the local writer lock uses
`flock`; GitHub Actions uses Ubuntu):

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/refresh.py --validate
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`. Fetching local JSON through `file://` is not
supported; use HTTP. Stop the server with Ctrl-C.

### 2026/2027 PIAA district results

Results has three source tabs, in order: **2025/2026 Championships**,
**2026/2027 Regionals**, and **2026/2027 Districts**. Championships retains the
2026 historical archive. Tabs support Left/Right (wrapping), Home/End and
Enter/Space activation, with one selected tab in the keyboard tab order.
Existing `#results` and `#championships` links are unchanged; Districts uses
`#districts`, with optional `district`, `division`, `round` and `q` parameters.
For example, `#districts?district=3&division=AAA+Small&q=Cumberland`.

The independent `data/district-results-2026-2027.json` snapshot includes all
**27 District 3 observations across five divisions** from the official
[complete results PDF](https://piaad3.org/documents/2026/12/5/2026-27_D3_Complete_Results.pdf).
Division places, separate published class ranks, original component-score text,
deductions and Final Total are preserved. No round name or individual qualifier
is asserted when the source does not publish one. General qualification rules
and the presence of colored ranking cells without a legend are retained as
source notes, not converted to team advancement statuses.

All 12 districts have dated source-review evidence and direct official links.
At the December 7 check, Districts **1, 2, 4, 6, 7, 10 and 11** have upcoming
official dates. Districts **5, 8, 9 and 12** have no verified current-season
result/date; this does not establish nonparticipation. No current-season joint
event was verified. Prior-season joint District 5-6 information, old district
results, UCA regionals and ticket-reseller dates are not imported as current facts.
These are reviewed coverage findings, **not statewide completeness** or a live
event-status feed. The UI distinguishes published, upcoming-at-check,
verified-completed-but-unpublished, and not-verified states.

Districts loads and validates its own JSON only when opened, with explicit
loading/failure/retry states. Filter by district, division, round and team name;
compare teams in clearly separated division/round/group tables, with original
Score 1/2/3 (where published), totals, deductions, placements, class ranks and
qualification provenance visible side-by-side. Columns come from each source's
actual score fields; unlike sources/scoring columns are not combined. Missing
values remain **Not published**, and zeros/printed precision/ties are retained.
Each page keeps up to five complete tables, without splitting teams from one
comparison table across pages. On mobile, focus or swipe the labeled horizontal table
area to reach all columns; team names remain visible while scrolling. Scoring
notes preserve the source's definitions (District 3: Score 1 Music Building,
Score 2 Music Overall, Score 3 Cheer). Names
are source observations, not school-ID matches, and are never merged across
districts/divisions. Coverage includes checked links, source caveats and table
counts. Regional collection and its watermark, CV scenarios, school
overrides and the fixed 2026 championships remain isolated.

The existing **Refresh regional results** action now checks districts as well,
on the same **Monday 08:00 UTC** schedule (`0 8 * * 1`) and its existing
**Run workflow** option. There is no separate automation or schedule.
Regional and district collectors run independently. Valid changes to either
JSON trigger one validated commit and Pages deployment, even when the other
collector requires attention. Source/network/parser failures or unsupported
results produce a failed Actions outcome and per-district diagnostics; they
cannot remove or replace retained standings. Metadata reporting those failures
can be published alongside valid independent changes.

```sh
python scripts/refresh_districts.py --check-live  # discover/validate without writing
python scripts/refresh_districts.py               # validated atomic district update
```

**Automatic discovery is not universal automatic import.** Only the reviewed
District 3 complete-sheet format can currently import standings; its separate
order-of-finish sheet is cross-checked. Existing published sheets are fetched
to compare fingerprints, never automatically replaced on correction. Newly
discovered result formats, unknown seasons, changed published PDFs, inaccessible
pages and possible inline standings require a reviewed adapter/source correction,
not a guessed parse or a successful completeness claim. A new unsupported
publication therefore alerts the Monday action rather than immediately appearing
as imported scores.

The bounded official-source inventory covers all 12 districts:

| District | Automatically monitored discovery surface |
| --- | --- |
| 1 | Competitive Spirit general/championship information pages |
| 2 | Cheer championship page and Competitive Spirit category |
| 3 | Official Competitive Spirit sports navigation, complete results and companion order of finish |
| 4 | 2026-27 championship calendar's Spirit row and its linked official Drive document |
| 5 | Sports index's Competitive Cheer information block |
| 6 | Cheer page and its embedded official sport-chair information |
| 7 | WPIAL championship page's structured schedule/results content |
| 8 | Pittsburgh Public Schools official athletics homepage; no dedicated current Spirit result index is verified |
| 9 | Official Competitive Spirit news category, with article dates |
| 10 | Official tournaments page's hosted structured Spirit assets |
| 11 | Official Competitive Spirit page |
| 12 | Official Competitive Cheer page |

Discovery also follows one level of same-site sport pages, with explicit link,
download-size and host limits. It is not a general web search or an exhaustive
archive crawl. The District 4 Drive PDF was inspected: it is the **2026-27
championship handbook**, not results. Its reviewed SHA-256 is checked; changed
contents require review. The old, mislabeled District 5 golf link is not a Spirit
results source. District 8's generic page and unlinked/external result hosts remain
coverage limitations. A new host, viewer, image-only PDF or changed site layout
must be reviewed rather than silently skipped.

Optional `automation` metadata records each district's state and candidate/source
links in the coverage directory. `recordedAt` is the time that **state changed**,
not the last Monday execution or an all-district completeness checkpoint.
Equivalent checks preserve bytes/timestamps; the first metadata addition is a
valid dataset change. The manual source snapshot `checkedAt`, dated upcoming/
unverified findings, existing rows and source inventories remain intact.
New supported inventories get their own `verifiedAt`; an elapsed scheduled date
alone never becomes proof of completion or unpublished results.

For a deliberate reviewed District 3 re-import,
download the actual PDF using the official page's Download/View Full Screen link
(the `.pdf` page itself may return an HTML viewer), then:

```sh
python scripts/collect_district_results.py --validate
python scripts/collect_district_results.py --district3-pdf /path/to/complete.pdf --check
# Only for an intentionally reviewed source update:
python scripts/collect_district_results.py --district3-pdf /path/to/complete.pdf
```

`--check` proves every imported row and source hash matches without writing.
Import fails on a wrong season, changed page/division inventory or partial parse;
it validates a temporary candidate before atomic replacement and rejects
concurrent disk edits. Adding another district requires reviewing its entire
official source and inventory, preserving original labels/ranks/precision/ties,
and updating only the independent dataset and its dated coverage findings.
Add/test its discovery and complete-results adapter before promising automatic
capture. Do not relax inventory checks to make an unfamiliar source pass.
Do not advance the all-district `checkedAt` for a single-district recheck.
The versioned [district contract](data/district-results-2026-2027.schema.json)
and runtime validator reject partial/inconsistent inventories; Pages validates
and stages the independent district files with the existing site.

```sh
python scripts/refresh.py --check-live  # non-writing incremental source check
python scripts/refresh.py               # new/pending events and new programs only
python -m unittest discover -s tests -p 'test_*.py'
```

The default refresh is **incremental**. Both paginated catalog queries discover
metadata, but complete event IDs and all their original rows are skipped and
preserved exactly. `resultsRefresh.checkedThrough` is the successful results
cutoff, seeded from the verified December 5, 2026 collection—not an unrelated
research or schedule timestamp. Newly elapsed events whose Eastern end date
overlaps that cutoff are fetched. End dates are inclusive: a competition is
eligible after its final Eastern calendar day, including multi-day events that
started before the cutoff. Each new event is collected once for all permitted
Varsity sizes, then partitioned into the unchanged Small-only main results and
separate other-size planning observations.

Discovered events still in progress or awaiting published standings persist in
`pendingEvents` and retry even if they disappear from the catalog. Retained
scheduled events also retry unique title/date matching when results appear.
Missing division filters or empty selected standings mean **awaiting results**,
not nonparticipation. Complete-results links are followed, never three-row
previews. HTTP/parser/pagination/enrichment/validation failures leave both the
good JSON and its checkpoint untouched. A no-op leaves JSON byte-for-byte
unchanged, including the older cutoff; complete IDs still prevent re-fetching.
Local writers serialize using `data/.refresh.lock`, and an external edit aborts
replacement rather than being overwritten.

School reconciliation uses only Varsity program IDs. Existing school identity,
enrollment, PIAA evidence, candidates, citations and championship records remain
unchanged; only regional UCA reports/review may change with added rows.
**Only new IDs are researched.** `data/school-lookup.json.gz` is a frozen, compact
lookup from the already-researched NCES public 2024–2025, PSS private 2023–2024,
and PIAA 2026–2028 caches, including reviewed aliases. It avoids repeated nationwide
downloads and is not deployed to Pages. Unique public-school candidates receive
one targeted 2024 directory request and four grade 9–12 requests through the
Urban Institute's NCES API. Unique private candidates reuse retained per-grade
PSS counts and check only their NCES locator. PA candidates reuse cached official
Competitive Spirit/profile evidence; only missing needed profiles are fetched.

Duplicate names/IDs remain distinct and unresolved; no city/class is guessed.
Absent records or suppressed grades are explicitly unknown/partial; network and
malformed-response failures abort publication. `schoolAttempts` records retained
or resolved/unresolved attempts, actual retrieval dates and citations; unresolved
new IDs are not researched repeatedly. The dated lookup can miss newer schools,
and the PIAA server may deny a targeted profile request; that denial is a failure,
not evidence of absence. Historical UCA estimates are not registration confirmations.
Championships use the fixed January/February 2026 audit without source re-fetch;
new name-only Nationals matches remain possible. See [the JSON contract](data/CONTRACT.md).

Deliberate manual operations (never scheduled):

```sh
python scripts/refresh.py --backfill --check-live  # missing older IDs, not complete tables
python scripts/refresh.py --backfill
python scripts/refresh.py --research-school varsity:12345 --check-live
python scripts/refresh.py --research-school varsity:12345
python scripts/refresh.py --planning-backfill --check-live
python scripts/refresh.py --planning-backfill
```

Research retry accepts only one existing unresolved, non-overridden ID and does
not fetch results/schedule or advance the results cutoff. For corrections to
complete historical tables or updated reviewed identities, prepare a reviewed
replacement JSON/override and use the validation instructions below. Events
entirely absent from both catalogs and retained schedule cannot be discovered;
late first-listed events older than the cutoff need explicit `--backfill`.

### Parent / coach explorer

The approved **CV-first, mobile-first** workspace has four destinations: **CV,
Results, Competitions, More**. CV opens with its actual current regional planning
categories and **CV's projected placements**: Traditional, Game Day and PA States
under both **Regional score; Finals if unavailable** and **Highest of Regional
or Finals**. Each placement opens its exact scenario, retaining full-field ranks,
shared ties, chosen score provenance and review/no-score/excluded states.
The overview identifies the ranked field and unresolved cases; these are
hypothetical score orderings, not predicted finishes. PIAA Finals Total and UCA
regional performance use different rubrics, with no conversion.
The supplied CV cheerleading artwork appears as the app logo and a separately
cropped browser icon in `assets/`; Pages stages both PNGs. The header reads
“A closer look at how CV stacks up”. The explorer remains independent.
Overview scores, dates, counts, availability and placements derive from the loaded
validated model; the review prototype's frozen snapshot is never embedded.

Results defaults to the complete **Small** dataset for CV. The prominent **Squad
size** control adds **Medium, Large, Super**, or **All four Varsity sizes** to
search, lists/tables, sorting, pagination and filtered CSV. The extra sizes come
from the existing validated `planning.rows` inventory, not a new collection or
schema change. Traditional and Game Day coverage follows the existing collector,
including coed/level variants where labeled; Junior Varsity, recreation and
Non Tumbling remain excluded. Unspecified-size planning observations are not
added to these four-size Results. Reset and “See CV's regional results” restore
Small; changing Results filters never changes CV outlook/scenario cohorts,
scores or assumptions. **Filters** opens competition,
month, routine and division multiselect; **School evidence & more filters**
contains round/state/UCA/PIAA/zero-deduction controls. Active counts and reset stay
available. Sorting/direction, quick sorts, mobile list/table, desktop synchronized
sticky headers, 10/25/100/all paging and full filtered CSV use one shared result
set. CSV retains the original score and school/source columns and spreadsheet
formula protection. A missing value is not zero.

Competitions separates completed inventories, the retained official schedule,
and pending availability. No qualifying divisions and source/availability issues
are explicit, not silently treated as nonparticipation. More retains full
coverage, collection dates, enrollment/championship rules, evidence and exports.
Named contextual information dialogs reduce explanatory blocks; material
uncertainty, manual override labels and the hypothetical/non-comparable
simulation warning stay visible beside the affected results.

The hosted page still requires the relative JSON/schema/audit and checked-in
model/override scripts. Missing, malformed, invalid or offline data fails visibly;
there is no standalone fallback. Weekly refresh, watermarks, schema and original
data are unchanged by this presentation update.

Navigation uses native keyboard-accessible tabs and the browser history.
Shareable destinations include `#cv`, `#results`, `#competitions`, `#more`,
`#outlook-traditional`, `#outlook-gameday`, `#outlook-states`, and `#simulation`.
`#simulation-review`, `#simulation-ranked`, `#simulation-unranked`,
`#simulation-excluded`, legacy `#outlook-group-0` through `#outlook-group-3`,
`#view-results`, `#view-coverage`, `#view-method`, `#view-outlook` and
`#schedule-title` open their actual visible equivalents. New field group links
include the selected field, e.g. `#outlook-gameday-group-3`; simulation links
can include `?method=highest`. Named data-note anchors open containing details.
Back/forward restores destinations without resetting result filters; dialogs
restore their originating control on Close, Escape or backdrop dismissal.

### CV competition outlook

CV's **Explore field** actions open a guided **CV competition** selector for
Traditional, Game Day and PA States. **Try a championship scenario** is a separate
experience with the same three competition scopes, not a competing second
selected navigation row.
Both preserve school search, evidence access and field/group context.

`scripts/outlook-overrides.js` is a checked-in, deployed planning-override source,
separate from refreshed/replaced regional JSON. The user-reported **Owasso High
School → Small Varsity Coed** override (December 6, 2026) binds only the exact
2026 Traditional Small D1 Finals row ID/source/name/division. It excludes that
entrant from the non-coed Traditional field, is visibly marked **Manual override ·
user-reported**, and does not invent a current Varsity ID, location, enrollment
class, regional result or registration confirmation. Its prior Finals score stays
historical reference; Game Day and other Owasso identities are unaffected.
Contradictory possible regional observations put it in review rather than silently
discarding the override. Weekly refresh and JSON replacement leave this source
intact.

The December 6 user-review batches also bind **13 exact historical/program
matches** to their stated Varsity IDs, scoped by audit row ID/source/name/division
and routine. These are marked **Manual override · user-confirmed**, not changed
directory identities or official registration:

- Traditional departures: Houston #54051 (Large), Tate #107154 (Medium), Mount
  Juliet #79368 (Large), Eaglecrest #30101 (Medium), Hamilton SE #49755 (Large).
- Oak Ridge #76812: incoming Small, with **user-provided DI** planning eligibility.
  Its regional source remains Small Varsity, performance 79.80; its actual prior
  Medium DI Finals remains Event score 92.80. The two methods select these
  respective candidates without changing either source.
- Traditional identity matches: Arapahoe #11802 (regional Small DI), Canyon
  #22496, Cardinal Gibbons #22785 and Carmel #19362. Their initially unknown
  current class now has a separately labeled **user-reported DI** decision from
  the later review; source-backed enrollment data remains unchanged.
- Game Day: Clarksville #20749 (returning Small DI), Eastern #38278 (Large to
  Small DI). These confirmations do not confirm their Traditional identities.
- PA States: Thomas Jefferson #119054, with **user-provided PIAA 3A**. Its regional
  UCA DII evidence remains distinct; no official PIAA citation is invented.

Confirming identity alone does not certify eligibility. Several second-batch
Nationals records ended in Prelims or
Semi-Finals, not Finals: those scores never become Finals fallbacks. Other
same-name programs cannot acquire these bindings. Conflicting future observations
retain the override and require review instead of silently restoring, excluding
or ranking the team. Overrides remain outside refreshed JSON, so reordering,
program-name updates and valid weekly/replacement datasets preserve the binding.

The complete review is preserved in the same deployed override source:
**172 numbered decisions**, the separate classification decisions and two
user-directed policies. The original bindings were reconciled, not duplicated.
Precise audit row IDs **and source URLs** distinguish repeated CMS IDs and
same-name Franklin, Chiles, Central, Lafayette, Bowie and Chaparral records.
Only the selected historical entity/category/round history binds to a program;
unselected categories do not become confirmed just because the names match.

**User-confirmed** means the historical/program match was confirmed;
**user-reported** identifies an explicit category/class statement;
**user-assumed** identifies a planning assumption, not verification. Source-backed
school fields, raw observations, citations and historical rounds remain untouched.
The classification decisions include reported DI for the specified schools,
assumed PIAA 2A for Forest Hills #31799, Hampton #45195 and Hickory #57120, and
reported PIAA 2A for Richland #98870. UCA and PIAA evidence are never interchangeable.

For a known, unambiguous matched 2026 Nationals identity and DI/DII class, an
unknown current class may use that historical class as **user-assumed** planning
eligibility. Stronger current regional/official evidence and explicit school-level
decisions take precedence. Conflicting historical classes, ambiguous identity,
multiple current categories and conflicting regional class labels stay unresolved.
The explicitly reviewed no-match cohort retains its user-assumed DII class;
missing history is not proof of nonparticipation.

Without a qualifying current regional observation, an unambiguous historical
category is shown as **user-assumed**, alongside unconfirmed participation and
registration. This policy cannot confirm a name-only program match or override
an explicit category such as Owasso's Coed move. Actual Finals can remain a score
candidate; historical Prelims/Semi-Finals never supply a Finals fallback.
Historical non-Finals entrants with no usable score appear unranked, not at zero.
Confirmed returning schools can use eligible regional performance without being
misidentified as new arrivals.

The user explicitly confirmed **Oak Grove #76648 and #76649 are the same school**.
Outlook/scenario uses one school reference with both IDs visibly retained; the
main regional results and source records remain separate. Traditional uses only
Traditional observations, not Game Day performance. The combined Game Day
observations contain both Medium and Small categories and remain in review;
the same-school link does not pick one category or certify attendance.

**How would CV line up?** now offers a **Scenario competition** selector for
Nationals Traditional Small DI, non-coed Nationals Game Day Small DI, and
PIAA State Championships 3A Small. All three reuse the same scoring methods,
identity/eligibility safeguards, ranked/review/unranked/excluded groups,
source disclosures, ties and planning labels. Traditional behavior is unchanged.

Game Day starts with all **13 actual 2026 Small DI non-coed Game Day Finals
entrants** and uses only Game Day regional observations and Nationals Game Day
Finals. CV has regional performance **86.50**; its previous Super Game Day round
was Semi-Finals, so it has **no Finals candidate**. Traditional scores and Coed
Game Day results cannot silently substitute for the selected routine.

PIAA starts with all **13 actual 2026 3A Small Finals entrants**, uses corresponding
PIAA Finals (original **Total** score label), and projects only qualifying regional
Traditional Small observations with official or separately labeled user-provided
PIAA class evidence. UCA DI/DII is not used as PIAA 3A/2A. CV's candidates are UCA
regional performance **89.35** and actual PIAA Finals **Total 90.00**.

**These are uncalibrated numeric scenarios, not predictions.** In particular,
UCA regional performance and PIAA Finals Total use different rubrics. Neither
method normalizes, converts or predicts a PIAA Total. This limitation stays
visible under both methods. Current identity/category, attendance, qualification,
bid and registration uncertainty remain labeled; missing current evidence alone
does not erase a historical finalist's actual Finals fallback.

Shareable scenario links retain the competition and method:
`#simulation?field=gameday`, `#simulation?field=states&method=highest` and group
links such as `#simulation-review?field=states&method=highest`. Existing
`#simulation`, `#simulation-review`, and `#scenario-*` links without a field
continue to open Traditional. Changing the scenario preserves school search and
scoring method; it does not mutate source observations or overrides.

The **Traditional placement simulation** view starts with every published 2026
Small Varsity D1 Traditional Finals entrant, adds supported moves from other prior
Nationals divisions and confirmed returning non-Finalists, and excludes supported
current departures or explicitly labeled outside-DI assumptions. Missing current
observations are not departures: those finalists retain their actual Finals score
with current participation/category explicitly unconfirmed. Missing or uncertain
current identity/DI evidence alone does not block that baseline fallback; uncertain
regional scores are not assigned to it. Baseline cases with possible departures
or conflicting current categories remain in review, with their Finals reference
and possible impact visible. Unconfirmed incoming schools remain in review rather
than being asserted as entrants.

The simulation's **Scoring method** selector offers exactly:
**Regional score; Finals if unavailable** (default), and **Highest of Regional or
Finals**. Both use the highest safely attributable relevant regional performance
and the actual 2026 Nationals Finals candidate. The default prefers regional even
when Finals is higher; the second selects the higher numeric candidate, or the
available candidate if one is missing. Zero is available, not missing. Equal
candidates select the regional source deterministically and are labeled as a
candidate tie. Switching methods recomputes ranks and source labels without
changing the field, school search, overrides, or data. Both methods remain
hypothetical cross-rubric comparisons, not calibrated predictions.

The regional candidate is the **highest relevant regional performance score**, not
the latest or highest raw score. If unavailable it uses the actual published
2026 Nationals **Finals** score and original score label; incoming schools may use
their previous division's Finals score. No Finals record means no fabricated
fallback. Missing scores are shown unranked; zero is valid. Equal unrounded values
share competition ranks (1, 1, 3), with no numeric tie-breaker. Incoming entrants
have both CV-red highlighting and a “Moved into Small DI” badge. Expanded entries
show the selected source and complete category/round/evidence history.

This is a hypothetical ordering across different rubrics/rounds, **not an official
ranking, calibrated prediction, comparable score scale or registration claim**.
Historical DI evidence supports the planning assumption, not certification.
Search retains full-field ranks. The mode derives entirely from existing JSON
and the fixed audit; it does not change the schema, weekly refresh, main results,
Game Day or States scope.

The guided **CV** outlook has Nationals Traditional Small DI,
Nationals Game Day Small DI (non-coed), and PA States 3A Small fields. Each leads
with Moving into Small, Staying in Small, Moving out of Small, and Unconfirmed.
CV stays visible as a reference; school search and expandable comparisons retain
every corresponding prior round and current observation, source links and school
evidence/championship dialogs. Results defaults to Small and can include Medium,
Large and Super via its independent squad-size filter; the stored Small partition
and CV cohort inputs remain unchanged.

The explicit planning assumption projects this season's regional category to
Nationals; it is **not verified registration or qualification**. States combines
supported PA identity, official current PIAA class and observed squad size. Coed,
Game Day, Traditional and Intermediate are distinct. Deepest prior round, not the
highest score, is compared with the latest regional performance score. Original
championship labels/ties remain intact; there are no cross-rubric score deltas.
CV's Game Day reference is Super DI Semi-Finals 22, Performance score 83.00 last
season, versus current Small Game Day performance 86.50.

`planning` stores only the extra non-Small observations, broader event inventory
and planning-only school records/attempts; it reuses Small rows from the main model.
The one-time `--planning-backfill` checks only missing broader inventories for
already collected events and **does not advance the main results checkpoint**.
It reuses published Small rows rather than fetching those tables again. It is
never scheduled. The default incremental command subsequently collects both
partitions in one pass for new/pending events, plus retries previously pending
broader inventories without re-fetching complete Small results. Only newly found
program IDs trigger school research; explicit single-school retry also supports
planning-only unresolved IDs. Source failure leaves the whole good model intact.
NCES requests are paced; HTTP 429 gets at most two bounded retries before failure.
For a rate-limited grade endpoint, the checked official NCES school locator is
an alternate source: exact ID/name/location, 2024–2025 enrollment year and the
individual grade table are required. Its actual citation is retained; absent or
suppressed grade values remain unknown, and a changed year/layout fails.

Coverage is shown per retained regional event, including pending broader
inventories. Prior target-category entrants without a current observation remain
Unconfirmed: absence from a Small-only table or regional inventory is not a
departure. Unknown DI, possible historical identity and conflicting categories
also remain Unconfirmed. PIAA's five Finals PDFs are not a participant list.

The initial broader backfill checked all **31** retained regional inventories:
**741** additional non-Small observations and **384** planning-only program IDs
(216 supported identities, 168 unresolved attempts). It reused approved dated
2024 public-directory records and checked official NCES grade pages for new
public identities, plus targeted private/PIAA evidence; existing programs were
not re-researched. No Owasso observation was found in these qualifying regionals,
so its prior Traditional Small DI Finals win remains **Unconfirmed**, not outgoing.
Oak Ridge `varsity:76812` has current Small performance 79.80 versus a possible
prior Medium DI Finals Event score 92.80; its unresolved identity and DI evidence
keep it **Unconfirmed**, not a confirmed incoming DI competitor.

### Scheduled regionals and Springfield

The schedule collector uses the official public myVarsity competition catalog
(linked from UCA's regional page), reads **every page across all brands**, and
checks the returned session total before publishing. The fixed schedule range is
December 1, 2026–January 31, 2027. Only names containing both **UCA** and
**Regional** qualify. The initial full 136-session/two-page query found Empire
(December 6), Keystone (December 6), Orlando (December 12), Salt Lake City
(December 12) and Louisiana (December 20). **No January 2027 regionals matched**;
January Challenges and Nationals are deliberately excluded. This is exhaustive
within the published public catalog, not a guarantee about unpublished events.

Scheduled inventory is separate from standings counts, filters and CSV. Future
events have null team/division/entry availability, not zero inferred entrants.
After the end date passes, refresh changes them to awaiting published results or
links a unique matching results event by normalized title/date. **Weekly refresh
does not re-query the schedule catalog** or change its verified source date;
the inventory and any existing "no longer listed — verify" evidence are retained.
The results scope retains October–December 2026 and additionally permits
January 2027 UCA Regionals as results become available; 2026 championships do not
move to another year.

`data/school-overrides.json` persists the user-provided NCES identity for Varsity
**110035**, Springfield High School (Springfield, Delaware County, PA), distinct
from Springfield Township. NCES 422260001950 lists 1,434 students in grades 9–12
in **2024–2025** (396/344/326/368), supporting a historical UCA **DI estimate**,
not current registration. PIAA profile 11030 explicitly lists Competitive Spirit
AAA (**3A**) and **578** classification girls for 2026–2028. The NCES all-grade
female count is not used for PIAA. The PIAA Finals name match is PA-supported;
older Nationals name-only matches remain possible because those pages lack
program IDs/cities. Refresh reapplies and validates the override instead of
rerunning nationwide identity guesses.

For a hand-edited/supplied JSON candidate:

```sh
node scripts/validate.js path/to/candidate.json
python -c "import sys; sys.path.insert(0,'scripts'); from refresh import read, atomic_replace, DATA; atomic_replace(DATA, read('path/to/candidate.json'))"
```

The second command checks the fixed championship audit and writes atomically.
Commit the replacement; the Pages workflow validates it again before deployment.

## Weekly refresh and GitHub Pages

`.github/workflows/refresh.yml` runs **Monday 08:00 UTC** (`0 8 * * 1`), after
weekend results. This is 03:00 Eastern standard / 04:00 Eastern daylight time.
GitHub scheduled jobs may be delayed. Edit the cron to change cadence.
Use Actions → **Refresh regional results** → **Run workflow** for manual refresh.
The results scope deliberately remains October 2026–January 2027 after New Year;
the separate schedule range remains December 2026–January 2027.

Changed successful refreshes commit only validated JSON to `main` and explicitly call
the Pages workflow (GitHub token pushes do not trigger another push workflow).
No-op runs skip both commits and deployment. An error does not commit or deploy a candidate. The prior good page remains
published. Concurrent remote changes reject the push instead of overwriting them.

Publishing setup:

1. Integrate this implementation into `main`; schedules only run from the default branch.
2. In Settings → Pages, choose **GitHub Actions** as Source.
3. Allow the workflow's `contents: write`, `pages: write`, and `id-token: write`
   permissions. Protected `main` or environment approval rules may require user
   configuration; the workflow does not bypass protections.
4. Run **Publish validated explorer** for the initial retained snapshot without
   a source refresh, or let a push to `main` publish it. Check the successful
   deployment's actual page URL; files alone do not prove a live site.

Deployment stages only HTML, model/projection scripts, schema, authoritative JSON
and the fixed championship audit.
No nationwide directories, private caches, Python collectors or test fixtures
are included in the Pages artifact.

## Browser checks

On screens up to 760px, results default to a compact **List**. Use **Sort by**
and the separate direction button, or **Highest score / Lowest deductions /
School A-Z** shortcuts. Every desktop sort key is reachable here. Tap an entry
to expand its other published scores, source links, school-size evidence and
2026 championship links. **Table** retains horizontal scrolling/sticky headers;
switching views or resizing preserves sorting, filters and pagination. Desktop
keeps the original results table. Scores remain event/division/round-specific,
not a unified cross-event ranking.

```sh
npm ci
npx playwright install chromium
npm test
```

The browser suite starts/stops its own local HTTP server, verifies JSON-only
replacement and load errors, desktop filters/CSV/sidebar, exact popup focus,
Escape/backdrop dismissal, and mobile single-scroll/sticky-header behavior.
Repository-local Copilot instructions: [.github/skills/refresh-cheer-scouting](.github/skills/refresh-cheer-scouting/SKILL.md).
# Complete 2026 championship results

The CV homepage's **Regional results freshness** banner displays the published regional checkpoint (`resultsRefresh.checkedThrough`) in Eastern time, not the last Actions run or school/championship research date. No-change checks intentionally retain this timestamp. Competitions separates **Scheduled Regionals** from **Completed Regionals**: linked/terminal results appear only in Completed, while ended unlinked, in-progress or no-longer-listed records remain under Awaiting results / collection issues. Retained schedule evidence is never deleted.

The 2026 PIAA **3A Small Varsity Finals** presentation labels CV **Place 2***, with **\* Awarded 2nd at the event**, citing CV School District, separately from **Published PIAA: 3rd, 90.00**. Penn-Trafford's published second/92.10 is retained with explicitly user-reported post-awards scoring-calculation correction context. Annotations appear in standings, progression and corresponding school history/outlook/simulation comparisons. Published source rows, sorting and simulation scores/ranks are unchanged.

**Results → 2026 championships** is a separate historical explorer, also shareable at [#championships](https://martycarreras-psnl.github.io/CheerScouting/#championships). Choose PIAA States, UCA Nationals DI or DII, then division, round and published team name. Each result retains its original group, rank, score label, components, advancement annotation and official source. “See team progression” orders available source-scoped rounds; it never treats a missing round as elimination or joins current regional program IDs.

The checked official inventories contain **847 round records / 64 complete tables**: all 17 PIAA PDFs (187 records: 119 preliminaries, 29 semi-finals, 39 finals), plus 47 Nationals Performance tables (660 records across 12 divisions). PIAA includes every published 2A/3A Small/Large round and combined Coed; the source does not assign separate 2A/3A Coed standings. UCA defines **Performance separately from Game Day** ([official rules/scoring](https://www.varsity.com/uca/school/competitions/rules-scoring/)); this archive excludes Game Day, Intermediate, Non-Tumbling and Non-Building, alongside non-Varsity categories. The existing Game Day scenario is unaffected.

Every included published table was collected. Some Nationals divisions publish no preliminaries table; coverage explains this rather than inventing a round. Exact published program/team labels link only within one event/division. Conflicting same-round entries or squad labels remain unlinked; punctuation/name variants are not fuzzy-matched. Source-name tracks are **not certified school identity**. Source scores and unusual PIAA component values are transcribed, not recalculated.

The independent authoritative files are `data/championship-results-2026.json` and its v1 schema. They do not replace the fixed CV Finals audit or change any of the six CV placements, overrides, regional filters, or weekly refresh. Pages validates both datasets before publication; the new area lazily fetches/validates its own JSON and shows an explicit error/retry instead of stale sampled data.

Select a **Nationals division** for its score overlay: every source-scoped team is selected initially, with ordered rounds on the x-axis and original published scores on a zoomed y-axis. The multi-select team dropdown and accessible legend are ordered by published Finals place (ties preserved), followed by non-Finalists alphabetically labeled “No Finals record.” Clear/select-all controls focus the overlay; click or keyboard-focus points for exact values and official sources. Standings search/round filters do not hide overlay rounds. Missing scores/rounds break lines; ambiguous same-round entrants remain isolated points, never stitched. Scores are not normalized, and line segments between adjacent observations are visual guides, not additional observed scores.

```sh
.venv/bin/python scripts/collect_championship_results.py --validate
# Deliberate historical source recollection, not the weekly refresh:
.venv/bin/python scripts/collect_championship_results.py --source-cache /path/to/official-snapshots --check
.venv/bin/python scripts/collect_championship_results.py --source-cache /path/to/official-snapshots
```

Acquire all official PDFs from the [PIAA inventory](https://www.piaa.org/news/details.aspx?ID=4720). Save `piaa-links.json` as ordered `{label,url}` objects and `piaa-0.pdf` through `piaa-16.pdf`: preliminary Small 2A A, 3A A, 2A B, 3A B, then Large 2A, Large 3A, Coed; semi-finals then finals in Small 2A, Small 3A, Large 2A, Large 3A, Coed order. Preserve URLs/labels exactly; the parser checks titles, positions, headers, all original ranks and independently reviewed counts. A changed official layout/count must be reviewed, not bypassed.

Nationals uses official event-hub API response snapshots: save `14479046-inventory.json`, `14479050-inventory.json`, and selected `36965.json`, `36966.json`, `36950.json`, `36951.json`. Obtain each with `collect_results.get('/api/experiences/web/event-hub/ID/results', {'resultId': 'CMS_ID'})`, omitting the second argument for inventories. The collector checks every catalog category and all full selected HTML tables, not preview rows. Direct PIAA downloads can return HTTP 403: acquire the same public PDFs through a working browser; do not treat a blocked request as missing results. Incomplete caches, parser/schema failures, and differences from the retained source scores abort before atomic replacement. Cached source acquisition timestamps remain unchanged on offline reruns.
