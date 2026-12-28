# PRD: Performance tuning for the field guide

Current work is tracked in [issue #545](https://github.com/awesomeopen/awesome-open/issues/545); retain this document for acceptance and historical evidence, not as a separate backlog.
- **Date:** 2026-10-22
- **Status:** In progress. Phase 1 merged in [#176](https://github.com/awesomeopen/awesome-open/pull/176)
  and [#177](https://github.com/awesomeopen/awesome-open/pull/177); phase 2 merged in
  [#184](https://github.com/awesomeopen/awesome-open/pull/184) and
  [#194](https://github.com/awesomeopen/awesome-open/pull/194); phase 3a merged in
  [#195](https://github.com/awesomeopen/awesome-open/pull/195), responsive specimens
  in [#196](https://github.com/awesomeopen/awesome-open/pull/196), and phase 4 in
  [#197](https://github.com/awesomeopen/awesome-open/pull/197). The original/cut-out
  shipping review and W6 remain open.
- **Owner:** Project owner
- **Related:** [Remove the standalone download](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-10-22_Remove-standalone-download.md)
  (separate PRD), TODO entry "Responsive hero images and compact catalog index"

## Editorial scope update — 2026-12-05

The accepted [667-project ceiling](2026-12-05_Catalog-ceiling-and-field-notes.md)
replaces the earlier roughly 1,000-project growth assumption. The 1,000-record
figures below remain capacity scenarios; measured baselines, budgets and
implementation status retain their original meaning. This update changes no
limits, batch sizes or runtime behavior.

## Problem

The catalog ledger keeps growing: more projects, more specimen artwork, more
automation and more subpages. The GitHub Pages output, the build and CI all grow
linearly or faster with it. Without a measured budget, regressions arrive
unnoticed through daily publisher runs and agent PRs.

## Baseline

Measured on 2026-10-22 from main `7da9631` with
`python3 scripts/build_site.py --production` on a local Linux machine, 525
projects / 547 category memberships, cached data.

| Output | Size | Composition |
| --- | --- | --- |
| Whole site | 256 MB, 2,043 files | |
| `standalone.html` | 116 MB (61 MB gzip) | Base64: 69 MB artwork, 37 MB JSON, 6.5 MB SVG |
| `specimens/` | 71 MB | 34 MB originals plus 37 MB cutouts; both are shipped |
| `catalog.json` | 13 MB | 3.9 MB written compactly; 3.3 MB of it is `star_history.last_good` |
| `data/` | 15 MB | `star_history.json` 9.9 MB indented, 2.8 MB compact |
| `observatory/report.html` | 10 MB | Base64 artwork and downloads |
| `assets/qr/` | 4.2 MB | 525 SVGs at about 8 KB each |
| `index.html` | 928 KB (136 KB gzip) | 532 articles (680 KB) plus a 236 KB search index |

Build time: about 19 s wall clock (21 s under the profiler).

| Hot spot | Time | Cause |
| --- | --- | --- |
| `qr.svg` / `qr.encode` | 9.1 s | 525 encodes; bitwise GF(256) multiply, mask flips and penalty scoring recomputed per code |
| `replace_literals_once` | 5.0 s | One regex alternation of about 1,300 literals over the full ledger, for `standalone.html` only |
| `update_star_history.monthly_counts` | 3.0 s | 520,000 `datetime.fromtimestamp().strftime()` calls; the cache is validated twice per build |

Asset URLs use three cache-busting schemes:

- Content hash: `catalog.js`, `tokens.css`, `vendor/fonts.css`, `jars.css`.
- Source revision: `styles.css?v=<source sha>`, which changes on every daily
  evidence-only publish.
- None: `observatory/observatory.css`, `observatory/observatory.js`, `jars.js`,
  `spotlight/draws.css`.

Specimen artwork growth: about 176 of 525 projects have artwork, and each
addition ships an original (about 200 KB) plus a cutout (about 250 KB). GitHub
Pages limits a published site to 1 GB. At the current per-project cost, full
artwork coverage puts the site near 500 MB, and the catalog reaches the limit
at roughly 1,000 projects (estimate from the figures above).

## Goals

1. A production build in under 5 s on the baseline machine, with byte-identical
   output wherever the change is internal.
2. Every runtime CSS/JS URL is versioned by its content, so a deploy never mixes
   old and new files and an evidence-only publish reuses cached runtime bytes.
3. A size budget measured on every build and enforced in CI, with figures in the
   GitHub step summary.
4. Site weight that grows with the catalog, not with duplicated copies of it.
5. CI time spent on the changes a PR actually makes.

Evidence meanings, labels, artwork bytes, identities and permalinks stay as they
are. Removing `standalone.html` has its own PRD because it touches tests, browser
checks and brand references across the repository.

## Workstreams

### W1. Build speed (Phase 1)

- **QR encoder:** log/antilog tables for GF(256), a cached Reed–Solomon divisor
  per degree, cached function patterns and mask flip positions per version, and
  string-based penalty scoring. Output stays byte-identical; a test compares the
  SVG for fixed inputs against a recorded digest.
- **Star-history validation:** memoize the UTC month per day number in
  `monthly_counts`. Results are identical; the existing validation tests apply.
- **`replace_literals_once`:** this cost belongs to the standalone build and
  disappears with it; see the separate PRD.

Acceptance: generated site identical to the pre-change build apart from
versioned asset URLs (W2). Phase 1 brings the build from about 19 s to about
10 s; with the standalone removed (Phase 2) it falls under 5 s.

### W2. Content-hashed asset URLs (Phase 1)

Version `styles.css`, `observatory/observatory.css`, `observatory/observatory.js`,
`jars.js` and `spotlight/draws.css` with the same 16-hex-digit SHA-256 content
hash `font_asset_url` uses. Literal replacements that inline these files into
offline pages, and browser routes that intercept them, match the versioned URLs.

Acceptance: every same-origin `<link rel="stylesheet">` and `<script src>` in
generated HTML carries `?v=<content hash>`; a CSS-only change alters only that
file's token.

### W3. Size budget (Phase 1)

`scripts/check_budget.py` measures a built site: total bytes and files, the
largest files, `index.html` raw and gzip, `catalog.json`, and the largest image.
Limits live in one table in the script with the reason for each. The script
prints a Markdown table, appends it to `$GITHUB_STEP_SUMMARY` when present and
exits non-zero when a limit is exceeded. The PR workflow enforces it after
building; the publisher runs it with `--warn-only`, so a daily publish is never
blocked.

Initial limits sit just above the current baseline, so the check catches new
growth; each later workstream lowers its limit in the same PR.

The capacity model includes 1,000 records. Outputs that grow
with the catalog (the site without `specimens/`, file count, `index.html`,
`catalog.json`, the largest data file) take a limit of a fixed part plus an
amount per static record. Specimen artwork grows by design, in batches of up to
40 projects (about 16 MiB each); its limit is the average bytes per illustrated
project (original plus cutout). The site total limit is 640 MiB, above the
projected 490 MiB at 1,000 records with artwork for each.

#### Reviewing intentional data growth

A budget failure starts a review of the added bytes. Before increasing a limit,
record the following in the scoped budget PR:

1. The owner-approved data purpose and the evidence fields being collected.
2. Measured before and after sizes on the same source baseline, the record count,
   and a diff review showing where the growth comes from. Check for duplicated
   payloads, generated artifacts, or unexpectedly large fields.
3. The old and proposed thresholds, remaining margin after the intended data,
   and projected capacity at roughly 1,000 projects. Retain applicable reserves.
4. Why that allowance supports the intended coverage at an acceptable payload
   size. Discuss transfer, parsing and memory costs; distinguish measured bytes
   from performance estimates and record any missing device measurements.

Fix accidental bloat in its source. For intentional, evidence-backed growth,
propose a measured allowance with this rationale, keep the guard enforced, and
run its boundary tests, required builds and CI. Keep the data batch separately
reviewable; an increase takes effect through the normal owner merge review.

#### Catalog enrichment allowance (2026-11-17)

The catalog budget is **6 KiB per static record**, allowing reviewed summaries,
features, aliases and compact evidence to grow within a bounded payload. This
is a project performance allowance, measured in uncompressed bytes. PR checks
fail above it; the publisher retains its warning-only behavior. Other size
limits and deployment backfill's 100 KiB reserve stay unchanged.

The earlier 4 KiB allowance followed commit `9652bf5`, which removed duplicated
star histories and reduced the catalog from 12.2 MiB to 1.3 MiB. Subsequent
reviewed enrichment has consumed that margin. At main `24df1b2`:

| Payload | Bytes | Headroom at 4 KiB × 585 | Headroom at 6 KiB × 585 |
| --- | ---: | ---: | ---: |
| Current 585-project catalog | 2,371,222 | 24,938 | 1,223,018 |
| With 25 prepared summaries and 50 features | 2,399,345 | −3,185 | 1,194,895 |

The prepared payload averages 4,101 bytes per project. The 6,144-byte allowance
leaves about 50% above that average for further enrichment. At 1,000 projects,
the limit is 6,144,000 bytes (5.86 MiB); linear growth at the prepared average
would use about 4.10 MB. This is planning headroom, not a guarantee for every
possible evidence mix. Re-measure as coverage and record sizes change.

The check still catches accidental duplication or large embedded fields.
Larger payloads can increase download time, JSON parsing work and browser memory.
Transfer compression reduces network bytes; the browser still decodes and parses
the full data, and its object representation can use additional memory. A local
gzip level-6 check measured 437,963 bytes for the current catalog and
445,641 bytes with the prepared summaries; actual hosting compression may differ.
This change measures bytes, not device latency or heap usage, and adds no data by
itself. Actual loading behavior and performance should be measured before a
further increase.

### W4. Payload reduction (Phase 3)

- Write site-only JSON (`catalog.json`, the copied `data/*.json`) compactly. The
  repository copies keep their indented, diffable form.
- Star-history counts ship once in `data/star_history.json`, keyed by
  `star_history.repo`; `catalog.json` keeps status and chart links. Merged in
  [#195](https://github.com/awesomeopen/awesome-open/pull/195), reducing
  `catalog.json` from 12.2 MiB to 1.3 MiB and `data/` from 14.6 MiB to 6.2 MiB
  in that PR's measured build.
- Responsive specimen artwork merged in
  [#196](https://github.com/awesomeopen/awesome-open/pull/196)
  ([B-PR196-01](../brand/decisions/B-PR196-01.md)): static records and drawers
  use 512/768 px variants plus the source where current variants exist; the
  loupe keeps the source. See [Display variants](../site/SPECIMEN-ART.md#display-variants)
  for generation, provenance and source-only fallback.
- Review whether both the original and the cutout need to ship for every project
  that has a cutout.
- New image files (the responsive variants, and any change to which of original
  and cutout ships) go into a PR of their own with its own review, separate from
  the JSON changes ([B-PR184-02](../brand/decisions/B-PR184-02.md)).
- `observatory/report.html` (10 MB): decided on 2026-10-22. The owner removed it
  together with the Observatory's project data table in phase 2
  ([B-PR184-01](../brand/decisions/B-PR184-01.md)).

### W5. CI and automation (Phase 4)

- Path filters on `check-updaters.yml`, so docs-only and brand-record PRs skip
  the full build and the browser plan (about 17 minutes). `check-brand.yml`
  still runs for them.
- Cache the Playwright browser directory (`~/.cache/ms-playwright`) keyed on the
  locked Playwright version.
- Cache permalink QR SVGs with `build_site.py --qr-cache`, keyed on the
  encoder, encoded URL and label. Image variants are committed and copied by the
  build, so they need no build-output cache.

Merged in [#197](https://github.com/awesomeopen/awesome-open/pull/197). Its
measured QR-cached build fell from 4.0 s to 1.7 s. Current workflow exclusions
and cache behavior are documented in
[Contributing](../CONTRIBUTING.md#filterable-website-preview).

### W6. Later, as the catalog grows

- **Ledger DOM:** `content-visibility: auto` with `contain-intrinsic-size` on
  ledger rows; chunked rendering once the ledger passes about 1,500 rows.
- **QR SVG size:** draw modules as a single stroked path with relative moves
  (about 60% smaller). This changes asset bytes, so it needs a visual check.
- **Repository growth:** the pack is 118 MB, and `data/star_history.json`
  (9.9 MB) is rewritten on most publishes. Options: Git LFS for
  `site/specimens/`, or bulky caches on a data branch.
- **CSS overlap:** record pages load all of `styles.css` and `observatory.css`;
  measure the unused share before splitting.
- **Identifiers:** the 64-hex Registry IDs account for about 180 KB of
  `index.html` attributes. Gzip absorbs most of it, and they are the permalink
  contract, so they stay.

## Phasing

| Phase | Scope | Brand impact |
| --- | --- | --- |
| 1 | W1, W2, W3 | Implementation only |
| 2 | Remove `standalone.html` ([PRD](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-10-22_Remove-standalone-download.md)) and `observatory/report.html` | Decision records and guide updates |
| 3a | W4 data: compact site JSON, one owner for star history | None |
| 3b | W4 images: responsive specimen variants, original/cutout review; own PR and review | Asset provenance for new variants |
| 4 | W5 | None |
| Later | W6 | Per item |

## Verification

- `python3 -m unittest discover -s scripts -p 'test_*.py'`
- `node --test site/test_*.js`
- `python3 scripts/check_brand.py`
- A production build diffed against the pre-change build, plus
  `scripts/check_budget.py`
- The browser suites through `scripts/run_browser_checks.py` in PR CI
