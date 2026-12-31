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

## The war pages, reworked

The owner asked for this in words: "part of the explicit request is to rework these to fit the style and find better representations or use updated methods of telling that story visually: Conflict maps, map points, routes and forecasts. The war timeline, campaigns, bases, weapons, losses and damage images". It covers how they look and explain themselves. The data stays as it was.

| Part | Was | Now |
| --- | --- | --- |
| War timeline | A second bar chart of the same daily counts | Six subjects by date, phase brackets above, a column selects its days. Records with no subject yet are named as such |
| Campaigns | A pile of cards | Who each of the 81 strike records names, by date, and how far the proof goes |
| Map points | Records at one place hid each other | A counted circle that lists them. Points do not move |
| Routes | Lines without stops | The same lines, plus named stops in order, marked as not to scale |
| Forecast lines | Colliding sanctions labels, cut off on a computer | Sanctions as ticks along the foot, Iran in ink, full width |
| Forecast change | In file order | Largest fall first, shrinking side shaded |
| Bases | A count per status | A tile per site by country; broken outline means assumed or not classified |
| Weapons | Separate cards | Bars with an open end for "more than"; one attack drawn missile by missile |
| Losses | Counts by accounting category | A tile per record, with its quantity or a question mark. Categories are folded beneath |
| Damage images | A sideways strip, some named "Recorded evidence" | A wall of bracketed cards, named after their site |

Loss cards keep the quantity and its caution in view and fold the other facts under "Full record". The code is `StoryVisual` in `js/public-ia.js`, called from there and from `src/public-reader-registry.js`. No test was changed for this part.

## Where the code is

- `js/public-ia.js`: shell, Contents, All Events, record cards, and `VisualAid` (dates, map key, name placement, text tables).
- `js/public-visualization-renderer.js`: charts and maps. The size limit in `tests/public-visualization-tranche.test.js` is unchanged; shared wording moved to `VisualAid` to stay under it.
- `src/public-reader-registry.js`: where recent records sit.
- `css/public-shell.css`, `index.html`, `templates/public-index.html`.

## Evidence

Compared with the merged site on all 27 pages: no link, filter choice or record identifier was lost, and every map source and every chart table row is the same. The one added map source, `guide-reference-edge`, masks the area beyond the reference drawing and holds no record. Text differences are readable dates, menu words, map-key words, and the generic heading "Documented recent development", which was removed.

- All twelve browser suites pass. So do the repository checks, `scripts/validate.py` and `build_public_release.py --check`, apart from the four tests under "Exceptions".
- Contrast: 17,316 visible pieces of text in light and dark, none below WCAG AA.
- Widths 320, 390, 720 and 1440: no sideways scrolling.

**Two tests were edited because the design changed the words they look for:** the map view buttons in `tests/browser-public-phase9.js` and the route key in `tests/browser-public-parity-batch3.js`.

Review page with pictures: https://claude.ai/artifact/TXhm5U5rwMeAe4tvbEchr3

## Exceptions

- Four Rook and recovery-queue Python tests need the `America/New_York` time zone, which this Windows Python lacks. They do not touch the interface.
- On phones the day buttons in the timeline are narrower than 24 pixels. The date fields beside them do the same job.
- Campaigns & Strikes repeats seven element identifiers, as the merged site does.
- Chromium only. No screen reader, Firefox, Safari or real readers.
- Web of Lies keeps its network drawing and its labels; only its frame changed.
