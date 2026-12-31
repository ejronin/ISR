"""Draw the economic charts from data/economy.json (written by derive_economy.py). Standard library only.

  forecast    dumbbell: the same forecast in January and in July
  inflation   bars from zero, grouped by who published the figure
  market      two panels on one time axis: the world price, and Iranian crude reaching China
  dollars     what 10 million rials fetched in US dollars, a mark only where a rate is on record
  basket      last year's basket as the full bar, what the same money still buys as the solid part

Series that are thin stay thin: no line joins two rates weeks apart, and months without a figure are left open.
"""
import json, sys
from datetime import date
from html import escape
from chartlib import MON, OUT, ROOT, n, save, text, write
D = json.loads((ROOT / "data/economy.json").read_text(encoding="utf-8")); day = date.fromisoformat
line = lambda d, cls: f'<path class="{cls}" d="{d}"/>'
sign = lambda v: ("+" if v > 0 else "−" if v < 0 else "") + f"{abs(v):.1f}"
bracket = lambda x, y, h, dr, w=7: f"M{n(x+dr*w)} {n(y-h)}H{n(x)}V{n(y+h)}H{n(x+dr*w)}"

def forecast(name, width):
    rows = sorted(D["gdp"]["rows"], key=lambda r: (r["country"] != "Iran", r["july"])); wide = width > 500; row = 40 if wide else 54; left = 178 if wide else 26; top = 44; right = width - 30
    X = lambda v: left + 22 + (right - left - 22) * (v + 10) / 16; H = top + row * len(rows) + 8; b = []
    for t in (-10, -5, 0, 5): b.append(line(f"M{n(X(t))} {top-8}V{n(H)}", "axis" if t == 0 else "grid") + text(X(t), 16, f"{sign(t)[:-2]}%" if t else "0", "label", "middle"))
    for i, r in enumerate(rows):
        y = top + i * row + (row / 2 if wide else row * .68) + (8 if i else 0); a, z = X(r["january"]), X(r["july"]); iran = r["country"] == "Iran"
        b.append(text(0, y + 5 if wide else y - 17, r["country"], "label strong" if iran else "label name"))
        b.append(f'<path class="link{" own" if iran else ""}" d="M{n(a)} {n(y)}H{n(z)}"/><circle class="then" cx="{n(a)}" cy="{n(y)}" r="5"/><circle class="now{" own" if iran else ""}" cx="{n(z)}" cy="{n(y)}" r="6.5"/>')
        s = 1 if z >= a else -1; b.append((text(z, y - 12, sign(r["july"]), "label strong", "middle") if z - 46 < X(0) < z and s < 0 else text(z + s * 12, y + 5, sign(r["july"]), "label strong", "start" if s > 0 else "end")) + text(a - s * 11, y + 5, sign(r["january"]), "label", "end" if s > 0 else "start"))
    save(name, width, H, "".join(b), "Growth forecasts for 2026, January and July", "Percent change in real output expected for 2026. " + " ".join(f"{r['country']}: {sign(r['january'])} in January, {sign(r['july'])} in July." for r in rows))

def inflation(name, width):
    wide = width > 500; left = 236 if wide else 0; top = 6; b = []; y = top; full = width - left - 62; X = lambda p: full * p / 128
    for side, head in (("iran", "Published by Iran's central bank"), ("world", "Published outside Iran")):
        y += 20; b.append(text(0, y, head, "label strong")); y += 12
        for r in [r for r in D["inflation"] if r["side"] == side]:
            lab = f"{r['what']}, {r['when']}"; who = r["who"].replace(" reporting", "") if side == "world" else "via the " + r["carried_by"]
            if wide: b.append(text(0, y + 17, lab, "label name") + text(left - 14, y + 17, who if side == "world" else "", "label", "end")); by = y
            else: b.append(text(0, y + 15, lab + (", " + who if side == "world" else ""), "label name")); by = y + 21
            w = X(r["pct"]); more = r.get("more_than")
            b.append(f'<rect class="bar{" own" if side == "iran" else ""}" x="{n(left)}" y="{n(by)}" width="{n(w)}" height="24"/>' + (line(bracket(left + w + 5, by + 12, 12, -1, 5), "open") if more else "") + text(left + w + (13 if more else 9), by + 17.5, (">" if more else "") + f"{r['pct']}%", "label strong"))
            y = by + 34
        y += 8
    if wide: b.append(line(f"M{n(left)} 26V{n(y-12)}", "axis"))
    save(name, width, y - 6, "".join(b), "How fast prices rose over a year, by who published it", " ".join(f"{r['who']}, {r['when']}, {r['what'].lower()}: {'more than ' if r.get('more_than') else ''}{r['pct']} percent." for r in D["inflation"]))

