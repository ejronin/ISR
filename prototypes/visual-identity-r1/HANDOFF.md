# Visual identity r1: handoff

Candidate for owner review. Nothing in the shipped site changed: every file is under `prototypes/visual-identity-r1/`, which the release build does not read.

**Base revision:** `8c62a4b776f2039e84aee0878a20e889b103be47`, `main` on 2026-12-05. It counts as verified because its Deploy GitHub Pages run (47531594698) passed and it is the revision the live site was deployed from.

## Start here

Serve this folder (`python -m http.server`) and open `index.html`. It links the prototype, brand book, motion, the two directions and the comparison.

| Need | File |
| --- | --- |
| Color, type, space, motion values | `tokens/tokens.json` (edit this, then `scripts/build_tokens.py`) |
| Components | `css/guide.css`, `js/guide.js` |
| Page source | `src/*.html`, assembled by `scripts/build_pages.py`. Do not edit the HTML in this folder's root |
| Logo and icons | `logo/`, `icons/`: SVG, drawn by `scripts/build_marks.py`. `*-live.svg` take their color from CSS |
| Charts | `scripts/build_charts.py` reads `data/aggregates.json`, `data/fixtures.json` and the repository's reviewed geography |
| Brand book as design-system files | `scripts/build_design_system.py OUT` |
| Fonts and licenses | `fonts/`, with upstream hashes in `manifest.json` |
| Style layer for the current site | `integration/public-shell.identity.css` |

Scripts need Python 3.12 or later and nothing else, except `build_fonts.py` (FontTools) and `qualify.py` (Playwright). Each generator takes `--check`.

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

All 27 routes, six sections and existing labels are kept (`data/routes.json` is derived from `js/public-ia.js`). The two sideways menus become one index: a column from 64 rem, a Contents dialog below that. Seven views are built in full. The other 21 routes have a layout plan in `data/page-plans.json` using six patterns: ledger, measure, theme, document, directory, pictures. Existing economic charts, map points, routes and flags stay as they are until each page is moved.

Worth an editorial look, not changed here: "Overview" appears in two sections, "Intelligence" can be read as spying, and "Lie Ledger" and "Web of Lies" judge before the reader has read.

## Breakpoints

80 rem: notes sit in the margin. 64 rem: index folds into Contents. 48 rem: single column. Charts choose their drawing by the width they are given, not the screen. Tested down to 320 px, which is the same as 400% zoom on a 1280 px screen.

## Moving it into the site

1. **Style layer.** Load `tokens.css`, then `integration/public-shell.identity.css` after `public-shell.css`. Night theme only, because the shell has about 280 fixed dark colors.
2. **Fonts, logo.** The signed release inventory lists no font files. Adding six WOFF files (about 204 KB) and the mark is a change to release logic and was not made. Until then the font stack falls back to system faces. The content policy already allows same-origin fonts.
3. **Navigation.** Replace the two menus in `js/public-ia.js` with the index and dialog.
4. **Pages.** Move one pattern at a time, paper theme with it.

The site uses hash routes such as `#/war/timeline/`; the prototype uses plain names such as `#timeline`. Keep the site's.

## Qualification

`qualification.json` holds the results: contrast as rendered, focus, keyboard flow, names, headings, reflow, 200% text, text spacing, reduced motion, no-script, slow-phone load, data totals, copied wording and font hashes. Repeat it with:

    python scripts/qualify.py --built-home <text of the built home page> --model <data/public-current-state.json>

The existing build was checked too. A release build from this branch gives the same site, byte for byte, as one from the base revision, apart from the commit id in `build-info.json`. All 89 repository tests and validators pass; on Windows four need time-zone data on the Python path, and `gate3-v2-sep7-replay` needs to reach GitHub. `run_public_browser_qualification.sh` needs Linux and was not run here.

Limits: Chromium only; no screen-reader session and no test with readers; the accessibility checks are this repository's own and no third-party audit tool was run. The style layer was viewed on Home and Sources at two sizes, not on every page.

Anthropic's frontend-design and Design plugins are published but not installed on this account. Their public guidance was read and followed as a method. No dependency, plugin or subscription was added.

## Data

`data/aggregates.json` holds counts only. Of 712 entries, 600 fall on the 258 covered days, 81 after coverage closed on 12 November, and 31 are background dated before the war. The register and calendar leave the 31 out and say so. Four findings and the summary are copied word for word (`data/approved-copy.json`). Everything about Northmoor Library, 1974, is invented and labelled.

## Licenses

Guide Gothic is a renamed subset of Source Sans Pro, Guide Roman of STIX General, both SIL OFL 1.1. They are renamed because the licenses reserve the original names. Geography is Natural Earth 5.1.1, public domain. Logo, icons and charts are original.
