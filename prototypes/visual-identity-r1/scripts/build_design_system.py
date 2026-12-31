"""Export the brand book as files for a design-system viewer: build_design_system.py OUT. Everything is derived from this folder."""
import json, re, shutil, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; OUT = Path(sys.argv[1]) / "project"
T = json.loads((ROOT / "tokens/tokens.json").read_text(encoding="utf-8")); rd = lambda p: (ROOT / p).read_text(encoding="utf-8")
def put(p, s): f = OUT / p; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(s, encoding="utf-8", newline="\n")
px = lambda r: f"{float(r[:-3]) * 16:g}px"; top = lambda s: re.findall(r"([\d.]+rem)\)?$", s)[0]
fonts = [{"family": f["family"], "file": "fonts/" + f["file"], "weight": str(f["weight"]), "style": f["style"]} for f in json.loads(rd("fonts/manifest.json"))]
styles = [{"name": s["name"], "family": s["family"], "fontSize": px(top(s["size"])), "lineHeight": float(s["line"]), "fontWeight": s["weight"], "usage": s["role"] + (" Largest size; it shrinks on small screens." if "clamp" in s["size"] else ""), "sample": {"finding": "What is known", "title": "Where it stands", "heading": "Shelf ledger, March", "reading": "The van came twice. By my count fifty-five boxes are now in the annexe."}.get(s["name"], "Source: transfer ledger, line 7")} for s in T["type"]["scale"]]
use = ["Inside labels.", "Between an icon and its word.", "Inside fields.", "Between paragraphs and controls.", "Between related groups.", "Panel padding.", "Between a page heading and its first section.", "Between sections.", "Below the last section."]
tok = {"name": "In Brackets", "version": 1,
  "color": {"themes": [{"id": "paper", "name": "Paper"}, {"id": "night", "name": "Night"}], "tokens": [{"name": c["name"], "value": {"paper": c["paper"], "night": c["night"]}, "usage": c["role"]} for c in T["color"]]},
  "type": {"fonts": fonts, "families": {"gothic": T["type"]["gothic"], "roman": T["type"]["roman"]}, "groups": [{"name": "Guide Gothic", "family": "gothic", "styles": [s for s in styles if s["family"] == "gothic"]}, {"name": "Guide Roman", "family": "roman", "styles": [s for s in styles if s["family"] == "roman"]}]},
  "spacing": {"tokens": [{"name": f"space-{k}", "value": px(v), "usage": use[int(k) - 1]} for k, v in T["space"].items()] + [{"name": "grid-index", "value": px(T["grid"]["index"]), "usage": "Page index column."}, {"name": "grid-measure", "value": px(T["grid"]["measure"]), "usage": "Longest reading line."}, {"name": "grid-margin", "value": px(T["grid"]["margin"]), "usage": "Source notes beside the text."}, {"name": "target", "value": px(T["shape"]["target"]), "usage": "Smallest height of a control."}]},
  "radius": {"tokens": [{"name": "radius", "value": "0", "usage": "Everything is square-cornered, like the brackets."}]}}
put("tokens.json", json.dumps(tok, indent=1, ensure_ascii=False) + "\n")
extra = ":root{--gothic:var(--font-gothic);--roman:var(--font-roman);" + "".join(f"--size-{s['name']}:{s['size']};--line-{s['name']}:{s['line']};" for s in T["type"]["scale"]) + f"--grid-gutter:{T['grid']['gutter']};--bracket:{T['shape']['bracket']};" + "".join(f"--motion-{k}:{v};" for k, v in T["motion"].items()) + "}\n"
css = re.sub(r"^html \{.*?\}\n", "", rd("css/guide.css"), flags=re.M).replace('data-theme="dark"', 'data-theme="night"'); css = re.sub(r"@media \(prefers-color-scheme: dark\).*\n", "", css)
put("components/bundle.css", "/* Same rules as css/guide.css in the repository, plus the sizes and timings the token list cannot hold. */\n" + extra + "body { color: var(--ink); background: var(--ground); }\n" + css)
for f in (ROOT / "fonts").iterdir(): (OUT / "fonts").mkdir(parents=True, exist_ok=True); shutil.copy(f, OUT / "fonts" / f.name)
paper = {c["name"]: c["paper"] for c in T["color"]}; solid = lambda s: re.sub(r"var\(--([\w-]+)\)", lambda m: paper[m[1]], s).replace("currentColor", paper["ink"])
for g, files in {"Logo": [p for p in (ROOT / "logo").glob("*.svg") if "live" not in p.name], "Icons": list((ROOT / "icons").glob("*.svg")), "Charts": [ROOT / f"charts/{n}.svg" for n in ("register-mid", "calendar-narrow", "intervals-narrow")]}.items():
    for p in files:
        s = solid(p.read_text(encoding="utf-8"))
        if g == "Charts":
            rules = f".label{{font:400 15px sans-serif;fill:{paper['quiet']}}}.strong{{font-weight:600;fill:{paper['ink']}}}.step-1{{fill:{paper['record']};fill-opacity:.16}}.step-2{{fill:{paper['record']};fill-opacity:.36}}.step-3{{fill:{paper['record']};fill-opacity:.86}}.step-4{{fill:{paper['met']}}}"
            s = s.replace("<defs>", f"<style>{rules}</style><defs>", 1)
        put(f"assets/{g}/{p.name}", s)
