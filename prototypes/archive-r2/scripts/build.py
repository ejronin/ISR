"""Build every page of the second-pass candidate from data/, tokens/ and the review text below.

Run: python scripts/build.py [--check]
"""
import json, re, sys
from html import escape as e
from pathlib import Path
import figures as F

ROOT = Path(__file__).resolve().parent.parent
A = json.loads((ROOT / "data/archive.json").read_text("utf-8"))
M = json.loads((ROOT / "data/accounts.json").read_text("utf-8"))
MEASURED = json.loads((ROOT / "tokens/measured.json").read_text("utf-8"))
CHANGES = json.loads((ROOT / "data/changes.json").read_text("utf-8"))
AUDIT = json.loads((ROOT / "data/audit.json").read_text("utf-8")) if (ROOT / "data/audit.json").exists() else None
R1 = ROOT.parent / "visual-identity-r1"
DOCS, STATE = A["documents"], F.STATE
BY_ID = {d["id"]: d for d in DOCS}
FOLDER = {f["id"]: (s, f) for s in A["series"] for f in s["folders"]}
strip = lambda svg: re.sub(r' xmlns="[^"]*"', "", svg.strip())
ICON = {p.stem: strip(p.read_text("utf-8")) for p in (R1 / "icons").glob("*.svg")}
ICON["money"] = ICON["find"].split("<path")[0] + '<path d="M4 20V4M4 20H21M8 16V11M13 16V7M18 16V13"/></svg>'
ICON["time"] = ICON["find"].split("<path")[0] + '<path d="M3 12H21M7 8V16M13 7H11V17H13M17 7H19V17H17"/></svg>'
MARK = strip((R1 / "logo/mark-live.svg").read_text("utf-8"))
glyph = lambda s: ICON[f"state-{s}"].replace("state-glyph", "glyph")
state = lambda s: f'<span class="state">{glyph(s)}{STATE[s]}</span>'
num = lambda v: f"{v:,}"
WORD = "none one two three four five six seven eight nine".split()
OUT = {}


def shell(path, title, body, plate, here="", root="", js=True):
    link = lambda key, href, icon, name: f'<li><a href="{root}{href}"{" aria-current=" + chr(34) + "page" + chr(34) if here == key else ""}{" data-contents" if key == "contents" else ""}>{ICON[icon]}{name}</a></li>'
    OUT[path] = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · Northmoor Library sample</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'">
<link rel="stylesheet" href="{root}css/tokens.css">
<link rel="stylesheet" href="{root}css/archive.css">
<script src="{root}js/index.js" defer></script>
<script src="{root}js/archive.js" defer></script>
</head>
<body data-root="{root}">
<a class="skip" href="#main">Skip to the page</a>
<svg class="vh" aria-hidden="true"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="hatch-line" d="M0 0V7"/></pattern></defs></svg>
<nav class="spine" aria-label="Main">
<a class="home" href="{root}index.html" aria-label="Review start page">{MARK}</a>
<ul>{link("contents", "contents.html", "contents", "Contents")}{link("find", "find.html", "find", "Find")}{link("time", "timeline.html", "time", "Timeline")}{link("money", "accounts.html", "money", "Accounts")}</ul>
<p class="plate" aria-hidden="true">{"".join(f"<span>{e(p)}</span>" for p in plate)}</p>
</nav>
<div class="page">
<header class="bar"><a class="name" href="{root}find.html">Northmoor Library</a><span class="sample">Sample archive. Everything in it is invented.</span>
{"" if here == "find" else f'<form action="{root}find.html" role="search"><div class="searchbox">{ICON["find"]}<label class="vh" for="q-bar">Search the archive</label><input class="field" id="q-bar" type="search" name="q" placeholder="Search the archive"></div></form>'}
<button class="btn" type="button" data-theme-button hidden></button></header>
<main id="main" tabindex="-1">
{body}
</main>
<footer class="foot"><span>Design candidate, second pass. Not the live site.</span><a href="{root}index.html">Review start page</a><a href="{root}audit.html">What was wrong before</a><a href="{root}changes.html">Change matrix</a><a href="{root}palettes.html">Colors compared</a></footer>
</div>
</body>
</html>
"""


def slip(d, root="", level=2, anchor="", strip=False):
    s, f = FOLDER[d["folder"]]
    extra = " and ".join(c.lower() for c in d["copies"])
    return (f'<li class="slip"{f" id={chr(34)}{anchor}{chr(34)}" if anchor else ""} data-id="{d["id"]}"><p class="where">{d["id"]}<span>{e(d["when"])}</span></p>'
            f'<div><h{level}><a href="{root}doc/{d["id"].replace("/", "-")}.html">{e(d["title"])}</a></h{level}><p class="says">{e(d["says"])}</p>'
            f'<p class="from">{e(d["kind"])}. By: {e(d["by"])}. Held: {extra}. In: {e(s["name"])}, {e(f["name"])}.</p></div>{state(d["state"])}{F.strip(d) if strip else ""}</li>')


def find():
    kinds = sorted({d["kind"] for d in DOCS}); states = [s for s in STATE if any(d["state"] == s for d in DOCS)]
    tick = lambda name, value, label, n: f'<label class="tick"><input type="checkbox" name="{name}" value="{e(value)}"><span>{label}</span><span class="n">{n}</span></label>'
    per = [sum(1 for d in DOCS if d["first"] and int(d["first"][:4]) <= y <= int(d["last"][:4])) for y in range(1971, 1980)]
    bars = "".join(f'<rect class="on" data-year="{1971+i}" x="{i*20+1}" y="{40-v*3}" width="17" height="{v*3}"/>' for i, v in enumerate(per))
    years = lambda pick: "".join(f'<option{" selected" if y == pick else ""}>{y}</option>' for y in range(1971, 1980))
    filters = f"""<fieldset><legend>How far it is supported</legend>{"".join(tick("state", s, f'<span class="state">{glyph(s)}{STATE[s]}</span>', sum(d["state"] == s for d in DOCS)) for s in states)}</fieldset>
