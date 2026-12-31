"""Timeline and account charts as SVG text. Colors come from CSS classes; every number comes from data/."""
import calendar
from datetime import date
from html import escape

ORD = lambda s: date.fromisoformat(s).toordinal()
START, END = date(1971, 1, 1).toordinal(), date(1980, 1, 1).toordinal()
n = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")


def text(x, y, s, cls="", anchor="start"):
    return f'<text x="{n(x)}" y="{n(y)}"{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}{f" text-anchor={chr(34)}{anchor}{chr(34)}" if anchor != "start" else ""}>{escape(str(s))}</text>'


def mark_path(x0, x1, precision, h=26):
    """An exact day is one stroke. Anything wider is a pair of brackets as wide as the doubt."""
    if precision == "day": return f"M{n(x0-3)} 0H{n(x0+3)}V{h}H{n(x0-3)}Z"
    x1 = max(x1, x0 + 12)
    return f"M{n(x0+5)} 1.5H{n(x0+1.5)}V{h-1.5}H{n(x0+5)}M{n(x1-5)} 1.5H{n(x1-1.5)}V{h-1.5}H{n(x1-5)}"


def doubt(x0, x1, precision):
    """A pale band joins the two brackets, so that a wide pair still reads as one document."""
    return "" if precision == "day" else f'<path class="doubt" d="M{n(x0+1.5)} 1.5H{n(max(x1, x0+12)-1.5)}V24.5H{n(x0+1.5)}Z"/>'


def strip(d):
    """One document on its own nine-year scale, for narrow screens."""
    if not d["first"]: return ""
    at = lambda o: (o - START) / (END - START) * 340 + 4
    a, b = at(ORD(d["first"])), at(ORD(d["last"]) + 1)
    years = "".join(f'<path class="grid" d="M{n(at(date(y, 1, 1).toordinal()))} 0V26"/>' for y in range(1971, 1981))
    return f'<svg class="figure timeline strip" viewBox="0 0 348 26" aria-hidden="true">{years}<g class="s-{d["state"]}" data-p="{d["precision"]}">{doubt(a, b, d["precision"])}<path class="ink" d="{mark_path(a, b, d["precision"])}"/></g></svg>'


def timeline(archive):
    """All dated documents, one lane for each series. js/archive.js moves the marks when a year is chosen."""
    left, right, top, row = 150, 1190, 44, 34
    scale = lambda d: left + (d - START) / (END - START) * (right - left)
    out, y = [], top
    lanes = []
    for s in archive["series"]:
        rows, placed = [], []
        for d in sorted((d for d in archive["documents"] if d["series"] == s["id"] and d["first"]), key=lambda d: (d["precision"] != "day", d["first"], d["id"])):
            a, b = scale(ORD(d["first"])) - 5, max(scale(ORD(d["last"])), scale(ORD(d["first"])) + 12) + 5
            level = next((i for i, r in enumerate(rows) if all(b < p or a > q for p, q in r)), len(rows))
            if level == len(rows): rows.append([])
            rows[level].append((a, b)); placed.append((d, level))
        lanes.append((s, y, max(1, len(rows)), placed)); y += max(1, len(rows)) * row + 16
    height = y + 6
    grid = [f'<g class="years" aria-hidden="true">']
    for year in range(1971, 1981):
        x = scale(date(year, 1, 1).toordinal())
        grid.append(f'<path class="grid" d="M{n(x)} {top-14}V{n(y-8)}"/>')
        if year < 1980: grid.append(text(x + 6, top - 18, year, "tick"))
    grid.append("</g>")
    for s, y0, count, placed in lanes:
        out.append(f'<g role="group" aria-label="{escape(s["name"])}"><path class="lane" d="M0 {n(y0-9)}H{right}"/>' + text(0, y0 + 17, s["name"], "lane-name"))
        for d, level in placed:
            a, b = ORD(d["first"]), ORD(d["last"]) + 1
            out.append(f'<a href="#d-{d["id"].replace("/", "-")}" class="mark-doc s-{d["state"]}" data-id="{d["id"]}" data-a="{a}" data-b="{b}" data-p="{d["precision"]}" transform="translate(0 {n(y0+level*row-2)})" aria-label="{escape(d["title"])}. {escape(d["when"])}. {escape(STATE[d["state"]])}">'
                       f'<path class="hit" d="M{n(scale(a)-8)} -4H{n((scale(a) if d["precision"] == "day" else max(scale(b), scale(a)+12))+8)}V30H{n(scale(a)-8)}Z"/>{doubt(scale(a), scale(b), d["precision"])}<path class="ink" d="{mark_path(scale(a), scale(b), d["precision"])}"/></a>')
        out.append("</g>")
    return f'<svg class="figure timeline" viewBox="0 0 1200 {n(height)}" role="group" aria-label="Documents by date, one row for each part of the archive" data-left="{left}" data-right="{right}" data-top="{top}" data-bottom="{n(y-8)}">{"".join(grid)}{"".join(out)}</svg>'


