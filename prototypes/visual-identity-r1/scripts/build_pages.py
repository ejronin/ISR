"""Assemble the HTML pages from src/*.html. Standard library only; --check verifies the committed output.

Placeholders in src: {{svg:path}} inlines an SVG or HTML part, {{name}} inserts a part built below.
"""
import json, re, sys
from datetime import date
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
J = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
A, R, F, C, T, K = J("data/aggregates.json"), J("data/routes.json"), J("data/fixtures.json"), J("data/approved-copy.json"), J("tokens/tokens.json"), J("tokens/contrast.json")
PLANS = J("data/page-plans.json"); ROUTES = R["r"]; BY = {r["key"]: r for r in ROUTES}; SECTIONS = R["s"]
part = lambda p: (ROOT / p).read_text(encoding="utf-8").strip()
icon = lambda n: part(f"icons/{n}.svg")
nice = lambda iso: f"{date.fromisoformat(iso).day} {date.fromisoformat(iso):%B %Y}"
num = lambda v: f"{v:,}"

STATES = {
    "supported": ("Supported", "Statement and record agree, and the record was checked."),
    "partial": ("Partially supported", "Some of the statement is borne out. The rest is named."),
    "disputed": ("Disputed", "Sources contradict each other. Both are shown and neither is averaged."),
    "unverified": ("Unverified", "Somebody said it. No independent record has been found."),
    "none-recorded": ("None recorded", "The period or place was reviewed and nothing was found. This is not zero."),
    "zero": ("Zero reported", "A source counted and reported none."),
    "not-reviewed": ("Not yet reviewed", "Nobody has looked yet, so nothing can be concluded."),
}
ECO = J("data/economy.json")
VIEWS = {"hormuz.economy": "economy", "start.overview": "overview", "timeline.war": "timeline", "evidence.claims": "claim-checks", "evidence.sources": "source-library", "evidence.method": "methodology", "evidence.archive": "archive"}
anchor = lambda r: VIEWS.get(r["key"], "page-" + re.sub(r"[^a-z]+", "-", r["key"]))
state = lambda s: f'<span class="state">{icon("state-" + s)}{STATES[s][0]}</span>'

def index_list():
    out = ""
    for s in SECTIONS:
        links = "".join(f'<li><a class="bk" href="#{anchor(r)}">{e(r["label"])}</a></li>' for r in ROUTES if r["primary"] == s["id"])
        out += f'<details data-section="{s["id"]}" open><summary>{e(s["label"])}{icon("open")}</summary><ul>{links}</ul></details>'
    return out

def neighbours(r):
    i = ROUTES.index(r); a, b = ROUTES[i - 1] if i else None, ROUTES[i + 1] if i + 1 < len(ROUTES) else None
    link = lambda x, w: f'<a href="#{anchor(x)}">{w}: {e(x["label"])}</a>' if x else "<span></span>"
    return f'<nav class="pager" aria-label="Previous and next page">{link(a, "Previous")}{link(b, "Next")}</nav>'

def plans():
    out = ""; two = lambda n: f'<figure class="map"><div class="fits-40"><div class="wide">{part(f"charts/{n}-wide.svg")}</div><div class="narrow">{part(f"charts/{n}-narrow.svg")}</div></div></figure>'
    sheets = ('<section><h2>The region</h2>' + two("map-region") + '</section><section><h2>The Gulf, close up</h2>' + two("map-gulf") + '<p class="note">Coastlines at the 1:50 million source, and at the finer 1:10 million source for the Gulf. Land beyond the countries the Guide covers is drawn more coarsely and left unlabelled. The sheets are for finding your bearings: they show no sites, shipping lanes or events, and take no position on borders. Geography: Natural Earth 5.1.1, public domain.</p></section>')
    for r in ROUTES:
        if r["key"] in VIEWS: continue
        q, kind = PLANS["pages"][r["key"]]; steps = PLANS["layouts"][kind]
        related = "".join(f'<li><a class="bk" href="#{anchor(BY[k])}">{e(BY[k]["label"])}</a></li>' for k in r.get("related", []) if k in BY)
        sec = next(s["label"] for s in SECTIONS if s["id"] == r["primary"])
        out += (f'<article class="view" id="{anchor(r)}" data-title="{e(r["label"])}"><header class="head"><p class="crumb">{e(sec)}</p><h1 tabindex="-1">{e(r["label"])}</h1><p class="lede">{e(q)}</p>'
                f'<p class="meta"><span class="fixture">Layout plan. The live page keeps its content.</span></p></header>' + (sheets if r["key"] == "hormuz.overview" else "") +
                f'<section><h2>Reading order</h2><ol class="chain">' + "".join(f"<li><div><h3>{e(h)}</h3><p class=\"quiet\">{e(t)}</p></div></li>" for h, t in steps) + "</ol></section>"
                + (f'<section><h2>Related pages</h2><ul class="related">{related}</ul></section>' if related else "") + neighbours(r) + "</article>")
    return out

