"""Shared drawing helpers for the chart and map builders. Standard library only."""
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]; REPO = ROOT.parents[1]; OUT = {}
MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")

def save(name, w, h, body, title, desc):
    i = name.replace("/", "-")
    hatch = f'<defs><pattern id="{i}-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="var(--control)" stroke-width="1.6"/></pattern></defs>'
    OUT[f"charts/{name}.svg"] = (f'<svg xmlns="http://www.w3.org/2000/svg" class="chart" viewBox="0 0 {n(w)} {n(h)}" role="img" aria-labelledby="{i}-t {i}-d"><title id="{i}-t">{escape(title)}</title><desc id="{i}-d">{escape(desc)}</desc>'
        + hatch + body.replace("url(#h)", f"url(#{i}-h)") + "</svg>\n")

def text(x, y, s, cls="label", anchor="start"): return f'<text class="{cls}" x="{n(x)}" y="{n(y)}" text-anchor="{anchor}">{escape(str(s))}</text>'

def write(what):
    """Write every drawing made so far, or with --check compare it with the committed file."""
    bad = False
    for p, t in OUT.items():
        f = ROOT / p
        if "--check" in sys.argv: ok = f.exists() and f.read_text(encoding="utf-8") == t; bad |= not ok; ok or print(p, "FAIL")
        else: f.write_text(t, encoding="utf-8", newline="\n")
    print(f"{what}: {len(OUT)} files", "FAIL" if bad else "PASS"); return bad