STATE = {"supported": "Supported", "partial": "Partly supported", "disputed": "Disputed", "unverified": "Unverified", "none-recorded": "None recorded", "not-reviewed": "Not reviewed"}


def frame(kind, w, h, body, label, extra=""):
    return f'<svg class="figure {kind}" viewBox="0 0 {w} {h}" role="img" aria-label="{escape(label)}"{extra}>{body}</svg>'


def exchange(acc, narrow=False):
    w, h, l, r, t, b = (420, 380, 34, 8, 22, 34) if narrow else (1000, 400, 40, 70, 22, 34)
    rows = acc["exchange"]; step = (w - l - r) / len(rows); y = lambda v: t + (1 - v / 7) * (h - t - b)
    x = lambda i: l + (i + .5) * step
    out = [f'<path class="grid" d="M{l} {n(y(v))}H{w-r}"/>' + text(l - 8, y(v) + 5, v, "", "end") for v in range(0, 8, 1 if not narrow else 1)]
    for i, m in enumerate(rows):
        if m["month"].endswith("-01"):
            year = int(m["month"][:4]); out.append(f'<path class="grid" d="M{n(l+i*step)} {h-b}v6"/>')
            if not narrow or year % 2: out.append(text(l + i * step + 3, h - b + 20, year if not narrow else f"’{year-1900}"))
    gap = [i for i, m in enumerate(rows) if m["close"] is None]
    out.append(f'<rect class="unknown" x="{n(l+gap[0]*step)}" y="{t}" width="{n(len(gap)*step)}" height="{h-t-b}"/>')
    gx = l + gap[0] * step - 8
    out.append(text(gx, t + 14, "No figures, May to", "strong", "end") + text(gx, t + 32, "August 1976", "strong", "end"))
    bars = "".join(f"M{n(x(i))} {n(y(m['high']))}V{n(y(m['low']))}" for i, m in enumerate(rows) if m["close"])
    ends = "".join(f"M{n(x(i))} {n(y(m['close']))}h{n(step*.62)}" for i, m in enumerate(rows) if m["close"])
    out += [f'<path class="range" d="{bars}"/><path class="close" d="{ends}"/>', f'<path class="axis" d="M{l} {h-b}H{w-r}"/>']
    if not narrow: out.append(text(w - r + 8, y(rows[-1]["close"]) + 5, f"{rows[-1]['close']:.2f}", "strong"))
    out.append(f'<path class="cursor" d="M0 0" /><circle class="dot" r="0"/>')
    return frame("exchange", w, h, "".join(out), "Terns needed to buy one port mark, each month from 1971 to 1979", f' data-l="{l}" data-step="{step:.4f}" data-t="{t}" data-h="{h-t-b}" data-max="7"')


def budget(acc, narrow=False):
    rows = acc["years"]
    if narrow:
        w, row = 420, 58; h = 30 + row * 9; x = lambda v: 62 + v / 5500 * 300
        out = []
        for i, r in enumerate(rows):
            y = 26 + i * row; diff = r["income"] - r["spent"]
            out.append(text(0, y + 22, r["year"], "strong") + f'<rect class="in" x="62" y="{y+4}" width="{n(x(r["income"])-62)}" height="13"/><rect class="out" x="62" y="{y+20}" width="{n(x(r["spent"])-62)}" height="13"/>')
            if r["first"]: out.append(f'<path class="first" d="M{n(x(r["income"]))} {y+10.5}H{n(x(r["first"]))}m0 -7v14"/>')
            out.append(text(w, y + 23, f"{diff:+,}".replace("-", "−"), "strong" if diff < 0 else "", "end"))
        out.append(text(w, 14, "Balance", "", "end") + f'<path class="axis" d="M62 26V{h-6}"/>')
    else:
        w, h, l, base = 1000, 430, 52, 330; slot = (w - l) / 9; y = lambda v: base - v / 5200 * (base - 24)
        out = [f'<path class="grid" d="M{l} {n(y(v))}H{w}"/>' + text(l - 8, y(v) + 5, f"{v:,}", "", "end") for v in range(0, 5001, 1000)]
        for i, r in enumerate(rows):
            x0 = l + i * slot + 22; bw = 27; diff = r["income"] - r["spent"]
            out.append(f'<rect class="in" x="{n(x0)}" y="{n(y(r["income"]))}" width="{bw}" height="{n(base-y(r["income"]))}"/><rect class="out" x="{n(x0+bw+5)}" y="{n(y(r["spent"]))}" width="{bw}" height="{n(base-y(r["spent"]))}"/>')
            if r["first"]: out.append(f'<path class="first" d="M{n(x0+bw/2)} {n(y(r["income"]))}V{n(y(r["first"]))}m-10 0h20"/>' + text(x0 + bw + 4, y(r["first"]) - 14, "First printed as 4,310", "strong", "end"))
            out.append(text(x0 + bw + 2, base + 24, r["year"], "strong", "middle") + text(x0 + bw + 2, base + 68, f"{diff:+,}".replace("-", "−"), "strong" if diff < 0 else "", "middle"))
            if diff < 0: out.append(f'<path class="short" d="M{n(x0-9)} {base+50}v-4h12M{n(x0-9)} {base+50}v24h12M{n(x0+2*bw+14)} {base+50}v-4h-12M{n(x0+2*bw+14)} {base+50}v24h-12"/>')
        out.append(f'<path class="axis" d="M{l} {base}H{w}"/>' + text(0, base + 68, "Balance"))
    return frame("budget", w, h, "".join(out), "Income and spending for each year from 1971 to 1979, in terns, with the balance")


