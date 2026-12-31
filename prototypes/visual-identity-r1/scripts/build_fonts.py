"""Subset the two open-licensed families to WOFF and rename them.

Both upstream licenses (SIL OFL 1.1) reserve the original names, so the
modified files ship as "Guide Gothic" (from Source Sans Pro 1.050) and
"Guide Roman" (from STIXGeneral 1.0.0). Run only to regenerate fonts; the
built files are committed.

  python scripts/build_fonts.py --gothic-dir DIR --roman-dir DIR
"""
import argparse, hashlib, json
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
UNICODES = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2BC, 0x2BE, 0x2BF, *range(0x2010, 0x2016),
            0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2020, 0x2021, 0x2022, 0x2026, 0x2032,
            0x2033, 0x20AC, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2248, 0x2264, 0x2265]
FACES = [
    ("gothic", "source-sans-pro-regular.ttf", "Guide Gothic", "Regular", 400, "normal"),
    ("gothic", "source-sans-pro-italic.ttf", "Guide Gothic", "Italic", 400, "italic"),
    ("gothic", "source-sans-pro-semibold.ttf", "Guide Gothic", "SemiBold", 600, "normal"),
    ("roman", "STIXGeneral.ttf", "Guide Roman", "Regular", 400, "normal"),
    ("roman", "STIXGeneralItalic.ttf", "Guide Roman", "Italic", 400, "italic"),
    ("roman", "STIXGeneralBol.ttf", "Guide Roman", "Bold", 700, "normal"),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--gothic-dir", required=True, type=Path)
    ap.add_argument("--roman-dir", required=True, type=Path)
    a = ap.parse_args()
    manifest = []
    for kind, src, family, style, weight, slope in FACES:
        path = (a.gothic_dir if kind == "gothic" else a.roman_dir) / src
        font = TTFont(path, recalcTimestamp=False)
        opt = subset.Options(layout_features=["kern", "liga", "tnum", "pnum", "lnum", "onum", "case", "mark", "ccmp", "locl"],
                             name_IDs=["*"], notdef_outline=True, hinting=True, recalc_timestamp=False)
        s = subset.Subsetter(opt); s.populate(unicodes=UNICODES); s.subset(font)
        for rec in list(font["name"].names):
            if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 18, 20):
                font["name"].names.remove(rec)
        full = f"{family} {style}"
        for nid, val in ((1, full if style == "SemiBold" else family), (2, "Regular" if style == "SemiBold" else style),
                         (3, f"guide-identity-r1:{full}"), (4, full), (6, full.replace(" ", "")), (16, family), (17, style)):
            font["name"].setName(val, nid, 3, 1, 0x409); font["name"].setName(val, nid, 1, 0, 0)
        font["OS/2"].usWeightClass = weight; font["OS/2"].fsType = 0
        if "CFF " in font: raise SystemExit("expected TrueType outlines")
        font.flavor = "woff"
        out = ROOT / "fonts" / f"{full.replace(' ', '')}.woff"
        font.save(out, reorderTables=True)
        manifest.append({"file": out.name, "family": family, "weight": weight, "style": slope,
                         "upstream_file": src, "upstream_sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                         "sha256": hashlib.sha256(out.read_bytes()).hexdigest(), "bytes": out.stat().st_size, "license": "SIL OFL 1.1"})
    (ROOT / "fonts/manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")
    for m in manifest: print(m["file"], m["bytes"])

if __name__ == "__main__": main()