A0, A1 = date(2026, 1, 1), date(2027, 1, 1)
def market(name, width):
    wide = width > 500; left = 46; right = width - 8; T = lambda d: left + (right - left) * (d - A0).days / (A1 - A0).days; b = []; top, h = 52, 210 if wide else 190; lo, hi = 40, 140; Y = lambda v: top + h * (hi - v) / (hi - lo)
    b.append(text(0, 16, "World price of Brent crude", "label strong") + text(0, 35, "US dollars a barrel; scale starts at 40", "label"))
    for v in (40, 60, 80, 100, 120, 140): b.append(line(f"M{left} {n(Y(v))}H{n(right)}", "grid") + text(left - 8, Y(v) + 5, v, "label", "end"))
    spot = [(day(o["date"]), o["value"]) for o in D["brent"]["spot"]]; fut = [(day(o["date"]), o["usd"], o["kind"]) for o in D["brent"]["futures"]]
    b.append(line("M" + "L".join(f"{n(T(d))} {n(Y(v))}" for d, v in spot), "series"))
    b += [f'<circle class="tick" cx="{n(T(d))}" cy="{n(Y(v))}" r="{1.9 if wide else 1.4}" data-tip="{d.day} {MON[d.month-1]}: ${v:.2f}, spot"/>' for d, v in spot]
    b += [f'<rect class="future{" live" if k == "intraday" else ""}" x="{n(T(d)-4)}" y="{n(Y(v)-4)}" width="8" height="8" data-tip="{d.day} {MON[d.month-1]}: ${v:.2f}, futures, {k}"/>' for d, v, k in fut]
    pk = max(spot, key=lambda o: o[1]); b.append(text(T(pk[0]) - 8, Y(pk[1]) + 1, f"${pk[1]:.0f}, {pk[0].day} {MON[pk[0].month-1]}", "label strong", "end")); f0 = spot[0]; b.append(text(T(f0[0]) + 2, Y(f0[1]) + 20, f"${f0[1]:.0f}, {f0[0].day} {MON[f0[0].month-1]}", "label strong")); fl = fut[-1]; b.append(text(right, Y(fl[1]) + 34, f"${fl[1]:.0f}, {fl[0].day} {MON[fl[0].month-1]}", "label strong", "end"))
    t2 = top + h + 74; h2 = 132; Z = lambda v: t2 + h2 * (1.5 - v) / 1.5; base = Z(0); china = D["crude"]["china"]
    b.append(text(0, t2 - 36, "Iranian crude reaching China", "label strong") + text(0, t2 - 17, "million barrels a day", "label"))
    for v in (.5, 1, 1.5): b.append(line(f"M{left} {n(Z(v))}H{n(right)}", "grid") + text(left - 8, Z(v) + 5, f"{v:g}", "label", "end"))
    b.append(text(left - 8, base + 5, 0, "label", "end")); held = [(date(2026, 8, 1), date(2026, 8, 22), china[1]["bpd"]), (date(2026, 9, 1), date(2026, 10, 1), china[2]["bpd"])]; avg = china[0]["bpd"] / 1e6
    for x0, x1 in ((A0, held[0][0]), (held[1][1], A1)): b.append(f'<rect x="{n(T(x0))}" y="{n(Z(.32))}" width="{n(T(x1)-T(x0))}" height="{n(base-Z(.32))}" fill="url(#h)" opacity=".55"/>')
    b.append(text(T(A0) + 10, Z(.42), "no monthly figure held", "label") + line(f"M{left} {n(Z(avg))}H{n(right)}", "refline") + text(T(A0) + 10, Z(avg) + 20, "2025 average, 1.4", "label strong"))
    for i, (x0, x1, v) in enumerate(held): b.append(f'<rect class="bar" x="{n(T(x0))}" y="{n(Z(v/1e6))}" width="{n(T(x1)-T(x0)-(0 if i else 0))}" height="{n(base-Z(v/1e6))}"/>')
    b.append(text(T(held[0][0]) - 2, Z(.534) - 8, "0.53", "label strong") + text(T(held[1][1]) + 2, Z(.59) + 4, "0.59", "label strong")); b.append(line(f"M{left} {n(base)}H{n(right)}", "axis"))
    zx = (T(held[1][0]) + T(held[1][1])) / 2; zy = base + 52
    for m in range(12):
        x = T(date(2026, m + 1, 1)); b.append(line(f"M{n(x)} {n(base)}v6", "axis"))
        if wide or m % 2 == 0: b.append(text(x + 3, base + 21, MON[m], "label"))
    b.append(line(bracket(zx - 11, zy, 11, 1, 6) + bracket(zx + 11, zy, 11, -1, 6), "closed") + text(zx, zy + 5.5, "0", "label strong", "middle") + text(zx - 20, zy + 5, "Crude leaving Iran in September" if wide else "Leaving Iran, September", "label strong", "end"))
    save(name, width, zy + 16, "".join(b), "The world price of oil, and Iran's access to that market, 2026",
         f"Upper panel: Brent spot price, sampled weekly, rose from {f0[1]} dollars on 9 January to {pk[1]} on 2 October; futures traded between 89 and 115 dollars from October to December. Lower panel: Iranian crude reaching China averaged 1.4 million barrels a day in 2025, 0.53 million from 1 to 21 August 2026 and 0.59 million in September. Iran exported no crude in September. Other months have no figure in the record.")