<fieldset><legend>Part of the archive</legend>{"".join(tick("series", str(s["id"]), f'{s["id"]} {e(s["name"])}', sum(d["series"] == s["id"] for d in DOCS)) for s in A["series"])}</fieldset>
<fieldset><legend>Years</legend><svg class="yearbars" viewBox="0 0 180 40" preserveAspectRatio="none" aria-hidden="true">{bars}</svg><div class="years"><label><span class="vh">First year</span><select class="field" name="from">{years(1971)}</select></label><span>to</span><label><span class="vh">Last year</span><select class="field" name="to">{years(1979)}</select></label></div></fieldset>
<fieldset><legend>Kind of document</legend>{"".join(tick("kind", k, e(k), sum(d["kind"] == k for d in DOCS)) for k in kinds)}</fieldset>"""
    order = sorted(DOCS, key=lambda d: (d["series"], d["folder"], d["id"]))
    body = f"""<h1>Find a document</h1>
<form data-find role="search" action="find.html"><div class="searchbox big">{ICON["find"]}<label class="vh" for="q">Search titles, people and text</label><input class="field" id="q" type="search" name="q" placeholder="Try “boxes” or “opening hours”" autocomplete="off"></div>
<div class="find"><div class="filters" data-filters>{filters}</div>
<div><div class="tally"><span class="count" data-count role="status">{len(DOCS)} documents</span><span class="row"><button class="btn open-filters" type="button" data-open-filters hidden>{ICON["contents"]}Filters</button><label>Order <select class="field" name="order"><option value="shelf">On the shelf</option><option value="best">Best match</option><option value="date">Oldest first</option></select></label></span></div>
<div class="chips" data-chips></div><ol class="slips" data-slips>{"".join(slip(d) for d in order)}</ol>
<div class="nothing" data-nothing hidden><h2>No document matches</h2><p data-near></p><p><button class="btn solid" type="button" data-clear>Clear the search and filters</button></p></div></div></div></form>"""
    shell("find.html", "Find a document", body, ["NL", "Find"], "find")


def contents():
    def folder(f):
        if f["empty"]: return f'<li class="empty"><a href="find.html?folder={f["id"]}">{e(f["name"])}</a><span class="n">{STATE[f["empty"]].lower()}</span></li>'
        return f'<li><a href="find.html?folder={f["id"]}">{e(f["name"])}</a><span class="n">{f["count"]}</span></li>'
    groups = "".join(f'<section><h2><b>{s["id"]}</b>{e(s["name"])}</h2><ul class="folders">{"".join(folder(f) for f in s["folders"])}</ul></section>' for s in A["series"])
    shell("contents.html", "Contents", f'<h1>Contents</h1><p class="lede">Six parts and 27 folders. A number is how many documents a folder holds. “None recorded” means the folder was opened and is empty. “Not reviewed” means nobody has opened it yet.</p><div class="sec"></div><div class="contents-list" data-contents-list>{groups}</div>', ["NL", "All"], "contents")


def marked(t):
    t = e(t)
    t = re.sub(r"\[\[lost:(.*?)\]\]", r'<span class="lost"><span>\1 cannot be read</span></span>', t)
    t = re.sub(r"\[\[read:(.*?)\]\]", r'<span class="unsure">\1<span class="vh"> (uncertain reading)</span></span>', t)
    return re.sub(r"\{(\d)\}", r'<a class="ref" href="#note-\1" id="ref-\1" aria-label="Note \1">\1</a>', t)


def document(d):
    s, f = FOLDER[d["folder"]]; name = d["id"].replace("/", "-")
    precision = dict(day="Exact day", month="Known to the month", year="Known to the year", range="Some time in this span", undated="No date found")[d["precision"]]
    chain = "".join(f'<li{" class=gap" if a == "Checked" and d["state"] == "not-reviewed" else ""}><b>{a}</b><span>{e(b)}</span><span class="quiet">{e(c)}</span></li>' for a, b, c in d["custody"])
    text = ""
    for p in d["body"]:
        if p.startswith("# "): text += f"<h2>{e(p[2:])}</h2>"; continue
        notes = "".join(f'<aside class="margin" id="note-{i}" aria-label="Note {i}"><b>Note {i}</b>{e(d["notes"][int(i)-1])}</aside>' for i in re.findall(r"\{(\d)\}", p))
        text += f'<div class="para"><p class="text">{marked(p)}</p>{notes}</div>'
    if not d["full"]:
        about = "Nobody has read this item yet, so there is no transcript." if d["state"] == "not-reviewed" else "This sample shows the catalogue summary. A full transcript would go here."
        text = f'<div class="para"><p class="text">{e(d["says"])}</p><aside class="margin"><b>From the catalogue</b>{about}</aside></div>'
    other = ""
    if d["other"]:
        o = d["other"]; where = f' <a class="hl" href="{o["b_id"].replace("/", "-")}.html">Open {o["b_id"]}</a>' if o["b_id"] else ""
        other = f'<section class="sec"><h2>{e(o["question"])}</h2><p>{state("disputed")}</p><div class="versus"><div class="said"><blockquote>“{e(o["a"])}”</blockquote><p class="small">{e(o["a_by"])}</p></div><div class="held"><blockquote>“{e(o["b"])}”</blockquote><p class="small">{e(o["b_by"])}.{where}</p></div></div><p class="guide-says">{e(o["finding"])}</p></section>'
    near = [x for x in DOCS if x["folder"] == d["folder"]]; i = near.index(d)
    turn = "".join(f'<a href="{near[j]["id"].replace("/", "-")}.html"><span>{w} in this folder</span><b>{e(near[j]["title"])}</b></a>' if 0 <= j < len(near) else "<span></span>" for j, w in ((i - 1, "Before this"), (i + 1, "After this")))
    legend = f'<p class="how"><span><span class="unsure">word</span> is an uncertain reading</span><span><span class="lost"><span>text</span></span> cannot be read</span></p>' if d["full"] else ""
    tools = '<div class="tools" data-tools hidden><button class="btn" type="button" data-size="-1" aria-label="Smaller text">A−</button><button class="btn" type="button" data-size="1" aria-label="Larger text">A+</button>' + ('<button class="btn" type="button" data-notes aria-pressed="true">Margin notes</button>' if d["full"] else "") + f'<button class="btn" type="button" data-cite="Northmoor Library (sample), {d["id"]}, “{e(d["title"])}”, {e(d["when"])}">Copy the reference</button><span role="status" data-said></span></div>'
    body = f"""<ol class="crumbs" aria-label="Where you are"><li><a href="../contents.html">Contents</a></li><li><a href="../find.html?series={s["id"]}">{s["id"]} {e(s["name"])}</a></li><li><a href="../find.html?folder={f["id"]}">{e(f["name"])}</a></li></ol>
