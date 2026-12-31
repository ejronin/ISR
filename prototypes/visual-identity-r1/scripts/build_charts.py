"""Render every chart as themeable SVG (colors come from CSS custom properties).

Inputs: data/aggregates.json (approved aggregates) and data/fixtures.json
(synthetic). Economic charts are in build_economy.py, maps in build_maps.py.
Standard library only. --check verifies the committed files.

Encoding rules, applied everywhere:
  solid record ink      something is recorded
  bracket, no fill      reviewed, nothing recorded (this is not zero)
  hatching              not reviewed, or outside the coverage window
  two facing-away brackets   sources disagree; no midpoint is drawn
"""
import json, sys
from datetime import date, timedelta

from chartlib import MON, OUT, ROOT, n, save, text, write
A = json.loads((ROOT / "data/aggregates.json").read_text(encoding="utf-8")); F = json.loads((ROOT / "data/fixtures.json").read_text(encoding="utf-8"))
DAYS = {date.fromisoformat(d["date"]): d["records"] for d in A["coverage"]["days"]}
FIRST, LAST = min(DAYS), max(DAYS); AFTER = {date.fromisoformat(k): v for k, v in A["after_coverage"]["records_by_day"].items()}; END = date.fromisoformat(A["after_coverage"]["last_entry"])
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

register("register-wide", 1200); register("register-mid", 700); raster("calendar-wide", 34, 34, 48, True); raster("calendar-narrow", 9.7, 24, 38, False)
intervals("intervals-wide", 720, 190, False); intervals("intervals-narrow", 340, 0, True)
OUT["charts/register-table.html"] = '<table><caption>Entries by month</caption><thead><tr><th scope="col">Month</th><th scope="col">Days reviewed</th><th scope="col">Days with entries</th><th scope="col">None recorded</th><th scope="col">Entries</th></tr></thead><tbody>' + "".join(
    f'<tr><th scope="row">{m:%B}</th>' + (lambda ds, af: (f"<td>{len(ds)}</td><td>{sum(v > 0 for v in ds)}</td><td>{sum(v == 0 for v in ds)}</td><td>{sum(ds)}{f' + {af} not closed' if af else ''}</td>") if ds else f'<td colspan="3">Coverage not closed</td><td>{af} not closed</td>')(
        [v for k, v in DAYS.items() if (k.year, k.month) == (m.year, m.month)], sum(v for k, v in AFTER.items() if (k.year, k.month) == (m.year, m.month))) + "</tr>" for m in months()) + "</tbody></table>\n"
if __name__ == "__main__": sys.exit(write("charts"))