def dollars(name, width):
    wide = width > 500; left = 40; right = width - (10 if wide else 6); s, e = date(2025, 9, 15), date(2026, 12, 31); T = lambda d: left + (right - left) * (d - s).days / (e - s).days; top, h = 40, 210; Y = lambda v: top + h * (9 - v) / 9; b = []; amt = 1e7
    b.append(text(0, 16, "US dollars for 10 million rials, free market", "label strong"))
    for v in (3, 6, 9): b.append(line(f"M{left} {n(Y(v))}H{n(right)}", "grid") + text(left - 8, Y(v) + 5, f"${v}", "label", "end"))
    base = Y(0); b.append(text(left - 8, base + 5, "$0", "label", "end")); pts = [(day(p["date"]), amt / p["rials"], p.get("approx")) for p in D["rial"]["points"]]; ye = D["rial"]["year_earlier"]; y0 = amt / ye["fewer_than"]; x0 = T(day(ye["date"]))
    b.append(f'<rect x="{n(x0+16)}" y="{n(Y(.7))}" width="{n(T(pts[0][0])-x0-32)}" height="{n(base-Y(.7))}" fill="url(#h)" opacity=".55"/>' + text((x0 + T(pts[0][0])) / 2, Y(1.05), "no rate held for these months" if wide else "no rate held", "label", "middle") + line(f"M{left} {n(base)}H{n(right)}", "axis"))
    b.append(line(f"M{n(x0-9)} {n(Y(y0))}h18M{n(x0)} {n(Y(y0))}V{n(Y(8.7))}m-5 7l5 -7l5 7", "open") + text(x0 + 15, Y(y0) + 1, f"more than ${y0:.2f}", "label strong") + text(x0 + 15, Y(y0) + 20, "October 2025, worked out", "label"))
    for i, (d, v, ap) in enumerate(pts): b.append(line(f"M{n(T(d))} {n(base)}V{n(Y(v))}", "stem") + f'<circle class="now own" cx="{n(T(d))}" cy="{n(Y(v))}" r="5" data-tip="{d.day} {MON[d.month-1]}: {"about " if ap else ""}${v:.2f}"/>')
    b.append(text(T(pts[0][0]) - (0 if wide else 10), Y(pts[0][1]) - (14 if wide else -5), f"${pts[0][1]:.2f}", "label strong", "middle" if wide else "end") + text(T(pts[3][0]), Y(pts[3][1]) - 14, ("about " if wide else "") + f"${pts[3][1]:.2f}", "label strong", "middle"))
    for d in (date(2025, 10, 1), date(2026, 1, 1), date(2026, 4, 1), date(2026, 7, 1), date(2026, 10, 1)):
        b.append(line(f"M{n(T(d))} {n(base)}v6", "axis") + text(T(d) + 3, base + 21, "2026" if d.month == 1 and not wide else MON[d.month-1] + (f" {d.year}" if wide and (d.month == 1 or d.year == 2025) else ""), "label"))
    save(name, width, base + 28, "".join(b), "What 10 million rials fetched in dollars", f"More than {y0:.2f} dollars in October 2025, worked out from the report that the rial lost more than half its value in a year. {pts[0][1]:.2f} on 2 October 2026, {pts[1][1]:.2f} on 3 October, and about {pts[3][1]:.2f} on 28 and 30 November. No rate is held for the months between.")