<article><header class="doc-head"><h1>{e(d["title"])}</h1><dl class="facts"><dt>Shelf</dt><dd>{d["id"]}</dd><dt>Date</dt><dd>{e(d["when"])}<br><span class="quiet small precise">{precision}</span></dd><dt>By</dt><dd>{e(d["by"])}</dd><dt>Form</dt><dd>{e(d["form"])}</dd><dt>Standing</dt><dd>{state(d["state"])}</dd></dl></header>
{tools}
<div class="read" data-read>{text}{legend}</div>
{other}
<section class="sec"><h2>Where this copy came from</h2><ol class="chain">{chain}</ol><p class="source">Held: {e(", ".join(c.lower() for c in d["copies"]))}. All of this history is invented.</p></section>
</article><nav class="sec turn" aria-label="Same folder">{turn}</nav>"""
    shell(f"doc/{name}.html", d["title"], body, ["NL"] + d["id"].split("/"), "", "../")


def timeline():
    dated = [d for d in DOCS if d["first"]]; undated = [d for d in DOCS if not d["first"]]
    groups = ""
    for y in range(1971, 1980):
        mine = sorted((d for d in dated if d["first"].startswith(str(y))), key=lambda d: (d["first"], d["last"]))
        if mine: groups += f'<section data-year-group="{y}"><h2 class="year-head">{y}</h2><ol class="slips">{"".join(slip(d, level=3, anchor="d-" + d["id"].replace("/", "-"), strip=True) for d in mine)}</ol></section>'
    groups += f'<section data-year-group="none"><h2 class="year-head">No date</h2><ol class="slips">{"".join(slip(d, level=3) for d in undated)}</ol></section>'
    demo = lambda p, w, cls="": f'<svg class="figure timeline" viewBox="0 0 {w} 26" aria-hidden="true"><g data-p="{p}" class="{cls}"><path class="ink" d="{F.mark_path(4 if p == "day" else 0, w, p)}"/></g></svg>'
    body = f"""<h1>When each document was written</h1><p class="lede">A solid stroke is an exact day. A pair of brackets is as wide as the doubt: the document was written somewhere between them.</p>
