"""Draw the mark, wordmark, lockups, state glyphs and interface icons as editable SVG.

The mark is two citation brackets on a 28-unit grid with 5-unit strokes. The
statement bracket [ opens to the right; the record bracket ] closes it. Together
they read as a G for Guide. Where they share a corner the ink turns dark.
--check verifies the committed files.
"""
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[1]
T = json.loads((ROOT / "tokens/tokens.json").read_text(encoding="utf-8")); C = {c["name"]: c for c in T["color"]}
S = "M2 2H25V7H7V21H13V26H2Z"            # statement bracket, less the shared corner
R = "M13 12H26V26H18V21H21V17H13Z"        # record bracket, less the shared corner
M = "M13 21H18V26H13Z"                    # shared corner
S16, R16, M16 = "M1 1H14V4H4V12H7V15H1Z", "M7 7H15V15H10V12H12V10H7Z", "M7 12H10V15H7Z"   # pixel-fitted
OUT = {}

def svg(name, box, body, title=None, extra=""):
    label = f' role="img" aria-label="{title}"' if title else ' aria-hidden="true"'
    OUT[name] = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"{label}{extra}>' + (f"<title>{title}</title>" if title else "") + body + "</svg>\n"

def mark(th=None, one=None, paths=(S, R, M)):
    if one: return f'<path fill="{one}" d="{paths[0]}"/><path fill="{one}" d="{paths[1]}"/><path fill="{one}" d="M14 21H17V26H14Z"/>'  # hairlines keep the corner legible
    c = (lambda n: C[n][th]) if th else (lambda n: f"var(--{n})")
    return "".join(f'<path class="mark-{n}" fill="{c(n)}" d="{p}"/>' for n, p in zip(("statement", "record", "met"), paths))

