"""Render every chart as themeable SVG (colors come from CSS custom properties).

Inputs: data/aggregates.json (approved aggregates), data/fixtures.json
(synthetic), and the repository's reviewed Natural Earth reference geography.
Standard library only. --check verifies the committed files.

Encoding rules, applied everywhere:
  solid record ink      something is recorded
  bracket, no fill      reviewed, nothing recorded (this is not zero)
  hatching              not reviewed, or outside the coverage window
  two facing-away brackets   sources disagree; no midpoint is drawn
"""
import json, math, sys
from datetime import date, timedelta
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]; REPO = ROOT.parents[1]; OUT = {}
A = json.loads((ROOT / "data/aggregates.json").read_text(encoding="utf-8")); F = json.loads((ROOT / "data/fixtures.json").read_text(encoding="utf-8"))
DAYS = {date.fromisoformat(d["date"]): d["records"] for d in A["coverage"]["days"]}
FIRST, LAST = min(DAYS), max(DAYS); AFTER = {date.fromisoformat(k): v for k, v in A["after_coverage"]["records_by_day"].items()}; END = date.fromisoformat(A["after_coverage"]["last_entry"])
MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")

def save(name, w, h, body, title, desc):
    i = name.replace("/", "-")
    hatch = f'<defs><pattern id="{i}-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="var(--control)" stroke-width="1.6"/></pattern></defs>'
    OUT[f"charts/{name}.svg"] = (f'<svg xmlns="http://www.w3.org/2000/svg" class="chart" viewBox="0 0 {n(w)} {n(h)}" role="img" aria-labelledby="{i}-t {i}-d"><title id="{i}-t">{escape(title)}</title><desc id="{i}-d">{escape(desc)}</desc>'
        + hatch + body.replace("url(#h)", f"url(#{i}-h)") + "</svg>\n")

def text(x, y, s, cls="label", anchor="start"): return f'<text class="{cls}" x="{n(x)}" y="{n(y)}" text-anchor="{anchor}">{escape(str(s))}</text>'
none = sum(v == 0 for v in DAYS.values()); have = len(DAYS) - none
REG_DESC = (f"One bar for each day from {FIRST:%d %B} to {LAST:%d %B %Y}. {have} of {len(DAYS)} days have at least one entry; {none} were reviewed and have none recorded, shown as brackets below the line. "
            f"The busiest day has {max(DAYS.values())} entries. Entries after {LAST:%d %B} exist but that period has not been closed, so it is hatched.")

def register(name, width):
    total = (END - FIRST).days + 1; p = width / total; unit = 7.4; top = 30; base = top + max(DAYS.values()) * unit; b = []
    cut = ((LAST - FIRST).days + 1) * p
    b.append(f'<rect x="{n(cut)}" y="{top}" width="{n(width-cut)}" height="{n(base-top)}" fill="url(#h)" opacity=".45"/>')
    d = ""
    for i in range(total):
        v = DAYS.get(FIRST + timedelta(i), AFTER.get(FIRST + timedelta(i), 0))
        if v: d += f"M{n(i*p)} {n(base)}V{n(base-v*unit)}H{n(i*p+p*.74)}V{n(base)}Z"
    b.append(f'<path class="bars" fill="var(--record)" d="{d}"/><path d="M0 {n(base+.75)}H{n(width)}" stroke="var(--ink)" stroke-width="1.5"/>')
    runs, start = [], None                                        # consecutive reviewed days with nothing recorded
    for i in range(len(DAYS) + 1):
        empty = i < len(DAYS) and DAYS[FIRST + timedelta(i)] == 0
        if empty and start is None: start = i
        if not empty and start is not None: runs.append((start, i)); start = None
    assert sum(e - s for s, e in runs) == none
    b.append('<path class="gaps" fill="none" stroke="var(--statement-text)" stroke-width="1.5" d="' + "".join(f"M{n(s*p+.5)} {n(base+4)}V{n(base+10)}H{n(e*p-.8)}V{n(base+4)}" for s, e in runs) + '"/>')
    m = FIRST.replace(day=1)
    while m <= END:
        x = max(0, (m - FIRST).days * p)
        if m > FIRST: b.append(f'<path d="M{n(x)} {n(base+14)}V{n(base+20)}" stroke="var(--quiet)"/>')
        if (END - m).days > 8 and m > FIRST: b.append(text(x + 4, base + 27, MON[m.month-1]))
        m = (m.replace(day=28) + timedelta(5)).replace(day=1)
    peak = max(DAYS, key=DAYS.get); px = (peak - FIRST).days * p
    b.append(text(px + p + 4, base - DAYS[peak] * unit + 10, f"{peak.day} {MON[peak.month-1]}, {DAYS[peak]} entries"))
    b.append(text(width, 20, "Not yet closed", anchor="end"))
    save(name, width, base + 34, "".join(b), "Entries in the record, day by day", REG_DESC)

def months():
    m = FIRST.replace(day=1)
    while m <= END: yield m; m = (m.replace(day=28) + timedelta(5)).replace(day=1)

