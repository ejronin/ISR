"""Add this pass to a copy of the In Brackets design system: colors, stylesheet, component previews.

python scripts/export_design_system.py FOLDER   (the folder that holds tokens.json and components/)
Safe to run again. Text files (README.md, design-system.json) are edited by hand.
"""
import json, re, sys
from pathlib import Path
import build as B
import figures as F

OUT = Path(sys.argv[1])
T = json.loads((B.ROOT / "tokens/tokens.json").read_text("utf-8"))
START, END = "/* Second pass, start */", "/* Second pass, end */"

tokens = json.loads((OUT / "tokens.json").read_text("utf-8"))
have = {t["name"]: t for t in tokens["color"]["tokens"]}
for name, usage in T["roles"].items():
    value = {k: T["palettes"]["brackets"][k][name] for k in ("paper", "night")}
    if name in have: assert have[name]["value"] == value, name; have[name]["usage"] = usage
    else: tokens["color"]["tokens"].append(dict(name=name, value=value, usage=usage))
tokens["version"] = 2
(OUT / "tokens.json").write_text(json.dumps(tokens, ensure_ascii=False, indent=1) + "\n", "utf-8", newline="\n")

# The rules sit inside .second, so they cannot change the first-pass components.
css = (B.ROOT / "css/archive.css").read_text("utf-8")
css = "\n".join(l for l in css.splitlines() if ":root[data-theme" not in l and ":root:not([data-theme" not in l and not l.startswith(("html {", "body {")))
sizes = re.search(r":root \{ color-scheme: light dark; (.*?) \}", (B.ROOT / "css/tokens.css").read_text("utf-8"))[1]
sizes = re.sub(r"--gothic:.*?;|--roman:.*?;", "", sizes)
block = f'{START}\n.second {{ {sizes} font: 400 1rem/1.5 var(--gothic); color: var(--ink); }}\n.second {{\n{css}\n}}\n[data-theme="night"] .second :is(.hl, .slip a, .folders a, .crumbs a) {{ background-image: linear-gradient(#6b5c1c, #6b5c1c); }}\n{END}\n'
bundle = (OUT / "components/bundle.css").read_text("utf-8")
bundle = re.sub(re.escape(START) + r".*?" + re.escape(END) + r"\n?", "", bundle, flags=re.S).rstrip("\n") + "\n"
(OUT / "components/bundle.css").write_text(bundle + block, "utf-8", newline="\n")

HATCH = '<svg class="vh" aria-hidden="true"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="hatch-line" d="M0 0V7"/></pattern></defs></svg>'
dead = lambda h: re.sub(r'href="(?!#)[^"]*"', 'href="#"', h)


def card(name, group, height, about, body, style=""):
    d = OUT / "components" / name; d.mkdir(exist_ok=True)
    (d / "README.md").write_text(f"# {name}\n\n{about}\n", "utf-8", newline="\n")
    (d / "preview.html").write_text(f'<!-- @dsCard group="{group}" height={height} -->\n<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{name}</title><style>body{{margin:0;padding:24px;background:var(--ground)}}{style}</style></head><body><div class="second">{HATCH}{dead(body)}</div></body></html>\n', "utf-8", newline="\n")


I, D = B.ICON, B.BY_ID
B.timeline(); B.document(D["2/2/01"])
page = B.OUT["doc/2-2-01.html"]; when = B.OUT["timeline.html"]
card("Spine", "Navigation", 560, "The four places, on the edge of the page. It moves to the bottom of the screen below 48rem. The current place is yellow. The plate repeats the shelf mark and is hidden from screen readers.",
     f'<nav class="spine" aria-label="Main"><a class="home" href="#" aria-label="Start">{B.MARK}</a><ul>' + "".join(f'<li><a href="#"{" aria-current=page" if n == "Find" else ""}>{I[i]}{n}</a></li>' for i, n in (("contents", "Contents"), ("find", "Find"), ("time", "Timeline"), ("money", "Accounts"))) + '</ul><p class="plate" aria-hidden="true"><span>NL</span><span>Find</span></p></nav>', ".second .spine{position:relative;height:512px;width:104px}")
card("Slip", "Evidence", 470, "One document in a list: shelf mark, date, title, what it says, who wrote it, where it is held, and its standing. Use it for every list of documents. The examples are invented.",
     f'<div class="searchbox big">{I["find"]}<input class="field" type="search" aria-label="Search" value="boxes"></div><ol class="slips" style="margin-top:24px">{B.slip(D["2/2/01"], level=3)}{B.slip(D["3/3/01"], level=3)}</ol>')
read = re.search(r'<div class="read" data-read>.*?(?=<div class="para"><p class="text">Please|<h2>A request)', page, re.S)[0] + "</div>"
card("MarginNotes", "Reading", 540, "A transcript with the Guide’s notes beside the words they explain. Dotted with a question mark is an uncertain reading. Hatched is lost, and says how much. Notes fold under the paragraph below 64rem.", read)
marks = "".join(f'<li>{F.strip(D[i]).replace("strip", "one")}<span>{t}</span></li>' for i, t in (("2/2/01", "An exact day, disputed"), ("6/2/01", "Some time from 1971 to 1974"), ("5/1/01", "Some time from 1971 to 1973")))
card("DateDoubt", "Evidence", 190, "How sure a date is. One stroke is an exact day. Brackets are as wide as the doubt. Never fill in a day that the source does not give, and list undated documents apart.", f'<ul class="dates">{marks}</ul>', ".dates{display:grid;gap:12px}.dates li{display:grid;grid-template-columns:minmax(0,560px) auto;gap:24px;align-items:center}")
card("MoneyOverTime", "Charts", 470, "A monthly price. The dash is the end of the month and the bar is its range. Months with no figure are hatched and named, and nothing is joined across them. Put the meaning in one sentence above, and the table below. Figures are invented.",
     f'<p class="meaning">One port mark cost three times as much at the end of 1979 as in January 1971.</p><figure>{F.exchange(B.M)}</figure>')
card("IncomeAndSpending", "Charts", 450, "Two amounts for each year with the balance below. Brackets mark a year that ended short. An earlier, disputed figure stays visible as a mark. Figures are invented.", f'<figure>{F.budget(B.M)}</figure>')
card("BuyingPower", "Charts", 330, "What the same money still buys. The dashed box is the starting year, so the empty part is what was lost. Figures are invented.", f'<figure>{F.buying(B.M)}</figure>')
print("exported")