put("assets/Logo/README.md", "# Logo\n\nUse the paper files on light grounds and the night files on dark ones. `mark-one-ink` is for single-color print. `favicon` is drawn heavier for 16 pixels.\n")
put("assets/Icons/README.md", "# Icons\n\nInk is #0c2830. State icons use their own colors and always sit beside the state's word. Drawn on a 24-pixel grid.\n")
put("assets/Charts/README.md", "# Charts\n\nThe register and calendar show counts of the Guide's own entries. The interval chart is invented. Regenerate them from the repository rather than redrawing.\n")
site = rd("site.html"); ic = lambda n: rd(f"icons/{n}.svg").strip()
def card(name, group, h, body, guide): put(f"components/{name}/preview.html", f'<!-- @dsCard group="{group}" height={h} -->\n<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{name}</title><style>body{{padding:24px;background:var(--ground)}}</style></head><body>{body}</body></html>\n'); put(f"components/{name}/README.md", f"# {name}\n\n{guide}\n")
st = {"supported": "Supported", "partial": "Partially supported", "disputed": "Disputed", "unverified": "Unverified", "none-recorded": "None recorded", "zero": "Zero reported", "not-reviewed": "Not yet reviewed"}
card("Lockup", "Brand", 150, f'<style>.lockup{{height:88px;width:auto}}</style>{rd("logo/lockup-live.svg")}', "The mark and the name, taking their color from the theme. Keep two bracket thicknesses clear on every side. Never recolor or separate the halves.")
card("StateLabel", "Evidence", 210, '<style>ul{display:flex;flex-wrap:wrap;gap:20px 32px}</style><ul>' + "".join(f'<li><span class="state">{ic("state-" + k)}{v}</span></li>' for k, v in st.items()) + "</ul>", "A word and a shape that say how much is known. Print the site's own wording; the shape supports it. None recorded is not zero, and disputed figures are never averaged.")
i = site.index('<div class="meet"', site.index('id="claim-checks"')); j = site.index("</section>", i)
card("StatementAndRecord", "Evidence", 420, "<style>.wide{display:block}</style>" + re.sub(r"</?h2[^>]*>", lambda m: "<h2 class=\"h3\">" if m[0][1] != "/" else "</h2>", site[i:j]), "What was said, beside what the record shows, with the finding below. Set `data-state` to supported, partial, disputed, unverified or none-recorded. The consumer supplies the quotation, speaker, date, record and reason.")
card("BracketLink", "Navigation", 110, '<style>ul{display:flex;gap:40px;padding-left:12px}</style><ul><li><a class="bk" href="#" aria-current="page">Timeline</a></li><li><a class="bk" href="#">Archive</a></li><li><a class="bk" href="#">Methodology</a></li></ul>', "The navigation link. Brackets close around it on hover, on keyboard focus and for the current page. The text never moves.")
card("Controls", "Navigation", 130, f'<style>div.r{{display:flex;flex-wrap:wrap;gap:16px;align-items:center}}</style><div class="r"><a class="button solid" href="#">Search the archive</a><button class="button" type="button">{ic("contents")}Contents</button><div class="find">{ic("find")}<input type="search" aria-label="Find a page" placeholder="Find a page"></div></div>', "Buttons and the find field. At least 44 pixels tall, square corners, a visible border. One solid button in a view at most.")
r = re.search(r'<ul class="results".*?</ul>', site, re.S)[0]; rows = re.findall(r"<li .*?</li>", r, re.S)[:3]
card("RecordRow", "Evidence", 330, f'<ul class="results">{"".join(rows)}</ul>', "One line in the archive: date, kind and number, what it says, who says so, and its state. The examples are invented. The whole row is one link.")
put("components/Cover/preview.html", '''<!-- @dsCard height=288 -->
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Cover</title><style>
body{margin:0;background:var(--ground)}.c{position:relative;width:960px;height:288px;overflow:hidden}.c svg{position:absolute;inset:0;width:960px;height:288px;max-width:none}
.s{fill:var(--statement)}.r{fill:var(--record)}.m{fill:var(--met)}.w{fill:var(--record-wash)}
.t{position:absolute;left:32px;bottom:28px;max-width:440px}.n{font:600 96px/.95 var(--font-gothic);letter-spacing:-.03em;color:var(--ink)}.g{margin-top:12px;font:400 14px/1.4 var(--font-gothic);color:var(--quiet)}
</style></head><body><div class="c">
<!-- blocks: statement, record, met, record-wash; 48px strokes (space-7)
     arrangement: the mark itself, enlarged until it bleeds off the top and right
     pattern: a literal motif, the interlocking citation brackets, because "one bracket, two inks" is the system
     radius: 0 -->
<svg viewBox="0 0 960 288" aria-hidden="true"><path class="w" d="M480 0H960V288H480Z"/><path class="s" d="M528 -48H912V48H624V192H720V288H528Z"/><path class="r" d="M720 96H1008V288H816V192H864V192H720Z"/><path class="m" d="M720 192H816V288H720Z"/></svg>
<div class="t"><div class="n">In Brackets</div><div class="g">The design system of The 2026 Iran War Guide</div></div></div></body></html>
''')
con = {(k["use"], k["theme"]): k for k in json.loads(rd("tokens/contrast.json"))}
put("README.md", f"""# In Brackets

The design system of The 2026 Iran War Guide, a public historical record of what was said and what the documents show. Release candidate r1. The identity, the fonts and the device-led theme are approved.

## The idea

Two inks. **Rose is a statement**: what somebody said. **Petrol is the record**: documents, sources, observed values. Each ink is one half of a citation bracket. Where the halves overlap the ink turns dark. Locked together they make a G, for Guide. Pulled apart they show how much is known.

## Rules that carry meaning

- Color says whose voice it is, never whether it is good or bad. No party to the war owns a color, and there is no red and green pair.
- A state is always a word and a shape together.
- None recorded is not zero. Empty brackets mean the period was reviewed and nothing was found. Hatching means nobody has looked, or the period is still open. Zero is a printed 0.
- Disputed figures are both shown. Never average them.

## Type

**Guide Gothic** is the Guide speaking: headings, menus, labels, charts. **Guide Roman** is what the Guide quotes or explains at length. One `finding` per page, written as a sentence that answers the page's question. Reading lines stop at `grid-measure`. Nothing is set below `note`.

## Color

Text is `ink`, or `quiet` for source lines. Links, focus rings and observed values are `record`. `statement` is a flat fill only; use `statement-text` for words and thin lines. `rule` divides and never outlines a control; `control` does that. All {len(con)} measured pairs meet WCAG AA in both themes; body text is {con[("Body text on the page", "paper")]["ratio"]:.1f} to 1 on paper and {con[("Body text on the page", "night")]["ratio"]:.1f} to 1 at night.

## Paper and night

The page follows the reader's device and changes with it. The button makes an exception, and choosing the device's theme again removes it.

## Layout

Index, reading column, margin for sources. The margin folds under the text below 1280 pixels and the index becomes a Contents dialog below 1024. Entries are divided by rules. A panel appears only where a statement meets a record.

## Motion

One beat is 120 ms. Hover and focus take one or two beats, a claim changing state takes four, and the logo closes in 960 ms once per visit. Easing is `{T["motion"]["settle"]}`, with no bounce. Charts, maps, names and casualty figures never animate. With reduced motion everything is shown at once.

## Pictures

Pictures are evidence. Show them whole, in their own color, with a date, a source and what they cannot show. No tinting, backgrounds, stock or generated images.

## Charts and maps

One question for each chart, one scale for each panel, and a table behind it. Join points only when they measure the same thing. Hatch a month with no figure; print zero as 0. Maps carry countries, seas, capitals and a stated figure, never sites, routes or events.

## Words

Write "None recorded", not 0. Write "One ledger says 18, another says 55", not "about 36". Write "said", not "admitted" or "claimed". Sentence case everywhere.

## Fonts and licenses

Guide Gothic is a renamed subset of Source Sans Pro and Guide Roman of STIX General, both under the SIL Open Font License 1.1. The license files are in `fonts/`.
""")
print("design system files:", sum(1 for f in OUT.rglob("*") if f.is_file()))
