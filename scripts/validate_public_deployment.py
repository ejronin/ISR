#!/usr/bin/env python3
"""Validate the generated current record and bound release inside a Pages tree."""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path


FORBIDDEN_INITIAL_CONTENT = (
    "Reviewed through 2026-08-20 15:59 ET",
    ">108</b><span>current chronology records",
    "ATLAS / TIMELINE / ANALYSIS / MOU / SOURCES",
    "current-update-20260824.js",
    "snapshots/",
    "Open archived records",
)


def fail(message: str) -> None:
    raise SystemExit(f"FAIL: {message}")


def canonical_text_bytes(path: Path) -> bytes:
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        fail(f"deployment file is missing: {path}")
    return text.replace("\r\n", "\n").replace("\r", "\n").encode("utf-8")


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def integrity(data: bytes) -> str:
    return "sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode("ascii")


def validate_asset(site: Path, asset: dict, role: str, extension: str, hash_basis: str = "UTF8_LF_NORMALIZED") -> None:
    if asset.get("role") != role:
        fail(f"public release {role} role mismatch")
    expected_path = f"assets/releases/{asset.get('name')}.{asset.get('sha256')}.{extension}"
    if asset.get("path") != expected_path:
        fail(f"public release {role} is not content-addressed")
    data = (site / expected_path).read_bytes() if hash_basis == "BINARY_BYTES" else canonical_text_bytes(site / expected_path)
    if digest(data) != asset.get("sha256") or len(data) != asset.get("bytes"):
        fail(f"deployed {role} bytes do not match the public release manifest")
    if integrity(data) != asset.get("integrity"):
        fail(f"deployed {role} SRI does not match the public release manifest")
    if asset.get("hash_basis") != hash_basis:
        fail(f"public release {role} hash basis mismatch")


