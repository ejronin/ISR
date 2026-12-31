"""tokens.json to css/tokens.css, plus measured contrast and color-vision separation for both palettes.

Run: python scripts/build_tokens.py [--check]
"""
import itertools, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
T = json.loads((ROOT / "tokens/tokens.json").read_text("utf-8"))
FONTS = [("Guide Gothic", "GuideGothicRegular", "400 500", "normal"), ("Guide Gothic", "GuideGothicItalic", "400 500", "italic"), ("Guide Gothic", "GuideGothicSemiBold", "600 900", "normal"),
         ("Guide Roman", "GuideRomanRegular", "400 500", "normal"), ("Guide Roman", "GuideRomanItalic", "400 500", "italic"), ("Guide Roman", "GuideRomanBold", "600 900", "normal")]
# Machado, Oliveira and Fernandes (2009), full severity, on linear RGB
SEEING = {"typical": [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
          "protanopia": [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]],
          "deuteranopia": [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.011820, .042940, .968881]],
          "tritanopia": [[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .303900]]}


def linear(h):
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]


def ratio(a, b):
    a, b = (sum(w * v for w, v in zip((.2126, .7152, .0722), linear(c))) for c in (a, b))
    return (max(a, b) + .05) / (min(a, b) + .05)


def oklab(rgb):
    r, g, b = (max(0, min(1, v)) for v in rgb)
    l, m, s = (x ** (1 / 3) for x in (.4122214708 * r + .5363325363 * g + .0514459740 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b))
    return .2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s


def apart(a, b, how):
    see = lambda c: oklab([sum(k * v for k, v in zip(row, linear(c))) for row in SEEING[how]])
    return 100 * sum((x - y) ** 2 for x, y in zip(see(a), see(b))) ** .5


def measure():
    out = {}
    for name, themes in T["palettes"].items():
        for theme, c in themes.items():
            pairs = [dict(text=a, on=b, need=n, ratio=round(ratio(c[a], c[b]), 2)) for a, b, n in T["contrast"]]
            roles = [dict(pair=[a, b], **{how: round(apart(c[a], c[b], how), 1) for how in SEEING}) for a, b in itertools.combinations(("record", "statement", "note"), 2)]
            out[f"{name}/{theme}"] = dict(contrast=pairs, apart=roles)
    return out


def css():
    lines = ["/* Built by scripts/build_tokens.py from tokens/tokens.json. Do not edit. */"]
    lines += [f'@font-face {{ font-family: "{fam}"; src: url("../../../assets/fonts/{f}.woff") format("woff"); font-weight: {w}; font-style: {s}; font-display: swap; }}' for fam, f, w, s in FONTS]
    block = lambda c: " ".join(f"--{k}: {v};" for k, v in c.items())
    lines.append(":root { color-scheme: light dark; " + block(T["fixed"]) + " }")
    for name, themes in T["palettes"].items():
        at = "" if name == "brackets" else f'[data-palette="{name}"]'
        dark, light = f':root{at}:not([data-theme="light"])', f":root{at}"
        lines += [f'{light} {{ {block(themes["paper"])} }}', f'@media (prefers-color-scheme: dark) {{ {dark} {{ {block(themes["night"])} }} }}', f':root{at}[data-theme="dark"] {{ {block(themes["night"])} }}']
    # fixed swatches so that both palettes and both themes can be shown side by side
    lines += [f'.p-{n}-{t} {{ {block(c)} background: var(--ground); color: var(--ink); }}' for n, th in T["palettes"].items() for t, c in th.items()]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    results = measure()
    files = {ROOT / "css/tokens.css": css(), ROOT / "tokens/measured.json": json.dumps(results, indent=1) + "\n"}
    for path, text in files.items():
        if "--check" in sys.argv:
            if path.read_text("utf-8") != text: sys.exit(f"out of date: {path.name}")
        else: path.write_text(text, "utf-8", newline="\n")
    low = [(k, p) for k, r in results.items() for p in r["contrast"] if p["ratio"] < p["need"]]
    if low: sys.exit(f"contrast: {low}")
    for k, r in results.items(): print(k, "lowest text", min(p["ratio"] for p in r["contrast"] if p["need"] == 4.5), [(x["pair"], x["typical"], x["protanopia"], x["deuteranopia"], x["tritanopia"]) for x in r["apart"]])