<form class="when-tools" data-when hidden><div><span class="vh" id="py">Year</span><div class="pick-year" role="group" aria-labelledby="py"><button class="btn" type="button" data-year="" aria-pressed="true">All years</button>{"".join(f'<button class="btn" type="button" data-year="{y}" aria-pressed="false">{y}</button>' for y in range(1971, 1980))}</div></div>
<label>Part of the archive<select class="field" name="series"><option value="">All six parts</option>{"".join(f'<option value="{s["id"]}">{e(s["name"])}</option>' for s in A["series"])}</select></label></form>
<figure class="timeline-box"><div data-time>{F.timeline(A)}</div><figcaption><ul class="key hint"><li>{demo("day", 8)}Exact day</li><li>{demo("month", 24)}Between two dates</li><li>{demo("month", 24, "s-disputed")}Disputed</li><li>{demo("month", 24, "s-unverified")}Unverified or not reviewed</li></ul></figcaption></figure>
<ol class="picked" data-picked aria-live="polite" hidden></ol>
<section class="sec by-year"><h2 data-when-count>{len(DOCS)} documents, oldest first</h2><p>{len(dated)} have a date or a span of dates. {len(undated)} have none and are listed last. A gap in the picture means no document in this sample. It does not mean that nothing happened.</p><p class="strip-note">Each strip below runs from the start of 1971 to the end of 1979.</p>{groups}</section>"""
    shell("timeline.html", "Timeline", body, ["NL", "Time"], "time")


def table(caption, head, rows):
    return f'<details class="values"><summary>Show the numbers</summary><div class="scroll" tabindex="0" role="region" aria-label="{e(caption)}"><table><caption>{e(caption)}</caption><thead><tr>{"".join(f"<th scope=col>{h}</th>" for h in head)}</tr></thead><tbody>{"".join("<tr><th scope=row>" + str(r[0]) + "</th>" + "".join(f"<td>{c}</td>" for c in r[1:]) + "</tr>" for r in rows)}</tbody></table></div></details>'


def accounts():
    x, p, y = M["exchange"], M["prices"], M["years"]
    first, last = x[0]["close"], x[-1]["close"]; short = [r["year"] for r in y if r["income"] < r["spent"]]; index = {r["year"]: r["index"] for r in p}
    real = [r["income"] / index[r["year"]] * 100 for r in y]; up, up_real = (y[-1]["income"] / y[0]["income"] - 1) * 100, (real[-1] / real[0] - 1) * 100
    double = next(m["month"] for m in x if m["close"] and m["close"] >= 2 * first)
    chart = lambda f, **k: f'<div class="chart"><div class="broad">{f(M)}</div><div class="thin">{f(M, True)}</div></div>'
    li = lambda cls, t: f'<li><i class="{cls}"></i>{t}</li>'
    body = f"""<h1>Higher prices took most of the library’s new money</h1><p class="lede">Yearly income rose by {up:.0f}% between 1971 and 1979. After price rises, it rose by {up_real:.0f}%. In {WORD[len(short)]} of the nine years the library spent more than it took in.</p>
