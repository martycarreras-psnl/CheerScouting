# CheerScouting

Cumberland Valley red/black/white explorer of official 2026 UCA regional Small
Varsity standings, curated school evidence and previous 2026 championships.
Initial snapshot: **29 events, 472 entries, 335 distinct Varsity programs**.

`index.html` loads `data/scouting.json` by relative URL and validates it against
`data/scouting.schema.json` before rendering. Replace valid JSON and reload:
no HTML rebuild or duplicate embedded dataset. Loading/missing/malformed data
has an explicit status/error; no stale fallback. Source links remain authoritative.

## Local preview and refresh

Requires Python 3.12+ and Node 22+:

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python scripts/refresh.py --validate
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`. Fetching local JSON through `file://` is not
supported; use HTTP. Stop the server with Ctrl-C.

```sh
python scripts/refresh.py --check-live  # bounded, non-writing live source check
python scripts/refresh.py               # collect, reconcile, validate, atomic replace
python -m unittest discover -s tests -p 'test_*.py'
```

The collector searches both catalog queries, paginates with a safety bound and
follows complete-results links. Unexpected pagination/layouts fail rather than
publishing previews. Network/parser/validation failures leave the good JSON
unchanged and fail Actions. Automatic refresh rejects disappearing old event or
row IDs, including legitimate source corrections requiring human review.

School reconciliation uses only Varsity program IDs, retains historical
identity/enrollment/PIAA evidence and source years, and updates regional UCA
labels. New programs are honest unknowns, with conservative possible Nationals
matches, not guessed cities/classes. Championships remain January/February 2026
and use the complete retained audit; the refresh does not fetch/recertify NCES or
PIAA evidence or roll the historical season. See [the JSON contract](data/CONTRACT.md).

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
The regional scope deliberately remains 2026 October–December after New Year.

Successful refreshes commit only validated JSON to `main` and explicitly call
the Pages workflow (GitHub token pushes do not trigger another push workflow).
An error does not commit or deploy a candidate. The prior good page remains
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

Deployment stages only HTML, model validator, schema and authoritative JSON.
No nationwide directories, private caches, Python collectors or test fixtures
are included in the Pages artifact.

## Browser checks

```sh
npm ci
npx playwright install chromium
npm test
```

The browser suite starts/stops its own local HTTP server, verifies JSON-only
replacement and load errors, desktop filters/CSV/sidebar, exact popup focus,
Escape/backdrop dismissal, and mobile single-scroll/sticky-header behavior.
Repository-local Copilot instructions: [.github/skills/refresh-cheer-scouting](.github/skills/refresh-cheer-scouting/SKILL.md).
