---
name: refresh-cheer-scouting
description: Refresh and validate CheerScouting regional results JSON, preserve curated school and historical championship evidence, and troubleshoot weekly Actions or Pages failures.
---

# Refresh CheerScouting

Work from this repository's checkout, not another session or its main checkout.

1. Prepare runtimes: Python 3.12+ and Node 22+. Create `.venv`, activate it, and run `pip install -r requirements.txt`.
2. Run `python scripts/refresh.py --validate` before changes.
3. Run `python scripts/refresh.py --check-live` for a non-writing source check, or `python scripts/refresh.py` to atomically replace `data/scouting.json`.
4. Run `python -m unittest discover -s tests -p 'test_*.py'`.
5. Preview with `python -m http.server 8080 --bind 127.0.0.1` and open `http://127.0.0.1:8080/`. Do not claim `file://` works.

The page fetches JSON directly: never embed a duplicate dataset or rebuild HTML after replacing JSON. For a supplied replacement JSON, validate it using `node scripts/validate.js path/to/candidate.json`, then use `refresh.atomic_replace` for backend audit validation and atomic replacement. Keep all 2026 championship scores identical to `data/championships-2026.json`.

Scope is explicitly 2026, October–December, titles containing both UCA and Regional. Current as-of time is Eastern; historical evidence dates stay historical. Never roll championship years, certify current enrollment, merge program IDs by names, or use three-row previews as full standings.

Automatic refresh runs Monday **08:00 UTC** (`0 8 * * 1`). Actions → **Refresh regional results** → **Run workflow** is the manual option. A successful refresh commits only JSON and calls the validated Pages workflow explicitly because pushes made with `GITHUB_TOKEN` do not start another push workflow.

## Troubleshooting

- HTTP, API shape, parser, pagination, or validation failures: the command must fail. Keep the prior JSON; inspect the failing URL/layout and fix the collector, never bypass validation.
- Lost event/row IDs: review the complete source standings. The safety gate also flags legitimate source corrections; make a deliberate reviewed dataset update, not a relaxed automatic deletion rule.
- New programs remain fully shaped unknown identities. Review outside evidence separately; preserve the original Varsity ID.
- Page reports a load error: inspect `data/scouting.json`, schema, network response, and console. Missing/invalid data must never fall back to embedded stale data.
- Pages deployment failure: enable Settings → Pages → Source → GitHub Actions. Check Actions write permissions, branch protections, and `github-pages` environment approval requirements.
- Protected `main`: direct refresh commits may be rejected. Report the permissions blocker; do not bypass protection or open an unsolicited PR.
- Changing the regional year requires an explicit model/schema/UI review; the automatic refresh remains on 2026 even after New Year.

See `README.md` for publishing and `data/CONTRACT.md` for the versioned model.