<div class="figures"><div><b>{last/first:.1f}×</b><p>What foreign money cost at the end of 1979, compared with January 1971.</p></div><div><b>{p[-1]["buys"]:.0f}</b><p>What 100 terns bought in 1979, if they bought 100 in 1971.</p></div><div><b>{len(short)} of 9</b><p>Years in which the library spent more than it took in.</p></div></div>
<section class="sec"><h2>Anything from abroad became three times as dear</h2><p class="meaning">In January 1971 one port mark cost {first:.2f} terns. By December 1979 it cost {last:.2f}. The price had doubled by {F.month_name(double)}.</p>
<figure data-exchange>{chart(F.exchange)}<div class="scrub" data-scrub hidden><label for="month">Month</label><input id="month" type="range" min="0" max="{len(x)-1}" value="{len(x)-1}"><output for="month" data-out></output></div><figcaption><ul class="key">{li("close", "Price at the end of the month")}{li("range", "Highest and lowest in the month")}{li("unknown", "No figures")}</ul></figcaption></figure>
<p class="source">Terns for one port mark. {e(M["sources"]["exchange"])}. The gap is left open, because the pages for May to August 1976 were cut out of the day book.</p>
{table("Terns for one port mark, by month", ["Month", "Lowest", "Highest", "End of month"], [[F.month_name(m["month"])] + ([f"{m[k]:.2f}" for k in ("low", "high", "close")] if m["close"] else ["No figure"] * 3) for m in x])}</section>"""
    body += f"""<section class="sec"><h2>In {WORD[len(short)]} years, spending was higher than income</h2><p class="meaning">The library was short in {", ".join(map(str, short[:-1]))} and {short[-1]}. The worst was {min(y, key=lambda r: r["income"]-r["spent"])["year"]}, when it was {abs(min(r["income"]-r["spent"] for r in y))} terns short.</p>
