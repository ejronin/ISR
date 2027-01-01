# The 2026 Iran War Guide

A public, source-linked historical record. The owner approved the facelift now on the site. Extend that design; build new work out of its parts.

## Before you change anything

- **A page, chart, map, style, label or picture:** read `docs/ART_DIRECTION.md` first. It is the owner's approved direction.
- **Evidence or events:** add a small packet under `data/canonical-updates/`, as `docs/canonical-update-pipeline.md` describes. Routine updates: `docs/ROUTINE_UPDATE_PIPELINE.md`. An evidence update leaves interface files alone.
- **Claims, findings, the Lie Ledger:** `docs/LIE_LEDGER_ANALYTICAL_AUTHORITY_AND_EVIDENCE_CONTRACT_20260909.md`.
- **Web of Lies:** `docs/WEB_OF_LIES_INFORMATION_FORENSICS_CONTRACT.md`.
- **Chart and map engines:** `docs/VISUALIZATION_PLATFORM_CONTRACT.md`.
- **Release and deployment:** `docs/RELEASE_QUALIFICATION.md`.

A design change leaves `data/`, `schemas/`, source links and release security byte for byte as they were.

## Where the interface lives

| File | Holds |
| --- | --- |
| `js/public-ia.js` | Routes, page shells, and `StoryVisual`: every picture that tells a story from the records |
| `src/public-reader-registry.js` | Order and wording of each finished page |
| `src/public-reader-layer.js` | The Lie Ledger page and the claims-against-evidence chart |
| `js/public-visualization-renderer.js` | ECharts and MapLibre drawings. A test caps its compressed size |
| `css/public-shell.css` | All styles and design tokens |
| `js/public-app.js` | `ROUTE_DATA_DEPENDENCIES`: the datasets each page may read |

Things the code will not tell you until it fails:

- The signed release has fixed asset roles. Put new code in these files; a new JS or CSS file is not in the release.
- A page that reads a new dataset needs it in `ROUTE_DATA_DEPENDENCIES` and in that route's `dataKeys` in `js/public-ia.js`. Otherwise the whole page fails to load.
- The page security policy drops inline `style` and script. Use classes, SVG attributes, or `element.style` from code.
- Record text that contains internal wording (`INTERNAL_TEXT` in `src/public-reader-registry.js`) stops the page. Say the same thing in ordinary words.
- `index.html` and `templates/public-index.html` stay identical.

## Finishing a change

1. Build: `python scripts/build_current_release_state.py`, `python scripts/build_public_release.py`, `python scripts/assemble_public_site.py --output _site`.
2. Open every page you touched at 390 and 1440 pixels wide, light and dark, and use each control. Done means no sideways page scroll, nothing cut off, no console error.
3. Run the repository tests and every `tests/browser-public-*.js` suite. A test changed because the design changed is named in the handoff.
4. Show the owner a working example. Pushing to `main` or merging publishes the live site, so it waits for the owner's yes.
5. Update `prototypes/site-r3/HANDOFF.md` with what changed, why, and what is still open.