def raster(name, cw, ch, left, numbers):
    b = []; y = 26
    for d in ((1, 5, 10, 15, 20, 25, 31) if not numbers else range(1, 32)): b.append(text(left + (d - .5) * cw, 16, d, "label", "middle"))
    for m in months():
        b.append(text(0, y + ch * .66, MON[m.month-1], "label strong"))
        for d in range(1, 32):
            try: day = m.replace(day=d)
            except ValueError: continue
            if day < FIRST or day > END: continue
            x, w, h = left + (d - 1) * cw + 1, cw - 2, ch - 3; v = DAYS.get(day)
            if v is None:
                b.append(f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" fill="url(#h)" opacity=".6"/>')
            elif v == 0:
                k = w * .28; b.append(f'<path fill="none" stroke="var(--statement-text)" stroke-width="1.5" d="M{n(x+k)} {n(y+3)}H{n(x+1)}V{n(y+h-3)}H{n(x+k)}M{n(x+w-k)} {n(y+3)}H{n(x+w-1)}V{n(y+h-3)}H{n(x+w-k)}"/>')
            else:
                step = 1 if v == 1 else 2 if v <= 3 else 3 if v <= 7 else 4
                b.append(f'<rect class="step-{step}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"/>')
                if numbers: b.append(text(x + w / 2, y + h * .5 + 5, v, f"value on-{step}", "middle"))
        y += ch
    save(name, left + 31 * cw + (0 if numbers else 4), y + 2, "".join(b), "Calendar of the record", REG_DESC)

def intervals(name, width, left, stacked):
    b = []; row = 62 if stacked else 46; top = 26; lo, hi = left + 14, width - 26; X = lambda v: lo + (hi - lo) * v / 60; H = top + row * len(F["counts"])
    for t in range(0, 61, 20): b.append(f'<path d="M{n(X(t))} {top}V{n(H)}" stroke="var(--rule)"/>' + text(X(t), 16, t, "label", "middle"))
    for i, c in enumerate(F["counts"]):
        y = top + i * row + (row * .68 if stacked else row / 2); s = c["state"]; ty = top + i * row + 20 if stacked else y + 5
        b.append(text(0, ty, c["label"], "label strong"))
        br = lambda x, dr, col: f'<path fill="none" stroke="var(--{col})" stroke-width="3" d="M{n(x+dr*7)} {n(y-10)}H{n(x)}V{n(y+10)}H{n(x+dr*7)}"/>'
        if s == "supported": b.append(f'<rect x="{n(X(c["low"])-5)}" y="{n(y-10)}" width="10" height="20" fill="var(--met)"/>' + text(X(c["low"]) + 12, y + 5, c["low"]))
        elif s == "partial": b.append(f'<rect x="{n(X(c["low"]))}" y="{n(y-4)}" width="{n(X(c["high"])-X(c["low"]))}" height="8" fill="var(--record)" opacity=".35"/>' + br(X(c["low"]), 1, "record") + br(X(c["high"]), -1, "record") + text(X(c["low"]) - 7, y + 5, c["low"], "label", "end") + text(X(c["high"]) + 7, y + 5, c["high"]))
        elif s == "disputed": b.append(br(X(c["low"]), -1, "record") + br(X(c["high"]), 1, "statement-text") + text(X(c["low"]) + 7, y + 5, c["low"]) + text(X(c["high"]) - 7, y + 5, c["high"], "label", "end"))
        elif s == "zero": b.append(br(X(0) - 12, 1, "record") + br(X(0) + 12, -1, "record") + text(X(0), y + 5, "0", "label strong", "middle") )
        elif s == "none-recorded": b.append(br(lo, 1, "control") + br(hi, -1, "control") + text((lo + hi) / 2, y + 5, "none recorded", "label", "middle"))
        else: b.append(f'<rect x="{n(lo)}" y="{n(y-8)}" width="{n(hi-lo)}" height="16" fill="url(#h)" opacity=".6"/>')
    save(name, width, H + 6, "".join(b), "Six ways a count can be known (synthetic)", " ".join(f"{c['label']}: {c['text']}." for c in F["counts"]))

def geography(name, width, labels):
    geo = json.loads((REPO / "assets/geography/atlas-reference-geography.geojson").read_text(encoding="utf-8"))
    w0, e0, s0, n0 = 24, 72, 9.5, 44; r = math.pi / 180; p1, p2, lat0, lon0 = 18 * r, 38 * r, 27 * r, 48 * r     # Lambert conformal conic
    k = math.log(math.cos(p1) / math.cos(p2)) / math.log(math.tan(math.pi/4 + p2/2) / math.tan(math.pi/4 + p1/2)); f = math.cos(p1) * math.tan(math.pi/4 + p1/2) ** k / k
    rho = lambda la: f / math.tan(math.pi/4 + la/2) ** k
    def raw(lo, la): q = rho(la * r); t = k * (lo * r - lon0); return q * math.sin(t), rho(lat0) - q * math.cos(t)
    x0, x1 = raw(w0 + 2, s0 + 6)[0], raw(e0 - 2, s0 + 6)[0]; sc = width / (x1 - x0); ytop = raw(48, n0 - 1.5)[1]; height = (ytop - raw(48, s0 + 1)[1]) * sc
    P = lambda lo, la: ((raw(lo, la)[0] - x0) * sc, (ytop - raw(lo, la)[1]) * sc)
    counts = dict(A["source_countries"]); counts["Turkey"] = counts.pop("Türkiye"); b = [f'<rect width="{n(width)}" height="{n(height)}" fill="var(--record-wash)" opacity=".55"/>']
    for lo in range(20, 81, 10): b.append('<path class="graticule" d="M' + "L".join("%s %s" % tuple(map(n, P(lo, la))) for la in range(5, 51, 3)) + '"/>')
    for la in range(10, 51, 10): b.append('<path class="graticule" d="M' + "L".join("%s %s" % tuple(map(n, P(lo, la))) for lo in range(12, 88, 3)) + '"/>')
    def rings(g): return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    for ft in geo["features"]:
        if ft["properties"]["layer"] != "regional_50m": continue         # the other two layers repeat the same countries at other scales
        d = ""
        for poly in rings(ft["geometry"]):
            for ring in poly:
                if not any(w0 - 14 < q[0] < e0 + 14 and s0 - 8 < q[1] < n0 + 10 for q in ring): continue
                pts, last = [], None
                for q in ring:
                    xy = P(max(-10, min(110, q[0])), max(-4, min(62, q[1])))
                    if last is None or math.hypot(xy[0]-last[0], xy[1]-last[1]) > .9: pts.append(xy); last = xy
                if len(pts) > 2: d += "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
        if d: b.append(f'<path class="{"land has" if ft["properties"]["name"] in counts else "land"}" d="{d}"/>')
    names = {"Iran": (53.6, 32.6), "Saudi Arabia": (44.6, 23.6), "Turkey": (34.6, 39), "Iraq": (43.4, 33.2), "Egypt": (29.4, 26.6), "Oman": (56.6, 20.8), "Yemen": (47.6, 15.6), "Pakistan": (66.5, 28), "United Arab Emirates": (53.6, 23.3), "Qatar": (51.2, 25.2)}
    for c, (lo, la) in names.items():
        if c not in labels and c not in counts: continue
        x, y = P(lo, la); lab = {"Turkey": "Türkiye", "United Arab Emirates": "UAE"}.get(c, c)
        if c in ("Qatar", "United Arab Emirates"):                       # small countries: leader into open water
            ex, ey = P(*((48.2, 20.6) if c == "Qatar" else (62.6, 21.0)))
            b.append(f'<path d="M{n(x)} {n(y)}L{n(ex)} {n(ey-14)}" stroke="var(--ink)" fill="none"/>'); x, y = ex, ey
        b.append(text(x, y, lab, "label strong", "middle"))
        if c in counts: b.append(text(x, y + 17, counts[c], "label", "middle"))
    save(name, width, height, f'<g>{"".join(b)}</g>', "Where the publishers are based: reference sheet",
         "Country outlines only; no routes, sites or events are shown. Source entries by publisher country within the sheet: " + ", ".join(f"{'Türkiye' if c == 'Turkey' else c} {counts[c]}" for c in ("Iran", "United Arab Emirates", "Qatar", "Saudi Arabia", "Turkey")) + ".")

register("register-wide", 1200); register("register-mid", 700); raster("calendar-wide", 34, 34, 48, True); raster("calendar-narrow", 9.7, 24, 38, False)
intervals("intervals-wide", 720, 190, False); intervals("intervals-narrow", 340, 0, True)
geography("geography-wide", 760, {"Iraq", "Egypt", "Oman", "Yemen", "Pakistan"}); geography("geography-narrow", 360, {"Egypt"})
OUT["charts/register-table.html"] = '<table><caption>Entries by month</caption><thead><tr><th scope="col">Month</th><th scope="col">Days reviewed</th><th scope="col">Days with entries</th><th scope="col">None recorded</th><th scope="col">Entries</th></tr></thead><tbody>' + "".join(
    f'<tr><th scope="row">{m:%B}</th>' + (lambda ds, af: (f"<td>{len(ds)}</td><td>{sum(v > 0 for v in ds)}</td><td>{sum(v == 0 for v in ds)}</td><td>{sum(ds)}{f' + {af} not closed' if af else ''}</td>") if ds else f'<td colspan="3">Coverage not closed</td><td>{af} not closed</td>')(
        [v for k, v in DAYS.items() if (k.year, k.month) == (m.year, m.month)], sum(v for k, v in AFTER.items() if (k.year, k.month) == (m.year, m.month))) + "</tr>" for m in months()) + "</tbody></table>\n"
if __name__ == "__main__":
    bad = False
    for p, t in OUT.items():
        f = ROOT / p
        if "--check" in sys.argv: ok = f.exists() and f.read_text(encoding="utf-8") == t; bad |= not ok; ok or print(p, "FAIL")
        else: f.write_text(t, encoding="utf-8", newline="\n")
    print(f"charts: {len(OUT)} files", "FAIL" if bad else "PASS", f"| {have} days with entries + {none} none recorded = {len(DAYS)}"); sys.exit(bad)
