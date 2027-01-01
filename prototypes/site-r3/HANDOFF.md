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

## The connections picture, 3D awards, and every page

The owner's words: "this needs more revision and thought in design" (the connections drawing); "the awards - use 3d model skills to give it some pizzaz"; "then you can apply the design and styling to all aspects of the site - its full range, not focused. Approved." (Spelling tidied.)

**Status: on the design branch. It goes live when the owner merges it.**

| Part | Was | Now |
| --- | --- | --- |
| Web of Lies connections | A drawing of circles and crossing lines with cut-off names | One row per story: the claim, each handover with date and account, and the record beside it. Three readings: every story, one source, how fast it spread |
| Bullshitter Awards | A flat drawn trophy | Nine trophies and a golden bull modeled in 3D. Best in show spins on request |
| Goals and results | Pills and nested boxes | One square per goal, both sides next to each other |
| Claim checks | A list with side bars | A count of where the claims stand, then claim and finding side by side |
| Everything else | Boxes, pills, small capitals, 13 pixel text, record numbers as links | The shared parts in `docs/ART_DIRECTION.md` |

### Faults found and fixed in how records were shown

- Ten June MOU demands all read "Recorded negotiating demand". The page now shows the demand on record and why it is absent from the deal.
- Nineteen of 25 claim checks read "Unknown" though the record holds a finding. The page now shows it.
- A source reposting its own story was counted as another account passing it on. The two are now separate.

### Data access

Claim Checks also reads the existing chronology, so a record link can show its headline. No dataset, schema, source link or release rule changed.

### Tests changed because the design changed

- `browser-public-phase9.js`: contrary records are matched by record number in the data attribute. It now also fails on a bare record number or an "Unknown" verdict.
- `browser-public-ia-smoke.js`: checks that the board shows every recorded handover and that each story has a text name, instead of looking for a canvas.
- `browser-public-source-humanization-focus.js`, `browser-public-phase9.js`, `browser-public-full-stack-audit.js`: an account handle such as @Name_Here is a name, not a machine label. Every other underscore token still fails.
- `web-of-lies-public-contract.test.js` and `public-visualization-tranche.test.js`: look for the new board and its three readings instead of the network library, and for "Hit, damaged, destroyed and out of action are four different things" instead of the same rule in symbols.

### Open

- The network library (Cytoscape, 435 KB) is no longer drawn with but is still in the signed release list. Removing it is a release change for the owner to decide.
- Some country maps end before the edge of their frame, because the map file stops there.

### Checked

- All twelve browser suites pass. Repository checks: 85 of 89 pass; the other four need time zone data this computer lacks (listed under "Exceptions").
- All 27 pages at 1440, 720, 390 and 320 pixels with panels open: no sideways scroll and no script error.
- Contrast: 18,629 pieces of text in light and dark, none below WCAG AA.
- Compared with the previous round, no page lost a link, a map or a chart.
- Known and unchanged: three events on the campaigns page appear twice and so share an anchor id.

Working example (private to the owner): https://claude.ai/artifact/2YmF9uXVfsErEJHB5eirkd

## Claims against evidence, and the rest of the war pictures

The owner approved the war pages and asked for one more round: "we also want a way to track and show the divergence of claims from truth in the evidence"; munitions "split by sides or country"; "a separate graph" for "failed, missed, intercepted, near hit, direct hit with an ability to select each"; the loss ledger "in the same fashion" by type; a better Web of Lies with a "connector map of country and origin"; awards that are "condescending but earned"; and instructions so "Codex understands the facelift and art direction". Then: "it should be chronological", with January 30, February 3 and February 16 "leading IN to the war". (Spelling tidied.)

**Status: approved by the owner on December 31, 2026. It goes live when the owner merges it.**

| Part | Was | Now |
| --- | --- | --- |
| War Timeline and Overview | The run-up sat low on the page, in words | Day by day from January 29, one column per side. First section on the timeline |
| Lie Ledger | Cards only | Every checked statement by week and distance from the evidence, then every story in date order, said against shown. The cards remain below |
| Weapons fired | One list of bars on one scale | One divided bar per side. The U.S. share with no recorded type is hatched |
| Weapon results | Not shown | Eight results from the 81 strike records. Each opens where, what, sources and the loss record |
| Losses | Tiles by accounting category | Tiles by type. Types with nothing on record are named. Iran's type totals look different from single records |
| Web of Lies | The network drawing first | Who said it and who passed it on, with a map. The network drawing is second |
| Bullshitter Awards | A list of buttons | A ceremony with trophies, the cited incident and a line of contempt. The evidence panel is unchanged |