def basket(name, width):
    wide = width > 500; left = 250 if wide else 0; full = width - left - 2; b = []; y = 8; order = [("Counted by Iran's central bank", [2]), ("Counted outside Iran", [0, 1]), ("On the currency market", [3])]
    for head, ids in order:
        y += 18; b.append(text(0, y, head, "label strong")); y += 10
        for r in (D["buys"][i] for i in ids):
            if wide: b.append(text(0, y + 21, r["label"], "label name")); by = y
            else: b.append(text(0, y + 15, r["label"], "label name")); by = y + 22
            w = full * r["left"] / 100; less = r.get("less_than")
            b.append(f'<rect class="lost" x="{n(left+w)}" y="{n(by+.75)}" width="{n(full-w)}" height="28.5"/><rect class="bar own" x="{n(left)}" y="{n(by)}" width="{n(w)}" height="30"/>' + text(left + w + 10, by + 20.5, ("less than " if less else "") + f"{r['left']:.0f} of 100", "label strong")); y = by + 42
        y += 6
    if wide: b.append(line(f"M{n(left)} 34V{n(y-14)}", "axis"))
    save(name, width, y - 10, "".join(b), "What the same money buys, compared with a year earlier", " ".join(f"{r['label']}: {'less than ' if r.get('less_than') else ''}{r['left']:.0f} of every 100 ({r['basis']})." for r in D["buys"]))

for f in (forecast, inflation, market, dollars, basket): f(f"economy-{f.__name__}-wide", 720); f(f"economy-{f.__name__}-narrow", 340)

def table(cap, head, rows): return f'<table><caption>{escape(cap)}</caption><thead><tr>' + "".join(f'<th scope="col">{escape(h)}</th>' for h in head) + "</tr></thead><tbody>" + "".join(f'<tr><th scope="row">{escape(str(r[0]))}</th>' + "".join(f"<td>{escape(str(c))}</td>" for c in r[1:]) + "</tr>" for r in rows) + "</tbody></table>\n"
nice = lambda s: f"{day(s).day} {day(s):%B %Y}"
OUT["charts/economy-forecast-table.html"] = table("Expected growth in 2026, percent", ["Country", "January", "July", "Change, points", "Source"], [(r["country"], sign(r["january"]), sign(r["july"]), sign(r["change"]), "IMF" if r["country"] == "Iran" else "Reuters poll median") for r in D["gdp"]["rows"]])
OUT["charts/economy-inflation-table.html"] = table("Rise in prices over a year", ["Published by", "Period", "Covers", "Percent"], [(r["who"] + (f", carried by the {r['carried_by']}" if r.get("carried_by") else ""), r["when"], r["what"], ("more than " if r.get("more_than") else "") + str(r["pct"])) for r in D["inflation"]])
OUT["charts/economy-market-table.html"] = table("Brent crude, US dollars a barrel", ["Date", "Price", "Kind"], [(nice(o["date"]), f"{o['value']:.2f}", "Spot") for o in D["brent"]["spot"]] + [(nice(o["date"]), f"{o['usd']:.2f}", "Futures, " + o["kind"]) for o in D["brent"]["futures"]]) + table("Iranian crude", ["Period", "Barrels a day", "Measure"], [(c["when"], f"{c['bpd']:,}", "Reaching China") for c in D["crude"]["china"]] + [("September 2026", "0", "Leaving Iran")])
OUT["charts/economy-dollars-table.html"] = table("Rials for one US dollar, free market", ["Date", "Rials", "Dollars for 10 million rials"], [(nice(D["rial"]["year_earlier"]["date"]) + ", worked out", f"fewer than {D['rial']['year_earlier']['fewer_than']:,}", f"more than {1e7/D['rial']['year_earlier']['fewer_than']:.2f}")] + [(nice(p["date"]), ("about " if p.get("approx") else "") + f"{p['rials']:,}", ("about " if p.get("approx") else "") + f"{1e7/p['rials']:.2f}") for p in D["rial"]["points"]])
OUT["charts/economy-basket-table.html"] = table("What the same money still buys", ["Measure", "Of every 100 a year earlier", "Worked out from"], [(r["label"], ("less than " if r.get("less_than") else "") + f"{r['left']:.0f}", r["basis"]) for r in D["buys"]])
if __name__ == "__main__": sys.exit(write("economy charts"))