def validate_deployed_flag(site: Path, asset: dict) -> None:
    validate_asset(site, asset, "state_flag", "svg")
    if not re.fullmatch(r"[a-z]{2}", asset.get("code") or "") or not asset.get("label"):
        fail("public release state-flag identity is invalid")
    text = canonical_text_bytes(site / asset["path"]).decode("utf-8")
    lowered = text.lower()
    if "<!doctype" in lowered or "<!entity" in lowered:
        fail("deployed state flag contains a forbidden document declaration")
    try:
        svg = ET.fromstring(text)
    except ET.ParseError as error:
        fail(f"deployed state flag is malformed XML: {error}")
    forbidden = {"script", "foreignobject", "iframe", "object", "embed", "audio", "video", "animate", "animatemotion", "animatetransform", "set"}
    for node in svg.iter():
        if node.tag.rsplit("}", 1)[-1].lower() in forbidden:
            fail("deployed state flag contains active content")
        for raw_name, raw_value in node.attrib.items():
            name = raw_name.rsplit("}", 1)[-1].lower()
            value = str(raw_value).lower()
            if name.startswith("on") or "url(" in value or "javascript:" in value or "data:" in value or "@import" in value or "expression(" in value:
                fail("deployed state flag contains an unsafe attribute")
            if name in {"href", "src"} and value and not value.startswith("#"):
                fail("deployed state flag contains an external resource reference")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-root", default=".")
    parser.add_argument("--require-build-info", action="store_true")
    args = parser.parse_args()
    site = Path(args.site_root).resolve()
    manifest_path = site / "data/public-release.json"
    state_path = site / "data/public-current-state.json"
    if not manifest_path.is_file():
        fail("data/public-release.json was not generated into the Pages artifact")
    if not state_path.is_file():
        fail("data/public-current-state.json was not generated into the Pages artifact")
    manifest = json.loads(canonical_text_bytes(manifest_path).decode("utf-8"))
    state_bytes = canonical_text_bytes(state_path)
    state = json.loads(state_bytes.decode("utf-8"))

    if manifest.get("artifact_role") != "PUBLIC_APPLICATION_RELEASE_MANIFEST":
        fail("public release manifest role mismatch")
    if manifest.get("generated_timestamp_included") is not False:
        fail("public release manifest must remain deterministic")
    if not re.fullmatch(r"public-release-v1-[a-f0-9]{16}", manifest.get("release_identity") or ""):
        fail("public release identity mismatch")
    current = manifest.get("current_state") or {}
    if current.get("path") != "data/public-current-state.json":
        fail("public release current-state path mismatch")
    if current.get("sha256") != digest(state_bytes) or current.get("bytes") != len(state_bytes):
        fail("deployed current-state bytes do not match the public release manifest")
    release = state.get("release") or {}
    if current.get("release_identity") != release.get("release_identity"):
        fail("deployed application and current-state release identities differ")
    if current.get("input_set_sha256") != release.get("input_set_sha256"):
        fail("deployed application and current-state input identities differ")
    if current.get("current_osint_cutoff") != release.get("current_osint_cutoff"):
        fail("deployed application and current-state cutoffs differ")
    chronology_count = state.get("counts", {}).get("chronology_records")
    if not isinstance(chronology_count, int) or chronology_count < 1 or len(state.get("chronology", [])) != chronology_count:
        fail("deployed current-state chronology does not match its derived count")

    bootstrap_block = manifest.get("neutral_bootstrap") or {}
    if bootstrap_block.get("protocol") != "atlas-release-bootstrap-v1":
        fail("neutral bootstrap protocol mismatch")
    bootstrap = bootstrap_block.get("asset") or {}
    application = manifest.get("application") or {}
    assets = application.get("assets") or []
    expected_roles = {
        "map_runtime", "graph_runtime", "base_runtime", "visualization_runtime", "reader_support", "page_registry",
        "map_stylesheet", "stylesheet", "reader_stylesheet",
        "reference_geography", "entrypoint",
        "maplibre_runtime", "maplibre_shared", "maplibre_worker", "maplibre_stylesheet",
        "echarts_runtime",
    }
    role_counts = {role: sum(asset.get("role") == role for asset in assets) for role in expected_roles}
    if any(count != 1 for count in role_counts.values()) or any(asset.get("role") not in expected_roles | {"evidence_image", "font", "state_flag"} for asset in assets):
        fail("public release application asset inventory is incomplete")
    by_role = {asset["role"]: asset for asset in assets}
    validate_asset(site, bootstrap, "bootstrap", "js")
    validate_asset(site, by_role["map_runtime"], "map_runtime", "js")
    validate_asset(site, by_role["graph_runtime"], "graph_runtime", "js")
    validate_asset(site, by_role["base_runtime"], "base_runtime", "js")
    validate_asset(site, by_role["visualization_runtime"], "visualization_runtime", "js")
    validate_asset(site, by_role["reader_support"], "reader_support", "js")
    validate_asset(site, by_role["page_registry"], "page_registry", "js")
    validate_asset(site, by_role["map_stylesheet"], "map_stylesheet", "css")
    validate_asset(site, by_role["stylesheet"], "stylesheet", "css")
    validate_asset(site, by_role["reader_stylesheet"], "reader_stylesheet", "css")
    validate_asset(site, by_role["reference_geography"], "reference_geography", "geojson")
    validate_asset(site, by_role["entrypoint"], "entrypoint", "js")
    validate_asset(site, by_role["maplibre_runtime"], "maplibre_runtime", "js")
    validate_asset(site, by_role["maplibre_shared"], "maplibre_shared", "js")
    validate_asset(site, by_role["maplibre_worker"], "maplibre_worker", "js")
    validate_asset(site, by_role["maplibre_stylesheet"], "maplibre_stylesheet", "css")
    validate_asset(site, by_role["echarts_runtime"], "echarts_runtime", "js")
    capability = application.get("capabilities", {}).get("maplibre", {})
    if capability.get("version") != "6.11.2" or capability.get("loading") != "lazy" or capability.get("fallback") != "leaflet" or capability.get("same_origin_only") is not True:
        fail("MapLibre capability contract mismatch")
    for key, role in (("runtime", "maplibre_runtime"), ("shared", "maplibre_shared"), ("worker", "maplibre_worker"), ("stylesheet", "maplibre_stylesheet")):
        if capability.get(key, {}).get("path") != by_role[role].get("path"):
            fail(f"MapLibre capability {key} pointer mismatch")
    echarts = application.get("capabilities", {}).get("echarts", {})
    if echarts.get("version") != "6.1.0" or echarts.get("profile") != "simple" or echarts.get("loading") != "lazy" or echarts.get("same_origin_only") is not True:
        fail("ECharts capability contract mismatch")
    if echarts.get("runtime", {}).get("path") != by_role["echarts_runtime"].get("path"):
        fail("ECharts capability runtime pointer mismatch")
    evidence_images = [asset for asset in assets if asset.get("role") == "evidence_image"]
    for asset in evidence_images:
        extension = str(asset.get("path") or "").rsplit(".", 1)[-1]
        if extension not in {"png", "jpg", "webp"}:
            fail("public release evidence-image extension is unsupported")
        validate_asset(site, asset, "evidence_image", extension, "BINARY_BYTES")
    state_flags = [asset for asset in assets if asset.get("role") == "state_flag"]
    if len({asset.get("code") for asset in state_flags}) != len(state_flags):
        fail("public release state-flag codes are duplicated")
    for asset in state_flags:
        validate_deployed_flag(site, asset)
    fonts = [asset for asset in assets if asset.get("role") == "font"]
    if application.get("fonts") != [asset.get("path") for asset in fonts]:
        fail("public release font inventory mismatch")
    for asset in fonts:
        validate_asset(site, asset, "font", "woff", "BINARY_BYTES")
        if (site / asset["path"]).read_bytes()[:4] != b"wOFF":
            fail("deployed font is not WOFF 1.0")
    shell_css = canonical_text_bytes(site / by_role["stylesheet"]["path"]).decode("utf-8")
    if sorted(re.findall(r'url\("\./([^"]+\.woff)"\)', shell_css)) != sorted(asset["path"].rsplit("/", 1)[-1] for asset in fonts):
        fail("deployed stylesheet and signed fonts do not match")
    if application.get("runtime") != [
        by_role["map_runtime"].get("path"),
        by_role["graph_runtime"].get("path"),
        by_role["base_runtime"].get("path"),
        by_role["visualization_runtime"].get("path"),
        by_role["reader_support"].get("path"),
        by_role["page_registry"].get("path"),
    ]:
        fail("public release runtime pointers mismatch")
    if application.get("stylesheets") != [
        by_role["map_stylesheet"].get("path"),
        by_role["stylesheet"].get("path"),
        by_role["reader_stylesheet"].get("path"),
    ]:
        fail("public release stylesheet inventory mismatch")
    if application.get("stylesheet") != by_role["stylesheet"].get("path"):
        fail("public release stylesheet pointer mismatch")
    if application.get("reference_geography") != by_role["reference_geography"].get("path"):
        fail("public release reference-geography pointer mismatch")
    if application.get("evidence_images") != [asset.get("path") for asset in evidence_images]:
        fail("public release evidence-image inventory mismatch")
    if application.get("state_flags") != state_flags:
        fail("public release state-flag inventory mismatch")
    if application.get("entrypoint") != by_role["entrypoint"].get("path"):
        fail("public release entrypoint pointer mismatch")

    index = canonical_text_bytes(site / "index.html").decode("utf-8")
    required_first_paint = (
        'id="atlas-root"',
        'data-first-paint-shell="guide"',
        "THE 2026 IRAN WAR GUIDE",
        "Preparing the current evidence record…",
    )
    if not all(token in index for token in required_first_paint):
        fail("Guide first-paint shell is missing or incomplete")
    if "Loading the latest Atlas data…" in index or "Current Atlas" in index:
        fail("retired theatrical loading presentation remains in the initial document")
    if any(token in index for token in FORBIDDEN_INITIAL_CONTENT):
        fail("obsolete current content remains in the initial public document")
    script_tags = re.findall(r"<script\b[^>]*\bsrc=\"[^\"]+\"[^>]*>", index, re.I)
    if len(script_tags) != 1:
        fail(f"initial document must load one neutral bootstrap; found {len(script_tags)} scripts")
    script = script_tags[0]
    required_attributes = (
        f'src="{bootstrap["path"]}"',
        f'integrity="{bootstrap["integrity"]}"',
        'crossorigin="anonymous"',
        f'data-bootstrap-sha256="{bootstrap["sha256"]}"',
        'data-atlas-entry="bootstrap"',
    )
    if not all(attribute in script for attribute in required_attributes):
        fail("initial document does not bind the exact manifest-authorized bootstrap")
    if re.search(r'<script\b[^>]*\bsrc="js/public-app\.js', index, re.I):
        fail("initial document executes mutable application bytes directly")
    if re.search(r'<link\b[^>]*\bhref="css/public-shell\.css', index, re.I):
        fail("initial document activates mutable application CSS directly")
    if 'meta name="atlas-bootstrap-protocol" content="atlas-release-bootstrap-v1"' not in index:
        fail("neutral bootstrap protocol marker is missing")
    csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', index)
    if not csp or "worker-src 'self'" not in csp.group(1) or "'unsafe-eval'" in csp.group(1):
        fail("MapLibre worker CSP must be limited to same-origin and must not permit unsafe-eval")

    if args.require_build_info and not (site / "build-info.json").is_file():
        fail("build-info.json is missing from the Pages artifact")

    compressed = gzip.compress(state_bytes, compresslevel=9, mtime=0)
    print(
        "public-deployment validation: PASS - "
        f"{manifest['release_identity']}; content-addressed bootstrap/application; {chronology_count} records; "
        f"model={len(state_bytes)} bytes; gzip-9={len(compressed)} bytes"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