<figure>{chart(F.budget)}<figcaption><ul class="key">{li("in", "Income")}{li("out", "Spending")}{li("first", "An earlier, disputed figure")}</ul></figcaption></figure>
<p class="source">Terns. {e(M["sources"]["years"])}. Income for 1977 was first printed as 4,310; the auditor changed it to 4,130, which is used here. The 1975 report has two pages missing, and 1979 has not been audited.</p>
{table("Income and spending, in terns", ["Year", "Income", "Spending", "Balance", "Standing"], [[r["year"], num(r["income"]) + (f' (first printed as {num(r["first"])})' if r["first"] else ""), num(r["spent"]), f'{r["income"]-r["spent"]:+,}'.replace("-", "−"), STATE[r["state"]]] for r in y])}</section>
<section class="sec"><h2>The same coins bought half as much</h2><p class="meaning">What cost 100 terns in 1971 cost {p[-1]["index"]:.0f} in 1979. Put the other way, 100 terns had the buying power of {p[-1]["buys"]:.0f}.</p>
<figure>{chart(F.buying)}<figcaption><ul class="key">{li("in", "Buying power that is left")}{li("lostk", "Buying power lost since 1971")}</ul></figcaption></figure>
<p class="source">Worked out from yearly price rises. {e(M["sources"]["prices"])}. Buying power is 100 divided by the price level.</p>
{table("Prices and buying power", ["Year", "Prices rose by", "Price level, 1971 is 100", "What 100 terns bought"], [[r["year"], f'{r["rise"]}%' if r["rise"] is not None else "Start", f'{r["index"]:.1f}', f'{r["buys"]:.1f}'] for r in p])}</section>
<section class="sec"><h2>Most of the growth was not real</h2><p class="meaning">On paper, yearly income rose by {up:.0f}%. After price rises it rose by {up_real:.0f}%.</p>
<figure>{chart(F.real_income)}<figcaption><ul class="key">{li("papl", "Income as printed")}{li("close", "The same income in 1971 terns")}{li("unknown", "Taken by higher prices")}</ul></figcaption></figure>
<p class="source">Terns. Income divided by the price level of the same year.</p>
{table("Income as printed and in 1971 terns", ["Year", "As printed", "In 1971 terns"], [[r["year"], num(r["income"]), f"{v:,.0f}"] for r, v in zip(y, real)])}</section>"""
    shell("accounts.html", "Accounts", body, ["NL", "5"], "money")


def specimen(name, theme, label):
    d = BY_ID["2/2/01"]
    return f'<div class="p-{name}-{theme}"><h3>{label}</h3><div class="chipset">' + "".join(f'<span><i class="c-{c}"></i>{t}</span>' for c, t in (("ink", "Doing"), ("record", "Record"), ("statement", "Statement"), ("note", "Guide"))) + f'</div><ul class="slips">{slip(d, level=4)}</ul><p class="guide-says">The two records do not agree, and neither is preferred here.</p></div>'


def palettes():
    def low(k): return min(p["ratio"] for p in MEASURED[k]["contrast"] if p["need"] == 4.5)
    def sep(k): return min((r[h], " and ".join(r["pair"]), h) for r in MEASURED[k]["apart"] for h in ("typical", "protanopia", "deuteranopia", "tritanopia"))
    names = {"brackets/paper": "In Brackets, light", "brackets/night": "In Brackets, dark", "carbon/paper": "Carbon Set, light", "carbon/night": "Carbon Set, dark"}
    rows = [[names[k], f"{low(k)} to 1", f"{sep(k)[0]}", f"{sep(k)[1]}, {'typical sight' if sep(k)[2] == 'typical' else sep(k)[2]}"] for k in names]
    tbl = f'<div class="scroll" tabindex="0" role="region" aria-label="Measured results"><table><caption>Measured results</caption><thead><tr><th scope="col">Palette</th><th scope="col">Lowest text contrast</th><th scope="col">Closest two meanings</th><th scope="col">Which two, and for whom</th></tr></thead><tbody>{"".join("<tr><th scope=row>" + r[0] + "</th>" + "".join(f"<td>{c}</td>" for c in r[1:]) + "</tr>" for r in rows)}</tbody></table></div>'
    body = f"""<h1>In Brackets stays, with one color added</h1><p class="lede">The current palette was tested against one alternative on the same components. It keeps its two inks. What it lacked was a color for the Guide’s own voice.</p>