def records():
    return "".join(f'<li data-text="{e((r["title"] + " " + r["claimant"] + " " + r["kind"] + " " + r["id"]).lower())}" data-state="{r["state"]}"><a href="#{"sample-document" if r["kind"] == "Letter" else "claim-checks"}"><span class="quiet"><time datetime="{r["date"]}">{nice(r["date"])}</time><br>{r["kind"]}, {r["id"]}</span>'
                   f'<span><h2 class="record-title">{e(r["title"])}</h2><span class="quiet">{e(r["claimant"])}, {r["sources"]} source{"s" if r["sources"] > 1 else ""}</span></span>{state(r["state"])}</a></li>' for r in F["records"])

def bars(d, unknown):
    top = max(d.values())
    return '<dl class="bars">' + "".join(f'<div class="{"unknown" if k == unknown else ""}"><dt><span>{e(k)}</span><b>{num(v)}</b></dt><dd aria-hidden="true"><i class="w{round(v / top * 100)}"></i></dd></div>' for k, v in d.items()) + "</dl>"

def swatches():
    return "".join(f'<li><span class="chip" data-role="{c["name"]}"></span><div><h3>{c["name"]}</h3><p>{e(c["role"])}</p><p class="quiet">Paper {c["paper"]}, night {c["night"]}</p></div></li>' for c in T["color"])

def contrast():
    rows, seen = "", []
    for k in K:
        key = (k["foreground"], k["background"], k["use"])
        if key in seen: continue
        seen.append(key); by = {x["theme"]: x for x in K if (x["foreground"], x["background"], x["use"]) == key}
        rows += f'<tr><th scope="row">{e(k["use"])}</th><td>{k["foreground"]} on {k["background"]}</td><td>{by["paper"]["ratio"]:.2f}</td><td>{by["night"]["ratio"]:.2f}</td><td>{k["required"]}</td></tr>'
    return f'<table><caption>Measured contrast, both themes</caption><thead><tr><th scope="col">Use</th><th scope="col">Pair</th><th scope="col">Paper</th><th scope="col">Night</th><th scope="col">Required</th></tr></thead><tbody>{rows}</tbody></table>'

