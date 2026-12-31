"""tokens.json -> css/tokens.css, plus a measured WCAG contrast table.  --check verifies both."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]

def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)

def css(t):
    block = lambda th: "".join(f"  --{c['name']}: {c[th]};\n" for c in t["color"])
    faces = "".join(f"@font-face {{ font-family: \"{m['family']}\"; src: url(\"../fonts/{m['file']}\") format(\"woff\"); font-weight: {m['weight']}; font-style: {m['style']}; font-display: swap; }}\n"
                    for m in json.loads((ROOT / "fonts/manifest.json").read_text(encoding="utf-8")))
    o = "/* Generated from tokens/tokens.json by scripts/build_tokens.py. Do not edit. */\n" + faces
    o += ":root {\n  color-scheme: light;\n" + block("paper")
    o += f"  --gothic: {t['type']['gothic']};\n  --roman: {t['type']['roman']};\n"
    for s in t["type"]["scale"]: o += f"  --size-{s['name']}: {s['size']};\n  --line-{s['name']}: {s['line']};\n"
    for k, v in t["space"].items(): o += f"  --space-{k}: {v};\n"
    for k, v in t["grid"].items(): o += f"  --grid-{k}: {v};\n"
    for k, v in t["shape"].items(): o += f"  --{k}: {v};\n"
    for k, v in t["motion"].items(): o += f"  --motion-{k}: {v};\n"
    o += "}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme=\"light\"]) {\n    color-scheme: dark;\n" + block("night").replace("  --", "    --") + "  }\n}\n"
    o += ":root[data-theme=\"dark\"] {\n  color-scheme: dark;\n" + block("night") + "}\n"
    o += "@media (prefers-reduced-motion: reduce) {\n  :root { --motion-quick: 0.01ms; --motion-turn: 0.01ms; --motion-close: 0.01ms; --motion-reveal: 0.01ms; }\n}\n"
    return o

def contrast(t):
    col = {c["name"]: c for c in t["color"]}; rows = []
    for fg, bg, need, use in t["contrast"]:
        for th in ("paper", "night"):
            r = ratio(col[fg][th], col[bg][th])
            rows.append({"use": use, "foreground": fg, "background": bg, "theme": th, "ratio": round(r, 2), "required": need, "pass": r >= need})
    return rows

def main():
    t = json.loads((ROOT / "tokens/tokens.json").read_text(encoding="utf-8")); rows = contrast(t)
    outs = {"css/tokens.css": css(t), "tokens/contrast.json": json.dumps(rows, indent=1) + "\n"}; bad = False
    for p, text in outs.items():
        if "--check" in sys.argv: ok = (ROOT / p).read_text(encoding="utf-8") == text; bad |= not ok; print(p, "PASS" if ok else "FAIL")
        else: (ROOT / p).write_text(text, encoding="utf-8", newline="\n")
    fails = [r for r in rows if not r["pass"]]
    print(f"contrast: {len(rows) - len(fails)}/{len(rows)} pairs pass; lowest margin {min(r['ratio'] / r['required'] for r in rows):.2f}x"); [print("FAIL", r) for r in fails]
    sys.exit(bool(bad or fails))
if __name__ == "__main__": main()
