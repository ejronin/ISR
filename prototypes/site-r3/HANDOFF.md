# Site rebuild, third pass

Branch `design/site-rebuild-r3`, on top of `design/visual-pass-r2`, on top of merged main `243face`. Not merged, not published, no pull request.

The owner's authority and its limits are in `prototypes/visual-identity-r1/HANDOFF.md`, under the second visual pass. This pass moves the design into the real pages, with the site's own data.

## Kept, replaced, combined

| Part | Decision | What it is now | Why |
| --- | --- | --- | --- |
| The 27 addresses, page names, wording of the record | Keep | Unchanged | Shared links and evidence must hold |
| In Brackets colors and the six fonts | Keep | Yellow added for the Guide's own notes and for the current place | Approved; yellow gives the Guide a voice that is neither a record nor a statement |
| Two scrolling menu rows | Replace | Dark side menu; a bar of six at the bottom on phones | On a phone most links were off screen |
| Side index of pages and sections | Combine | One column: pages, then sections of this page | Two lists did one job |
| No list of all pages | New | Contents panel with all 27 pages and a find field | There was no single map of the site |
| "Recent developments" above every page's answer | Replace | After the page's first section | Every page opened with the same block |
| All Events filters before results | Replace | Search first, results at once, filters behind one button | Nine fields came before the first record |
| Exact-phrase search | Replace | Every word, in any order, matches marked, near word offered | Two-word searches usually failed |
| Machine dates in record lists | Replace | "Dec 3, 2026, 20:57 UTC" | Easier to read; same date |
| Monthly counts, newest first and sideways | Replace | Columns left to right; a month with none counted keeps its place | October 2026 was missing without a word |
| Daily record chart | Replace | Every calendar day has a place; select a day to see its records | Empty days were squeezed out, and its slider never worked |
| Tomahawk lower bound, sloped line | Replace | Steps, with both figures written | A slope claimed values nobody reported |
| Map names on white boxes | Replace | Names on the map that never cover each other | Bahrain, Qatar and the Persian Gulf overlapped |
| Map key | Replace | Names only what this map shows, including base status colors | It listed kinds that were not there and left out the status colors |
| Rose strike markers | Replace | Ink | Rose means a statement; a strike record is a record |
| Which points and routes are shown | Keep | Unchanged | Data |
| Text tables under charts and maps | Keep | Unchanged | They carry the evidence |

## Where the code is

- `js/public-ia.js`: shell, Contents, All Events, record cards, and `VisualAid` (dates, map key, name placement, text tables).
- `js/public-visualization-renderer.js`: charts and maps. The size limit in `tests/public-visualization-tranche.test.js` is unchanged; shared wording moved to `VisualAid` to stay under it.
- `src/public-reader-registry.js`: where recent records sit.
- `css/public-shell.css`, `index.html`, `templates/public-index.html`.

## Evidence

Compared with the merged site on all 27 pages: no link, filter choice or record identifier was lost, and every map source and every chart table row is the same. The one added map source, `guide-reference-edge`, masks the area beyond the reference drawing and holds no record. Text differences are readable dates, menu words, map-key words, and the generic heading "Documented recent development", which was removed.

- All twelve browser suites pass. So do the repository checks, `scripts/validate.py` and `build_public_release.py --check`, apart from the four tests under "Exceptions".
- Contrast: 19,166 pieces of text in light and dark, none below WCAG AA.
- Widths 320, 390, 720 and 1440: no sideways scrolling.

**Two tests were edited because the design changed the words they look for:** the map view buttons in `tests/browser-public-phase9.js` and the route key in `tests/browser-public-parity-batch3.js`.

Review page with pictures: https://claude.ai/artifact/TXhm5U5rwMeAe4tvbEchr3

## Exceptions

- Four Rook and recovery-queue Python tests need the `America/New_York` time zone, which this Windows Python lacks. They do not touch the interface.
- On phones the day buttons in the timeline are narrower than 24 pixels. The date fields beside them do the same job.
- Campaigns & Strikes repeats seven element identifiers, as the merged site does.
- Chromium only. No screen reader, Firefox, Safari or real readers.
- Web of Lies keeps its network drawing and its labels; only its frame changed.
