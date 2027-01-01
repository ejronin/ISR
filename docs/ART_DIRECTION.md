# Art direction

The owner approved this direction in December 2026. The name of the identity is **In Brackets**: the Guide puts a claim in brackets until the evidence closes them.

## The voice

A documentary, told in order. Each page answers one question a reader would ask aloud, then shows the proof.

1. **Plain sentence first.** Every picture opens with "What this means": two or three short sentences a tired reader understands. The technical detail follows.
2. **Then the picture.** One mark is one record, and the reader can count them.
3. **Then the source.** A mark opens the record behind it, and the record opens its sources.

Time runs forward. The war begins with what led to it: the January 30 warning over the strait, the February 3 tanker threat and carrier approach, the February 16 and 17 closure, the U.S. warning, and only then February 28. The owner's words: "we did not attack with nothing happening before hand." The order of events is shown; a cause is stated only where the record states one.

## Color has a job

| Token | Means |
| --- | --- |
| `--met`, `--text-primary` (ink) | Structure, controls, things that happened |
| `--accent-blue`, `--record-wash` (petrol) | The record: what the evidence shows |
| `--statement`, `--statement-text`, `--statement-wash` (rose) | What somebody said |
| `--note` (yellow) | The Guide's own voice, and the place or choice the reader is on |

No party owns a color. A state is a word plus a shape, so it survives without color. `--met` turns pale in the dark theme; text on it uses `var(--canvas)`. The theme follows the device.

Type: Guide Gothic for the interface, Guide Roman for the Guide's own sentences. Corners are square. Rules and space group things; boxes are for the one thing the reader has opened.

## Telling the truth with a picture

- **None on record is not zero.** Write "None on record", "Not settled" or a question mark.
- **Counts that do not belong together get separate scales.** Two sides, two periods or two methods never share a bar.
- **"More than" has no exact end.** Say it in the label.
- **An unknown share stays visible,** hatched and named, at its real size.
- **A type total and a list of records look different,** because one may contain the other.
- **A date is as wide as its doubt.**
- **What the Guide worked out itself is marked,** with the page it relied on. This covers the origin of an outlet. Private people are never placed on a map.
- Charts and maps hold still. Every picture has the same facts in text beside it.

## The pictures

All are in `StoryVisual`, `js/public-ia.js`, unless another file is named. Reuse one before drawing another.

| Question | Picture | Function |
| --- | --- | --- |
| What came before the war? | Days down the page, one column each for Iran, the United States, and talks | `runUp` |
| How far was the claim from the evidence? | A solid evidence line; statements stand above it by how far they strayed. Under it, every story in date order, said against shown | `claimDrift` in `src/public-reader-layer.js` |
| What did each side fire? | One divided bar per side, each with its own scale | `launchCounts` |
| What happened to the weapons? | A choice of results; each opens where, what, and the loss record | `outcomes` |
| What was lost? | Tiles by type; a tile opens its record | `lossTiles` |
| Who started the story, who carried it, from where? | A choice of sources, a connector map, and a list by country | `wolReach` |
| Who told each story, and who passed it on? | One row per story: the claim, each handover with its date and account, and what the record says beside it | `handoverStories`, `handoverBoard` |
| Who earned contempt? | The Bullshitter Awards | `awardCeremony` |

## Shared parts

The last block of `css/public-shell.css`, "Whole-site pass", styles these for every page. Use them before writing a new class.

| Part | Look |
| --- | --- |
| A group of facts | A rule above, open below. A frame or fill belongs to a control, a claim or the record |
| Something that opens | A square with + beside its words; yellow with − when open |
| Steps in order | Numbered squares joined by a line, the date beside each |
| Then and now | The earlier position in brackets, the later one on the record color |
| A goal | One square: full is met, half is partly met or failing, crossed is failed or dropped, dashed is open |
| A claim check | The claim in brackets, the finding beside it, and one square per claim in the count at the top |

Labels are sentence case and 14 pixels or larger. A link to a record shows its headline and date (`recordHeadline`); its number stays in the evidence panel.

## The Bullshitter Awards

The one place the Guide sneers. The owner asked for "a sarcastic joke backed by factual evidence", "contemptuous", "condescending but earned". Each winner has a trophy modeled in 3D: a steaming pile, on a plinth, with a prop from that winner's own cited story. A golden bull presides. One fly stands for two documented incidents.

A joke uses only what its cited incident records, and mocks the claim or the count, never a person's body, family, faith or origin. A new winner needs a line in `AWARD_JABS` with the incident it rests on; without one the award shows the count alone. Its trophy is a line in `AWARD_PROPS` and a picture in the `AWARD_ART` block. To model a prop, add it to `prototypes/site-r3/trophy/trophy.py`, render it with Blender, and let `pack.py` write the block. The release has a fixed file list, so the pictures live inside `js/public-ia.js`.

The flies, and the trophy that spins when pressed, are the only decorative motion on the site. They stop when the device asks for less motion.

## Maps, icons, flags, money and sides

One way to do each of these, everywhere. Extend the shared part instead of drawing a new one.

- **Maps.** Every map uses the same land, the same label type and the same opening logic (the first marked view button is the view you see). Country names come from `COUNTRY_ANCHORS` in `js/public-ia.js`, with the flag before the name. A name stays in its country, or beside a small one on its open side. If it does not fit, it is hidden, never moved into a neighbor.
- **Icons.** `ICONS` is the only icon set. Markers, keys, route strips and charts draw from it. A marker is one round badge with one icon. A base keeps the building icon and shows its state by color.
- **Sides.** `sideTag` names a side: flag, then name. Use it in every ledger and column. Civilian shipping has the ship icon. A side the record does not classify has no flag, and a group of states has no single flag.
- **Money and oil.** `readableUnits` writes "$104.28 a barrel", "$80 million" and "534,000 barrels a day" at display time. Forecast changes are "points". The data is not changed, and words inside quotation marks stay as they were said.
- **Iran's economy.** Down always means worse for Iran. Each bar is measured against that country's own starting point. Say where Iran is not the worst hit (growth forecasts), and say that the record does not split the effect of sanctions from the blockade and the war. Figures in `PRESSURE_FACTS` are drawn only while the cited record still contains them.
