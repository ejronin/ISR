# Visual identity r1: handoff

Candidate for owner review. The owner approved the "In Brackets" identity, the fonts and a theme that follows the device on 2026-12-31. The branch has two parts: the prototype in `prototypes/visual-identity-r1/`, which the release build does not read, and the approved fonts in the site itself (see "Fonts in the release"). The live pages have since moved to the design too (see "In the live pages").

**Base revision:** `8c62a4b776f2039e84aee0878a20e889b103be47`, `main` on 2026-12-05. It counts as verified because its Deploy GitHub Pages run (47531594698) passed and it is the revision the live site was deployed from.

## Start here

Serve this folder (`python -m http.server`) and open `index.html`. It links the prototype, brand book, motion, the two directions and the comparison.

| Need | File |
| --- | --- |
| Color, type, space, motion values | `tokens/tokens.json` (edit this, then `scripts/build_tokens.py`) |
| Components | `css/guide.css`, `js/guide.js` |
| Page source | `src/*.html`, assembled by `scripts/build_pages.py`. Do not edit the HTML in this folder's root |
| Logo and icons | `logo/`, `icons/`: SVG, drawn by `scripts/build_marks.py`. `*-live.svg` take their color from CSS |
| Charts | `scripts/build_charts.py` reads `data/aggregates.json` and `data/fixtures.json`; shared helpers are in `chartlib.py` |
| Economic charts | `scripts/derive_economy.py` checks each figure against its accepted record and writes `data/economy.json`; `scripts/build_economy.py` draws |
| Maps | `scripts/build_maps.py`, from the repository's reviewed geography plus `data/other-land.json` |
| Brand book as design-system files | `scripts/build_design_system.py OUT` |
| Fonts and licenses | `fonts/`, with upstream hashes in `manifest.json` |
| Style layer for the current site | `integration/public-shell.identity.css` |

Scripts need Python 3.12 or later and nothing else, except `build_fonts.py` (FontTools), `derive_land.py` (Shapely) and `qualify.py` (Playwright). Each generator takes `--check`.

## In the live pages

On 2026-12-31 the owner approved moving the whole site to this design. All 27 pages now use it; the prototype stays as reference.

| What | Where |
| --- | --- |
| Light and dark color roles, layout, type | `css/public-shell.css` (roles in the first `:root`), `src/public-reader-layer.css` |
| Theme choice, stored only while it differs from the device | `ThemeChoice` in `js/public-ia.js` |
| Chart and map colors, read from the page theme | `tone()` in `js/public-visualization-renderer.js` |
| "What this means" line for each chart and map | `PLAIN_MEANING` in `src/public-reader-registry.js` |
| Economy summary, quotations and figures | `ECONOMY_FINDING` in the same file |

**Plain language first.** Say what a chart means in one or two ordinary sentences, then show it. Where a summary makes a strong claim, follow it with attributed, dated, linked quotations from sources already in the record. Say what the record cannot show. `tests/public-content-redesign.test.js` checks quotation length, links and figures.

## Second visual pass: scope and authority

Authorized by the owner on 2026-12-31, after pull request 408 merged at `243face12a7fd6b8b63699aa7b826e381a4fd1f8` and that revision went live. This section records what the design team may and may not do. The work is in `prototypes/archive-r2/` on the branch `design/visual-pass-r2`.

**Why.** All 27 live pages share the theme, but only eight prototype views were built in full and the existing renderers stayed. The second pass rebuilds components instead of recoloring them.

**The design team may** replace general interface components, layout, typography, colors, navigation and restrained motion. It may choose the palette after comparing the current one with one alternative. Routine aesthetic choices need no further approval.

**It covers** document search, general navigation, responsive reading, timelines of neutral historical documents, and aggregate financial charts that carry no operational information. All of it is shown with labelled synthetic fixtures.

**It must keep** source and provenance labels, uncertainty, existing data, existing interfaces and current access permissions.

**It must leave untouched** current-conflict maps, pins, routes, forecasts, the operational timeline and its analysis, and any targeting-relevant data. It does not gather evidence, change data, schemas or release logic, widen permissions, add paid dependencies, or publish the live site.

**Widened the same day.** The owner sent a second brief that names "the operational maps and documents of military record", then an addendum (2026-12-31, 14:16 UTC): "You are the design and visual authority for ISR. Do not treat the previous implementation as a constraint." It allows whole components, layouts, navigation, typography, palettes, "non-operational and operational chart designs" and interactions to be replaced, and it asks to keep factual integrity, source attribution, accessibility and release qualification.

**How that is read.** The look of the live site's pages, including its maps, operational charts and military-record pages, may be redesigned. The limit on data stays in full: no point, route, figure, record, source, forecast, schema, permission or release rule changes, and nothing is published. The result is on branch `design/site-rebuild-r3`; read `prototypes/site-r3/HANDOFF.md`.

**It ends** as a separate branch and review page for the owner. Merging it needs a new decision.

## Rules that carry meaning

- **Rose is a statement, petrol is a record.** Never use either for good, bad, or a party to the war.
- **A state is a word plus a shape.** Never color alone.
- **None recorded is not zero.** Brackets with nothing inside mean reviewed and empty. Hatching means not reviewed or not closed. Zero is a printed 0.
- **Disputed figures are both shown.** No midpoint, no average.
- **Guide Gothic is the Guide's voice; Guide Roman is what it quotes or explains at length.**