<section class="sec"><h2>Side by side</h2><div class="swatches">{specimen("brackets", "paper", "In Brackets, light")}{specimen("brackets", "night", "In Brackets, dark")}{specimen("carbon", "paper", "Carbon Set, light")}{specimen("carbon", "night", "Carbon Set, dark")}</div>
<p class="prose">Carbon Set comes from multi-part office forms: carbon-blue ink, a pink copy, a yellow copy. <a class="hl" href="find.html?palette=carbon">Open the whole candidate in Carbon Set</a>, or <a class="hl" href="find.html?palette=brackets">go back to In Brackets</a>.</p></section>
<section class="sec"><h2>What was wrong with In Brackets</h2><div class="prose"><ul><li><b>Petrol did five jobs.</b> It was the color of links, focus, buttons, charts and the record itself. A reader could not learn that petrol means evidence.</li><li><b>The Guide had no color.</b> Its notes looked the same as the documents they were about.</li><li><b>Selection was too quiet.</b> The current page and chosen items were marked with a pale wash.</li></ul></div></section>
<section class="sec"><h2>Why not Carbon Set</h2>{tbl}<div class="prose"><ul><li><b>It is better at one thing.</b> On light paper it separates the record from a statement more clearly than In Brackets does.</li><li><b>It is worse at another.</b> Its pink and yellow come close together for readers with tritanopia. “Closest two meanings” is a color distance, where larger is easier to tell apart.</li><li><b>It would split the site.</b> Maps and forecasts are out of scope and take their colors from the page. A new palette would recolor them, or leave two palettes side by side.</li></ul><p>So the alternative gave up its yellow, and In Brackets took it. Both palettes also use shape and words, so no meaning rests on color alone.</p></div></section>
<section class="sec"><h2>The rule now</h2><div class="prose"><ul><li><b>Ink</b> is for doing: controls, links, focus, headings.</li><li><b>Petrol</b> is the record: shelf marks, sources, copies, counted values. Nothing else.</li><li><b>Rose</b> is what somebody said.</li><li><b>Yellow</b> is the Guide’s own hand: notes, findings, and what you have selected.</li></ul></div></section>"""
    shell("palettes.html", "Colors compared", body, ["NL", "Color"])


def audit():
    if not AUDIT: return
    t = AUDIT
    pic = lambda n, alt: f'<img src="compare/{n}.webp" alt="{e(alt)}" width="{t["images"][n][0]}" height="{t["images"][n][1]}">'
    small = lambda n: f'<div class="pair phones"><figure><figcaption><b>Before</b>, on a phone</figcaption>{pic("before-" + n + "-phone", "The merged component on a phone")}</figure><figure><figcaption><b>After</b>, on a phone</figcaption>{pic("after-" + n + "-phone", "The new page on a phone")}</figure></div>'
    pair = lambda title, a, b, text, cls="", phone="": f'<section class="sec"><h2>{title}</h2><p class="prose">{text}</p><div class="pair {cls}"><figure><figcaption><b>Before</b>: merged components</figcaption>{pic(a[0], a[1])}</figure><figure><figcaption><b>After</b>: this candidate</figcaption>{pic(b[0], b[1])}</figure></div>{small(phone) if phone else ""}</section>'
    rows = "".join(f'<tr><th scope="row">{e(r["task"])}</th><td>{e(r["before"])}</td><td>{e(r["after"])}</td></tr>' for r in t["tasks"])
    finds = "".join(f'<li><b>{e(f["what"])}</b> {e(f["why"])}</li>' for f in t["findings"])
    body = f"""<h1>The colors changed. The way it worked did not.</h1><p class="lede">This is the merged design’s own code, run on the invented archive. It shares a theme with the approved design, but its search, lists and charts were still the old ones.</p>
<section class="sec"><h2>What the audit found</h2><div class="prose"><ul>{finds}</ul></div></section>
<section class="sec"><h2>The same jobs, measured</h2><div class="scroll" tabindex="0" role="region" aria-label="Measured jobs"><table><thead><tr><th scope="col">Job</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>{rows}</tbody></table></div><p class="source">Measured by a script in Chromium at 1440 by 900 and 390 by 844. No readers were tested.</p></section>
{pair("Finding a document", ("before-find", "The merged All Events page: nine filter fields fill the screen before the first record"), ("after-find", "The new Find page: one large search field, filters at the side and results at once"), "Nine fields came first and results came second. Now results are always there and the filters narrow them.")}
{pair("On a phone", ("before-phone", "The merged page on a phone: two menus that scroll sideways and a tall stack of fields"), ("after-phone", "The new page on a phone: search, then results, with four places to go along the bottom"), "Two sideways menus hid most of the sections. Now four places sit under the thumb, and Contents lists all 27 folders.", "phones")}
{pair("Reading a document", ("before-doc", "A merged record card with its evidence drawer open"), ("after-doc", "The new document page with a transcript, margin notes and uncertain words marked"), "There was no page for a document, only a card with a drawer. Now each has its own page, with notes beside the words they are about.", phone="doc")}
{pair("Showing dates", ("before-time", "The merged list, where every document is given one exact date"), ("after-time", "The new timeline, where brackets show how wide the doubt is"), "The card has room for one date, so “1971 to 1974” had to be shown as 1 January 1971. Now the brackets are as wide as the doubt.", phone="time")}
{pair("Showing money", ("before-money", "The merged line chart joins April 1976 to September 1976 as if nothing were missing"), ("after-money", "The new chart leaves May to August 1976 open and hatched"), "The old chart drew a steep, solid line across four months that have no figures. Now the gap is left open and named.", phone="money")}"""
    shell("audit.html", "What was wrong before", body, ["NL", "Audit"])


def changes():
    count = lambda *names: sum(r["decision"] in names for g in CHANGES["groups"] for r in g["rows"])
    table = lambda g: f'<section class="sec"><h2>{e(g["name"])}</h2><div class="scroll" tabindex="0" role="region" aria-label="{e(g["name"])}"><table class="matrix"><thead><tr><th scope="col">Part</th><th scope="col">Decision</th><th scope="col">What changes</th><th scope="col">Why</th></tr></thead><tbody>' + "".join(f'<tr><th scope="row">{e(r["part"])}</th><td><b class="call call-{r["decision"].split()[0].lower()}">{e(r["decision"])}</b></td><td>{e(r["change"])}</td><td>{e(r["why"])}{"" if r["where"] == "None" else "<br><span class=" + chr(34) + "quiet small" + chr(34) + ">" + e(r["where"]) + "</span>"}</td></tr>' for r in g["rows"]) + "</tbody></table></div></section>"
    body = f"""<h1>What stays, what goes</h1><p class="lede">{count("Keep")} parts of the merged design are kept, {count("Replace")} are replaced, {count("Combine")} are combined and {count("New")} are new. {count("Not touched")} are outside this work. The small line under each reason says where the old part lives in the code.</p>{"".join(table(g) for g in CHANGES["groups"])}"""
    shell("changes.html", "Change matrix", body, ["NL", "Matrix"])


def start():
    body = f"""<h1>A design built for documents, not a new coat of paint</h1><p class="lede">This is the second pass. Search, navigation, reading, dates and money charts were each rebuilt and are shown on an invented library archive.</p>