### Limits of the records

- Two run-up items are not in the event record and are marked so on the page: the February 3 drone shot down near USS Abraham Lincoln, and the February 16 start of the drill (the record starts with the February 17 closure). Adding them is an evidence change and needs the owner. The U.S. warning on record is February 19.
- No source splits the 13,629 U.S. weapons by type beyond the Tomahawk lower bound. No record uses "near hit" or "failed". The only misses are two of 20 missiles on September 8.
- Strike results count attacks, not weapons, and are read from the wording of each record (`strikeOutcome`). Wording that settles nothing is "Not settled".
- Eleven outlets have a country the Guide worked out from public pages (`WOL_READING`). For a forum it is the forum's home, not the writer's. Every other account stays "Origin not established" unless the record gives a country.

### Checked

Working example for the owner: https://claude.ai/artifact/2YmF9uXVfsErEJHB5eirkd (private). It is this build, with a row of buttons added.

At this stage all twelve browser suites passed and no test was edited. Repository tests pass apart from the four listed under "Exceptions". Contrast: 18,478 pieces of text in light and dark, none below WCAG AA. No sideways page scroll at 320, 390, 720 or 1440. On all 27 pages, every link, record identifier, filter choice, map and chart row that was there before is still there.

### Data access

Two pages read one more existing dataset each: Air, Missiles & Drones reads the strike record; the Lie Ledger reads the chronology. No dataset, schema or release rule changed.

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

## One style everywhere, and clearer sanctions pictures

The owner approved the previous round and asked for this in words: "all maps use the same type and the iconography, text and label spacing, national flags, currency, clear identification of sides in record ledgers", better charts for the economy page, and a picture of how secondary sanctions work compared with 47 years of direct ones. The rules are in `docs/ART_DIRECTION.md` under "Maps, icons, flags, money and sides".

| Part | Was | Now |
| --- | --- | --- |
| Country names on maps | A second typeface, placed from the middle of a bounding box, some in the wrong country | One label type with flags, placed by hand once in `COUNTRY_ANCHORS`. Hidden when they do not fit |
| Actor and diplomacy maps | No names at all | The same names and flags as every other map |
| Map markers | Squares, diamonds and letters | One icon set, shared by maps, keys, routes and charts |
| Sides in ledgers | Text only in losses, launches, strikes, claim checks and the Web of Lies | Flag and name |
| "USD 104.28/bbl", "534k bpd" | Mixed notations | "$104.28 a barrel", "534,000 barrels a day", at display time only |
| 2026 economic snapshot | Seven similar lines | "Iran's year, month by month": growth, oil to China, buying power and the rial on one calendar, with sanctions steps and the blockade under them, then Iran against its neighbors one measure at a time |
| Economic exposure and transport alternatives | Unnamed lines | "Ways around the strait": flags at each stop and one plain sentence on whether the route works |
| Secondary sanctions | Legal definitions | "How 47 years of sanctions differ from five months of these", with its limits stated |

Exceptions to know: on growth forecasts alone Qatar, Kuwait and Bahrain were hit harder than Iran, and the page says so. The record does not separate the effect of sanctions from the naval blockade and the war, and the page says so. The economy page now also reads `analysis.sanctions_network`, which the sanctions page already used. No record, schema or release rule was changed.

## Accounts on record without an award

The owner asked for Eugene Chinemerem Uguru and Zaharadeen Suleiman to be named. The Web of Lies page listed only award holders and their amplifiers, so an account with fewer than six checked claims was in the data but not on the page. `WebOfLiesPage` in `js/public-ia.js` now has an "On record, no award" section. It lists every such account by the same rule, newest claim first, with no title, tag or rank. Six accounts already in the record were hidden for the same reason and now show too: Iran Military Update, Brian Krassenstein, Ed Krassenstein, INN Iran National News, USA ARMY NEWS and Times of Iran News. `tests/browser-public-ia-smoke.js` checks the section.