def buying(acc, narrow=False):
    rows = acc["prices"]; w, h, base = (420, 330, 270) if narrow else (1000, 340, 280); slot = w / 9; y = lambda v: base - v / 100 * (base - 40); out = []
    for i, r in enumerate(rows):
        x0, bw = i * slot + 2, slot - (6 if narrow else 14)
        if r["buys"] < 100: out.append(f'<rect class="lost" x="{n(x0+1)}" y="{n(y(100))}" width="{n(bw-2)}" height="{n(y(r["buys"])-y(100))}"/>')
        out.append(f'<rect class="kept" x="{n(x0)}" y="{n(y(r["buys"]))}" width="{n(bw)}" height="{n(base-y(r["buys"]))}"/>' + text(x0 + bw / 2, y(r["buys"]) + (20 if narrow else 26), f'{r["buys"]:.0f}', "on" + ("" if narrow else " large"), "middle") + text(x0 + bw / 2, base + 22, f"’{r['year']-1900}" if narrow else r["year"], "", "middle"))
    out.append(f'<path class="axis" d="M0 {base}H{w}"/>' + text(0, 22, "100 terns in 1971", "strong"))
    return frame("buying", w, h, "".join(out), "What 100 terns would buy each year, compared with 1971")


def real_income(acc, narrow=False):
    w, h, l, r, base = (420, 330, 44, 12, 280) if narrow else (1000, 340, 52, 210, 290)
    index = {p["year"]: p["index"] for p in acc["prices"]}; paper = [q["income"] for q in acc["years"]]; real = [q["income"] / index[q["year"]] * 100 for q in acc["years"]]
    x = lambda i: l + i * (w - l - r) / 8; y = lambda v: base - v / 5500 * (base - 20)
    out = [f'<path class="grid" d="M{l} {n(y(v))}H{w-r}"/>' + text(l - 8, y(v) + 5, f"{v:,}", "", "end") for v in range(0, 5001, 1000)]
    line = lambda vs: "L".join(f"{n(x(i))} {n(y(v))}" for i, v in enumerate(vs))
    out.append(f'<path class="unknown" d="M{line(paper)}L{"L".join(f"{n(x(8-i))} {n(y(v))}" for i, v in enumerate(reversed(real)))}Z"/>')
    out.append(f'<path class="paper-line" d="M{line(paper)}"/><path class="real-line" d="M{line(real)}"/>')
    out += [f'<circle class="paper-dot" cx="{n(x(i))}" cy="{n(y(v))}" r="4"/>' for i, v in enumerate(paper)] + [f'<rect class="real-dot" x="{n(x(i)-4)}" y="{n(y(v)-4)}" width="8" height="8"/>' for i, v in enumerate(real)]
    out += [text(x(i), base + 22, 1971 + i if not narrow else f"’{71+i}", "", "middle") for i in range(9)]
    if narrow: out += [text(x(6) - 6, y(paper[6]) - 14, "On paper", "strong", "end"), text(x(6), y(real[6]) + 26, "In 1971 terns", "strong", "middle")]
    else: out += [text(x(8) + 14, y(paper[8]) + 5, f"On paper: {paper[8]:,}", "strong"), text(x(8) + 14, y(real[8]) + 5, f"In 1971 terns: {real[8]:,.0f}", "strong")]
    out.append(f'<path class="axis" d="M{l} {base}H{w-r}"/>')
    return frame("real", w, h, "".join(out), "The library's yearly income as printed, and the same income in 1971 terns")


def month_name(m):
    return f"{calendar.month_name[int(m[5:])]} {m[:4]}"