<div class="ways"><a href="find.html"><b class="hl">Find</b><span>Search 48 documents and narrow them by standing, part, year and kind.</span></a><a href="doc/2-2-01.html"><b class="hl">Read</b><span>A letter with margin notes, unreadable words and a second record that disagrees.</span></a><a href="timeline.html"><b class="hl">Timeline</b><span>Dates shown with their doubt.</span></a><a href="accounts.html"><b class="hl">Accounts</b><span>Four money charts, each with its meaning first.</span></a></div>
<section class="sec"><h2>Judge it</h2><div class="prose"><ul><li><a class="hl" href="audit.html">Before and after</a>, with what was wrong and what was measured</li><li><a class="hl" href="changes.html">Change matrix</a>, with what was kept, replaced, combined or left alone</li><li><a class="hl" href="palettes.html">Colors compared</a>, with the alternative and why it lost</li><li><a class="hl" href="contents.html">Contents</a>, sized like the real site: six parts and 27 folders</li></ul></div></section>
<section class="sec"><h2>What this does not touch</h2><div class="prose"><p>The live site is unchanged. These keep their present look and were not redesigned here:</p><ul><li>Conflict maps, map points, routes and forecasts</li><li>The war timeline, campaigns, bases, weapons, losses and damage images</li><li>All data, sources, access rules and release checks</li></ul></div></section>"""
    shell("index.html", "Second visual pass", body, ["NL", "Start"])


def main():
    start(); find(); contents(); timeline(); accounts(); palettes(); audit(); changes()
    for d in DOCS: document(d)
    slim = [dict(id=d["id"], t=d["title"], s=d["says"], b=" ".join(re.sub(r"\[\[\w+:(.*?)\]\]|\{\d\}|^# ", lambda m: m[1] or "", p) for p in d["body"]) if d["full"] else "", y=d["by"], k=d["kind"], g=d["state"], p=d["series"], f=d["folder"], fn=FOLDER[d["folder"]][1]["name"], a=d["first"], z=d["last"]) for d in DOCS]
    OUT["js/index.js"] = "/* Built by scripts/build.py. */\nwindow.ARCHIVE = " + json.dumps(dict(documents=slim, folders={k: v[1]["name"] for k, v in FOLDER.items()}, empty={k: v[1]["empty"] for k, v in FOLDER.items() if v[1]["empty"]}, exchange=[[m["month"], m["low"], m["high"], m["close"]] for m in M["exchange"]]), ensure_ascii=False, separators=(",", ":")) + ";\n"
    stale = []
    for path, text in OUT.items():
        target = ROOT / path
        if "--check" in sys.argv:
            if not target.exists() or target.read_text("utf-8") != text: stale.append(path)
        else: target.write_text(text, "utf-8", newline="\n")
    extra = {p.name for p in (ROOT / "doc").glob("*.html")} - {Path(p).name for p in OUT}
    if stale or extra: sys.exit(f"out of date: {stale} {extra}")
    print(len(OUT), "files ok")


if __name__ == "__main__":
    main()
