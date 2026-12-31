#!/usr/bin/env python3
"""Validate the closed, licensed font release boundary."""
from __future__ import annotations

import hashlib
import json
import re
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_public_release as release  # noqa: E402


application = json.loads((ROOT / "data/public-release.json").read_text(encoding="utf-8"))["application"]
fonts = [asset for asset in application["assets"] if asset["role"] == "font"]
assert len(fonts) == len(release.FONT_ASSET_SPECS) == 6
assert application["fonts"] == [asset["path"] for asset in fonts]
for asset in fonts:
    data = (ROOT / asset["path"]).read_bytes()
    assert data == (ROOT / asset["source_path"]).read_bytes() and data[:4] == b"wOFF"
    assert hashlib.sha256(data).hexdigest() == asset["sha256"] and asset["path"].endswith(f".{asset['sha256']}.woff")

css = (ROOT / application["stylesheet"]).read_text(encoding="utf-8")
assert sorted(re.findall(r'url\("\./([^"]+\.woff)"\)', css)) == sorted(Path(asset["path"]).name for asset in fonts)
assert len(list((ROOT / "assets/fonts").glob("LICENSE-*-OFL.txt"))) == 2

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "assets/fonts").mkdir(parents=True)
    (root / "assets/fonts/bad.woff").write_bytes(b"<svg/>")
    try:
        release.materialize_font(root, "bad", "assets/fonts/bad.woff")
    except ValueError:
        pass
    else:
        raise AssertionError("a file that is not a font was accepted")
    (root / "shell.css").write_text('a{src:url("./unsigned.woff")}', encoding="utf-8")
    try:
        release.validate_font_references(root, {"source_path": "shell.css"}, [])
    except ValueError:
        pass
    else:
        raise AssertionError("a stylesheet reference to an unsigned font was accepted")

print("public fonts: PASS - 6 licensed WOFF files, byte-exact and referenced only through the signed stylesheet")