def strata():
    """Direction B: each day is a band, thickness by entries, empty days are voids."""
    y, b = 0.0, ""
    for d in A["coverage"]["days"]:
        h = 1.1 + d["records"] * .62; tone = min(4, 1 + d["records"] // 3)
        b += f'<rect class="{"void" if not d["records"] else f"band-{tone}"}" y="{y:.1f}" width="150" height="{h:.1f}"/>'; y += h
    return f'<svg class="core" viewBox="0 0 150 {y:.0f}" preserveAspectRatio="none" role="img" aria-label="A core sample: 258 days stacked as bands, thicker where there are more entries"><g>{b}</g></svg>'

fam, cty = A["source_families"], A["source_countries"]; days = A["coverage"]["days"]; have = sum(d["records"] > 0 for d in days)
def eco_sources():
    seen, out = set(), ""
    for g in ECO["inflation"] + [ECO["rial"], ECO["crude"], ECO["hormuz"]] :
        for s in g["sources"]:
            if s["url"] in seen: continue
            seen.add(s["url"]); host = s["url"].split("/")[2].removeprefix("www."); name = s["outlet"] or {"reuters.com": "Reuters", "ofac.treasury.gov": "US Treasury"}[host]
            out += f'<li><a href="{e(s["url"])}" rel="noreferrer">{e(name)}</a>{", record " + s["id"] if s["id"] else ", Iran country page"}</li>'
    return out + f'<li><a href="{e(ECO["brent"]["spot_source"])}" rel="noreferrer">US Energy Information Administration: Brent spot price</a> (research series, not yet accepted)</li>'

PARTS = {
    "not_held": "".join(f'<li>{icon("state-none-recorded")}{e(x)}</li>' for x in ECO["not_held"]), "eco_sources": eco_sources(), "pager_economy": neighbours(BY["hormuz.economy"]),
    "nav": index_list(), "plans": plans(), "records": records(), "strata": strata(), "swatches": swatches(), "contrast": contrast(),
    "summary": e(C["summary"]),
    "standing": "".join(f'<li><span class="quiet">{s["label"]}</span><h3>{e(s["text"])}</h3><a class="bk" href="#{anchor(BY[s["route"]])}">{e(BY[s["route"]]["label"])}</a></li>' for s in C["standing"]),
    "states": "".join(f'<li>{icon("state-" + k)}<h3>{v[0]}</h3><p class="note">{v[1]}</p></li>' for k, v in STATES.items()),
    "states5": "".join(f'<label><input type="radio" name="case-state" value="{k}"{" checked" if k == "partial" else ""}>{icon("state-" + k)}{STATES[k][0]}</label>' for k in ("supported", "partial", "disputed", "unverified", "none-recorded")),
    "state_options": "".join(f'<option value="{k}">{v[0]}</option>' for k, v in STATES.items()),
    "families": bars(fam, "Other / not classified"),
    "outside": "".join(f'<tr><th scope="row">{e(c)}</th><td>{num(v)}</td></tr>' for c, v in cty.items() if c not in ("Iran", "United Arab Emirates", "Qatar", "Saudi Arabia", "Türkiye")),
    "days": str(len(days)), "have": str(have), "none": str(len(days) - have), "entries": num(A["chronology_records"]), "sources": num(A["source_records"]), "unclassified": num(fam["Other / not classified"]),
    "first": nice(A["coverage"]["first"]), "last": nice(A["coverage"]["last"]), "since": num(sum(d["records"] for d in days) + sum(A["after_coverage"]["records_by_day"].values())), "before": str(A["before_coverage"]["records"]), "after": str(sum(A["after_coverage"]["records_by_day"].values())),
    "pager_timeline": neighbours(BY["timeline.war"]), "pager_claims": neighbours(BY["evidence.claims"]), "pager_sources": neighbours(BY["evidence.sources"]), "pager_method": neighbours(BY["evidence.method"]), "pager_archive": neighbours(BY["evidence.archive"]),
    "routes_json": json.dumps([[r["label"], next(s["label"] for s in SECTIONS if s["id"] == r["primary"]), anchor(r)] for r in ROUTES], ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c"),
    "ascii": e(part("logo/mark.txt")),
}
PARTS["chrome"] = part("src/_chrome.html")

def fill(t, name):
    for _ in range(3):
        t = re.sub(r"\{\{svg:([^}]+)\}\}", lambda m: part(m[1]), t)
        t = re.sub(r"\{\{icon:([^}]+)\}\}", lambda m: icon(m[1]), t)
        t = re.sub(r"\{\{state:([^}]+)\}\}", lambda m: state(m[1]), t)
        t = re.sub(r"\{\{(\w+)\}\}", lambda m: PARTS[m[1]], t)
    t = t.replace(f'<a class="bk" href="{name}">', f'<a class="bk" href="{name}" aria-current="page">')
    n = [0]                                     # inlined charts can appear twice on a page: keep their ids unique
    def uniq(m): n[0] += 1; return re.sub(r'((?:id="|url\(#|href="#)|aria-labelledby=")([^"\)]+)', lambda q: q[1] + " ".join(f"{i}-{n[0]}" for i in q[2].split()), m[0])
    t = re.sub(r'<svg[^>]*class="chart".*?</svg>', uniq, t, flags=re.S)
    assert "{{" not in t, name
    return t.strip() + "\n"

if __name__ == "__main__":
    bad = False; files = [p for p in sorted((ROOT / "src").glob("*.html")) if not p.name.startswith("_")]
    for p in files:
        out = fill(p.read_text(encoding="utf-8"), p.name); f = ROOT / p.name
        if "--check" in sys.argv: ok = f.exists() and f.read_text(encoding="utf-8") == out; bad |= not ok; ok or print(p.name, "FAIL")
        else: f.write_text(out, encoding="utf-8", newline="\n")
    print(f"pages: {len(files)} files", "FAIL" if bad else "PASS"); sys.exit(bad)
