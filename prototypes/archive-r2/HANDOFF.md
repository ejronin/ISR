# Second visual pass: handoff

A design candidate for how archive documents are found, read, dated and counted. It is separate from the live site. All of its content is invented ("Northmoor Library"), and every page says so.

Scope and authority: "Second visual pass" in `../visual-identity-r1/HANDOFF.md`.

## See it

Serve the repository root, then open `prototypes/archive-r2/index.html`. The pages also open straight from disk. Without JavaScript everything can still be read; search and filters need it.

| Page | What it shows |
|---|---|
| `find.html` | Search, filters, removable choices, address that can be shared |
| `contents.html` and the Contents panel | 6 parts and 27 folders, the same count as the site's 27 routes |
| `doc/2-2-01.html` | Reading page with margin notes, uncertain words, a dispute and the copy's history |
| `timeline.html` | Dates with their doubt |
| `accounts.html` | Four money charts, meaning first |
| `audit.html` | Before and after, on the same invented data |
| `changes.html` | Change matrix: kept, replaced, combined, new or not touched, with the reason and the old code. Source: `data/changes.json` |
| `palettes.html` | In Brackets against Carbon Set. Add `?palette=carbon` to any page to see it there |

## Rebuild and check

Python 3.12 with Playwright and Pillow. No package was added.

```
python scripts/fixtures.py       # data/archive.json, data/accounts.json
python scripts/build_tokens.py   # css/tokens.css, tokens/measured.json
python scripts/build.py          # all pages and js/index.js
python scripts/audit.py  http://127.0.0.1:PORT/prototypes/archive-r2/   # compare/, data/audit.json; then build.py again
python scripts/export_design_system.py FOLDER   # adds this pass to a copy of the design system
python scripts/qualify.py http://127.0.0.1:PORT/prototypes/archive-r2/  # qualification.json
```

The first three accept `--check` and fail if a file is out of date. Pages, `css/tokens.css`, `js/index.js`, `compare/` and the JSON files are generated: change the script, not the output. `css/archive.css` and `js/archive.js` are written by hand.

## Decisions

- **Palette: In Brackets stays and gains yellow.** Ink is for doing, petrol only for the record, rose for a statement, yellow for the Guide's own notes and for selection. Carbon Set separated record from statement better on light paper, but its statement and note colors come close for readers with tritanopia, and it would recolor out-of-scope maps or split the site.
- **Navigation is a spine with four places**, at the side on a desktop and along the bottom on a phone. Contents holds the rest.
- **Search matches every word anywhere**, marks matches, and offers a near word when nothing is found.
- **A document has its own page.** Notes sit beside the paragraph they explain.
- **A date is as wide as its doubt.** One stroke is an exact day. Brackets are a span.
- **A gap in a chart stays open and is named.** Nothing is joined across missing months.
- **Motion is limited** to the highlighter on links and is off when reduced motion is set. Charts do not animate.

## Where the old presentation stays

Not touched, and not to be restyled from this work without a new decision:

- Conflict maps, map points, routes and geography layers
- Forecasts and the endgame page
- The war timeline, daily pages, campaigns, bases, weapons, losses and damage images
- All data, sources, schemas, access rules, and release and publication checks

Nothing outside `prototypes/` differs from the merged site.

## If this is approved

These parts of the live site could take the components, each as its own change:

1. Navigation shell and Contents panel, with the 27 existing addresses kept.
2. Source library search and filters.
3. Reading layout for source and claim records.
4. Money charts. The economy page keeps its data; missing periods must reach the chart as missing.

Two things to settle then:

- The shell surrounds out-of-scope pages, so each must be compared before and after to show that its content did not change.
- The date span needs a first and last date for each record. The record card in `js/public-ia.js` shows one date. If the data has no span, show the date as given. Do not infer one.

## Limits

- Tested in Chromium only. No screen reader, Firefox, Safari or real readers.
- The "before" pages are the merged components run on invented data with neutral menu words. They are not pictures of the live site.
- Search runs over 48 documents in the page. It has not been tried on a large collection.
- 44 of the 48 documents show a catalogue summary. Four have full transcripts.
- Fonts come from `assets/fonts/`; their licenses are recorded in the first-pass handoff.