def kerning(font):
    pairs = {}
    if "GPOS" not in font: return lambda a, b: 0
    g = font["GPOS"].table; idx = {i for f in g.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    subs = []
    for i in sorted(idx):
        for st in g.LookupList.Lookup[i].SubTable:
            st = getattr(st, "ExtSubTable", st)
            if st.LookupType == 2: subs.append(st)
    def k(a, b):
        for st in subs:
            if a not in st.Coverage.glyphs: continue
            if st.Format == 1:
                for p in st.PairSet[st.Coverage.glyphs.index(a)].PairValueRecord:
                    if p.SecondGlyph == b: return getattr(p.Value1, "XAdvance", 0) or 0
            else:
                v = st.Class1Record[st.ClassDef1.classDefs.get(a, 0)].Class2Record[st.ClassDef2.classDefs.get(b, 0)].Value1
                return getattr(v, "XAdvance", 0) or 0
        return 0
    return k

FONT = TTFont(ROOT / "fonts/GuideGothicSemiBold.woff"); CMAP, GS, KERN = FONT.getBestCmap(), FONT.getGlyphSet(), kerning(FONT)
def outline(text, x, y, size, track=-0.012):
    s = size / FONT["head"].unitsPerEm; d = []; prev = None
    for ch in text:
        g = CMAP[ord(ch)]
        if prev: x += KERN(prev, g) * s + track * size
        pen = SVGPathPen(GS, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")); GS[g].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); d.append(pen.getCommands())
        x += FONT["hmtx"][g][0] * s; prev = g
    return "".join(d), x

NAME = "The 2026 Iran War Guide"
def words(lines, x, y0, size, lead, fill):
    out, w = "", 0
    for i, l in enumerate(lines):
        d, e = outline(l, x, y0 + i * lead, size); out += f'<path class="word word-{i+1}" fill="{fill}" d="{d}"/>'; w = max(w, e)
    return out, w

for th in ("paper", "night"):
    svg(f"logo/mark-{th}.svg", "0 0 28 28", mark(th), NAME)
    b, w = words(["The 2026", "Iran War Guide"], 34, 12.6, 14.6, 13.2, C["ink"][th]); svg(f"logo/lockup-{th}.svg", f"0 0 {w+2:.1f} 28", mark(th) + b, NAME)
    b, w = words([NAME], 34, 20.2, 18, 0, C["ink"][th]); svg(f"logo/lockup-line-{th}.svg", f"0 0 {w+2:.1f} 28", mark(th) + b, NAME)
svg("logo/mark-one-ink.svg", "0 0 28 28", mark(one="#0c2830"), NAME)
svg("logo/mark-one-ink-reversed.svg", "0 0 28 28", mark(one="#ffffff"), NAME)
b, w = words([NAME], 2, 20.2, 18, 0, "#0c2830"); svg("logo/wordmark.svg", f"0 0 {w+2:.1f} 28", b, NAME)
svg("logo/favicon.svg", "0 0 16 16", mark("paper", paths=(S16, R16, M16)), NAME)
b, w = words(["The 2026", "Iran War Guide"], 34, 12.6, 14.6, 13.2, "var(--ink)"); svg("logo/lockup-live.svg", f"0 0 {w+2:.1f} 28", mark() + b, NAME, ' class="lockup"')
svg("logo/mark-live.svg", "0 0 28 28", mark(), None, ' class="mark"')
OUT["logo/mark.txt"] = "[=====\n[\n[   ===]\n[      ]\n[==#===]\n\nThe 2026 Iran War Guide\n"

# State glyphs: 24-unit grid, 3-unit strokes, same brackets.
L = "M3 4H10V7H6V17H10V20H3Z"; Rb = "M21 4H14V7H18V17H14V20H21Z"
def st(name, body): svg(f"icons/state-{name}.svg", "0 0 24 24", body, None, ' class="state-glyph"')
stm, rec, met, ctl = "var(--statement-text)", "var(--record)", "var(--met)", "var(--control)"
st("supported", f'<path fill="{stm}" d="{L}"/><path fill="{rec}" d="{Rb}"/><path fill="{met}" d="M8 9H16V15H8Z"/>')
st("partial", f'<path fill="{stm}" d="{L}"/><path fill="{rec}" d="{Rb}"/><path fill="{met}" d="M8 9H12V15H8Z"/><path fill="none" stroke="{met}" stroke-width="1.5" d="M12 9.75H15.25V14.25H12"/>')
st("disputed", f'<path fill="{rec}" d="M10 4H3V7H7V17H3V20H10Z"/><path fill="{stm}" d="M14 4H21V7H17V17H21V20H14Z"/>')
st("unverified", f'<path fill="{stm}" d="{L}"/><path fill="none" stroke="{ctl}" stroke-width="2" stroke-dasharray="2.5 2.5" d="M14 5.5H19.5V18.5H14"/>')
st("none-recorded", f'<path fill="{ctl}" d="{L}"/><path fill="{ctl}" d="{Rb}"/>')
st("zero", f'<path fill="{rec}" d="{L}"/><path fill="{rec}" d="{Rb}"/><path fill="none" stroke="{rec}" stroke-width="2" d="M12 8.5C10.4 8.5 9.8 10 9.8 12S10.4 15.5 12 15.5 14.2 14 14.2 12 13.6 8.5 12 8.5Z"/>')
st("not-reviewed", f'<path fill="none" stroke="{ctl}" stroke-width="2" stroke-dasharray="2.5 2.5" d="M10 5.5H4.5V18.5H10M14 5.5H19.5V18.5H14"/><path stroke="{ctl}" stroke-width="1.5" d="M9 15L15 9"/>')

# Interface icons: 24 grid, 2-unit square strokes, no curves except the lens.
def ic(name, d): svg(f"icons/{name}.svg", "0 0 24 24", f'<path d="{d}"/>', None, ' class="icon" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"')
ic("find", "M10.5 4A6.5 6.5 0 1 1 10.5 17A6.5 6.5 0 1 1 10.5 4ZM15.5 15.5L20 20")
ic("contents", "M4 6H7M10 6H20M4 12H7M10 12H20M4 18H7M10 18H16")
ic("close", "M6 6L18 18M18 6L6 18")
ic("theme", "M4 4H20V20H4ZM12 4V20M12 8H20M12 12H20M12 16H20")
ic("document", "M6 3H15L19 7V21H6ZM15 3V7H19M9 12H16M9 16H14")
ic("day", "M4 6H20V20H4ZM8 3V6M16 3V6M4 11H20")
ic("source", "M5 4H11V20H5ZM13 4H19V20H13ZM7 8H9M15 8H17")
ic("place", "M3 6L9 4L15 6L21 4V18L15 20L9 18L3 20ZM9 4V18M15 6V20")
ic("replay", "M5 5V10H10M5 10C7 6 11 5 14 6.5S19 12 17 16 9 20 6 16")
ic("open", "M7 10L12 15L17 10")

bad = False
for p, text in OUT.items():
    f = ROOT / p
    if "--check" in sys.argv: ok = f.exists() and f.read_text(encoding="utf-8") == text; bad |= not ok; ok or print(p, "FAIL")
    else: f.write_text(text, encoding="utf-8", newline="\n")
print(f"marks: {len(OUT)} files", "FAIL" if bad else "PASS"); sys.exit(bad)