## State labels against the site's terms

| Site term | Shape |
| --- | --- |
| Supported, Strongly supported, Verified, Confirmed | Supported |
| Partially supported, Substantially true, Mixed | Partial |
| Disputed, Disputed by Iran, Disputed by the United States | Disputed |
| Unverified, Unsupported, Insufficient, Unknown, Unresolved | Unverified |
| `NO_CANONICAL_EVENT_RECORDED` | None recorded |
| False, Misleading | **No shape yet.** Keep the word alone. These are findings about a statement, and a shape needs an editorial decision |

Always print the site's own word. The shape never replaces or softens it. High, Moderate and Low are confidence levels, not states.

## Navigation and pages

All 27 routes, six sections and existing labels are kept (`data/routes.json` is derived from `js/public-ia.js`). The two sideways menus become one index: a column from 64 rem, a Contents dialog below that. Eight views are built in full, and the Hormuz page has its maps. The other routes have a layout plan in `data/page-plans.json` using six patterns: ledger, measure, theme, document, directory, pictures. Existing economic charts, map points, routes and flags stay as they are until each page is moved.

Worth an editorial look, not changed here: "Overview" appears in two sections, "Intelligence" can be read as spying, and "Lie Ledger" and "Web of Lies" judge before the reader has read.

## Theme

The page follows `prefers-color-scheme` and changes with it while open. The button sets an exception, stored only while it differs from the device; choosing the device's theme again clears it.

## Economy and maps

The economy page has three parts: Iran's economy, its access to the world market, and what money buys. Buying power is worked out as 100 divided by one plus the inflation rate, for income that stayed the same. Spot and futures prices are never joined, and months without a figure are hatched. Brent spot comes from the repository's research-only EIA series and is labelled as not accepted. The record holds no wages, household income, full monthly price series or reachable reserves, and the page lists those gaps.

Maps use a Lambert conformal conic projection. The Gulf is drawn from 1:10m data and the region from 1:50m. Countries missing from the 1:50m layer are filled from 1:110m, so their coasts are coarser. The first version of this candidate showed those countries as sea; that is fixed. The maps mark countries, seas and capitals only.

## Breakpoints

80 rem: notes sit in the margin. 64 rem: index folds into Contents. 48 rem: single column. Charts choose their drawing by the width they are given, not the screen. Tested down to 320 px, which is the same as 400% zoom on a 1280 px screen.

## Moving it into the site

1. **Style layer.** Load `tokens.css`, then `integration/public-shell.identity.css` after `public-shell.css`. Night theme only, because the shell has about 280 fixed dark colors.
2. **Logo.** The fonts are in (below). The mark is not yet in the signed release.
3. **Navigation.** Replace the two menus in `js/public-ia.js` with the index and dialog.
4. **Pages.** Move one pattern at a time, both themes with it. Until a page moves it stays dark, whatever the device asks for.

### Fonts in the release

Six WOFF files and their two licenses are in `assets/fonts/`. They have their own asset role, `font`, which the builder, both validators, the bootstrap and the app check. `css/public-shell.css` names each file by its SHA-256, and the build stops if the stylesheet and the signed list differ. To replace a font, change the file and its name in the stylesheet together. `tests/public-release-fonts.test.py` covers this and runs in the release workflow. The bootstrap changed, so `index.html` and its template carry its new hash.

The site uses hash routes such as `#/war/timeline/`; the prototype uses plain names such as `#timeline`. Keep the site's.

## Qualification

`qualification.json` holds the results: contrast as rendered, focus, keyboard flow, names, headings, reflow, 200% text, text spacing, reduced motion, no-script, slow-phone load, data totals, copied wording and font hashes. Repeat it with:

    python scripts/qualify.py --built-home <text of the built home page> --model <data/public-current-state.json>

The existing build was checked too. A release built from this branch passes assembly and both deployment validators, and differs from the base only by the fonts, the stylesheet that uses them and the role checks. The data model has the same bytes. All 90 repository tests and validators run here pass; on Windows four need time-zone data on the Python path, and `gate3-v2-sep7-replay` needs to reach GitHub. `run_public_browser_qualification.sh` needs Linux and was not run here.

Limits: Chromium only; no screen-reader session and no test with readers; the accessibility checks are this repository's own and no third-party audit tool was run. The style layer was viewed on Home and Sources at two sizes, not on every page.

Anthropic's frontend-design and Design plugins are published but not installed on this account. Their public guidance was read and followed as a method. No dependency, plugin or subscription was added.

## Data

`data/aggregates.json` holds counts only. Of 712 entries, 600 fall on the 258 covered days, 81 after coverage closed on 12 November, and 31 are background dated before the war. The register and calendar leave the 31 out and say so. Four findings and the summary are copied word for word (`data/approved-copy.json`). Everything about Northmoor Library, 1974, is invented and labelled.

## Licenses

Guide Gothic is a renamed subset of Source Sans Pro, Guide Roman of STIX General, both SIL OFL 1.1. They are renamed because the licenses reserve the original names. Geography is Natural Earth 5.1.1, public domain. Logo, icons and charts are original.

### War pages, December 31, 2026

The owner then named the conflict maps, map points, routes, forecasts, war timeline, campaigns, bases, weapons, losses and damage images as part of the request: rework them to fit the style and find better ways to tell the story visually. The points, routes, figures, records and sources stay unchanged. See `prototypes/site-r3/HANDOFF.md`.
