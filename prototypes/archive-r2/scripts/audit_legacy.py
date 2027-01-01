"""Run the merged site's own components on the neutral fixture, for the audit and the "before" pictures.

The renderers and stylesheets are read from the repository as they are. Only the menu words, the site name and
the records are replaced in memory, so no conflict material appears. Needs Playwright and Pillow.
Run: python scripts/audit_legacy.py OUT_FOLDER
"""
import hashlib, io, json, re, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent.parent
ARCHIVE = json.loads((ROOT / "data/archive.json").read_text("utf-8"))
ACCOUNTS = json.loads((ROOT / "data/accounts.json").read_text("utf-8"))
SECTION = dict(home=0, war=1, themes=2, diplomacy=3, intelligence=4, sources=5)
FONTS = {hashlib.sha256(f.read_bytes()).hexdigest(): f.read_bytes() for f in (REPO / "assets/fonts").glob("*.woff")}


def neutral_ia():
    """public-ia.js with neutral menu words. The code is not changed."""
    text = (REPO / "js/public-ia.js").read_text("utf-8")
    text = text.replace("The 2026 Iran War Guide", "Northmoor Library")
    for key, i in SECTION.items():
        text = re.sub(r"(\{ id: '%s', slug: '%s', label: )'[^']*'" % (key, key), lambda m: m[1] + json.dumps(ARCHIVE["series"][i]["name"]), text)
    folders = iter([f["name"] for s in ARCHIVE["series"] for f in s["folders"]])  # 27 folders for 27 routes
    def rename(m):
        name = next(folders)
        return m[1] + re.sub(r"label: \"[^\"]*\", title: \"[^\"]*\"", lambda _: f"label: {json.dumps(name)}, title: {json.dumps(name)}", m[3])
    return re.sub(r"(\{ key: '[^']+', primary: '([^']+)')([^\n]*)", rename, text)


def model():
    docs = [d for d in ARCHIVE["documents"]]
    sources = [dict(source_id=d["id"], resolution="SINGLE", variants=[], registry=dict(title=d["title"], url="", publication_date=d["first"] or ""),
                    outlet_profile=dict(display_name=d["by"], country=ARCHIVE["series"][d["series"] - 1]["name"], outlet_type=d["kind"])) for d in docs]
    word = dict(supported="SUPPORTED", partial="PARTIALLY_SUPPORTED", disputed="DISPUTED", unverified="UNVERIFIED")
    events = [dict(event_id=d["id"], source_ids=[d["id"]], timeline=dict(date=d["first"], summary=d["title"], event_type=d["kind"]),
                   event=dict(event_date=d["first"], summary=d["title"], observed_fact=d["says"], event_type=d["kind"], evidence_support=word.get(d["state"], "UNKNOWN"), actors=[d["by"]], record_class=d["form"])) for d in docs if d["first"]]
    return dict(sources=dict(records=sources), chronology=events, counts=dict(chronology_records=len(events)), release=dict(current_osint_cutoff="1979-12-31", gate2_evidence_cutoff="1979-12-31"),
                datasets={"gate3.daily_coverage": dict(payload=[dict(date="1971-01-01"), dict(date="1979-12-31")])}, page_data={}, entities={})


HARNESS = """
async ([model, accounts, view]) => {
  const IA = window.AtlasPublicIA, V = window.AtlasVisualizationRenderer, root = document.getElementById('atlas-root');
  const key = {find: 'evidence.sources', events: 'timeline.chronology', accounts: 'evidence.sources'}[view];
  location.hash = IA.routeHref(key);
  const route = IA.parseRoute(location.hash);
  const byId = new Map(model.sources.records.map(r => [r.source_id, r]));
  const resolve = id => { const s = byId.get(id); return {status: 'resolved', sourceId: id, conflict: false, variants: [], identity: {title: s.registry.title, publisher: s.outlet_profile.display_name, url: null, publicationDate: s.registry.publication_date},
    selected: {sourceId: id, record: {title: s.registry.title, publisher: s.outlet_profile.display_name, url: null, publicationDate: s.registry.publication_date}}}; };
  const services = {sourceResolver: {catalog: () => model.sources.records.map(r => resolve(r.source_id)), resolve, resolveReference: r => resolve(r.source_id)},
    actorIdentity: {resolve: v => ({label: String(v)}), create: (d, v) => { const n = d.createElement('span'); n.className = 'actor-identity'; n.textContent = String(v); return n; }}, locationResolver: {resolve: () => null}};
  const context = {documentObject: document, windowObject: window, model, services, state: {}, route};
  const shell = IA.AppShell.create(document); root.replaceChildren(shell.app);
  shell.primaryHost.replaceChildren(IA.PublicNavigation.renderPrimary(document, route));
  shell.contextHost.replaceChildren(IA.PublicNavigation.renderContext(document, route));
  if (view === 'accounts') {
    const page = document.createElement('article'); page.className = 'public-page';
    page.innerHTML = '<header class="page-intro"><p class="eyebrow">Accounts</p><h1>Exchange and prices</h1></header>';
    shell.main.replaceChildren(page);
    page.append(V.createTimeSeries(context, {key: 'rate', title: 'Terns for one port mark', description: 'Month-end rate.', rows: accounts.exchange.filter(m => m.close).map(m => ({label: m.month, value: m.close})), axisName: 'terns', categoryLabel: 'Month', valueLabel: 'Terns'}));
    page.append(V.createCategoryBars(context, {key: 'spent', title: 'Spending by year', description: 'Terns.', rows: accounts.years.map(y => ({label: String(y.year), value: y.spent})), categoryLabel: 'Year', valueLabel: 'Terns'}));
  } else shell.main.replaceChildren(IA.PAGE_OWNERS[route.owner](context));
  const support = window.AtlasPublicReaderSupport; let projected = false;
  try { if (support) { support.projectShell(shell.app, context); projected = true; } } catch (e) { console.warn('projection', e.message); }
  root.className = 'atlas-ready'; root.dataset.status = 'ready';
  return projected;
}"""


def open_legacy(browser, view, width, height, scheme="light", **kw):
    page = browser.new_page(viewport=dict(width=width, height=height), color_scheme=scheme, reduced_motion="reduce", **kw)
    files = {"/public-shell.css": ("css/public-shell.css", "text/css"), "/reader.css": ("src/public-reader-layer.css", "text/css"),
             "/renderer.js": ("js/public-visualization-renderer.js", "text/javascript"), "/support.js": ("src/public-reader-layer.js", "text/javascript"),
             "/echarts.js": ("vendor/echarts/6.1.0/echarts.simple.min.js", "text/javascript")}
    def serve(route):
        path = "/" + route.request.url.split("/", 3)[3].split("#")[0].split("?")[0]
        if path == "/": return route.fulfill(content_type="text/html", body='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Merged design, neutral fixture</title><link rel="stylesheet" href="/public-shell.css"><link rel="stylesheet" href="/reader.css"><body><div id="atlas-root"></div><script src="/echarts.js"></script><script src="/ia.js"></script><script src="/renderer.js"></script><script src="/support.js"></script></body></html>')
        if path == "/ia.js": return route.fulfill(content_type="text/javascript", body=neutral_ia())
        if path in files:
            body = (REPO / files[path][0]).read_text("utf-8")
            if path == "/renderer.js": body = body.replace("cap: echartsAuthorization()", "cap: {}")
            return route.fulfill(content_type=files[path][1], body=body)
        if path.endswith(".woff"): return route.fulfill(content_type="font/woff", body=FONTS[path.rsplit("/", 1)[1].split(".")[-2]])
        return route.fulfill(status=404, body="")
    page.route("http://legacy.test/**", serve)
    page.goto("http://legacy.test/")
    page.projected = page.evaluate(HARNESS, [model(), ACCOUNTS, view])
    page.wait_for_timeout(900)
    return page


def shot(page, path, crop=None):
    image = Image.open(io.BytesIO(page.screenshot(full_page=crop is not None))).convert("RGB")
    if crop: image = image.crop((0, 0, image.width, min(image.height, crop)))
    image.save(path)


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        for view in ("find", "events", "accounts"):
            for name, w, h in (("wide", 1440, 900), ("phone", 390, 844)):
                g = open_legacy(b, view, w, h)
                g.on("console", lambda m: print(m.text))
                shot(g, out / f"legacy-{view}-{name}.png")
                print(view, name, g.projected, g.evaluate("({h:document.documentElement.scrollHeight,over:document.documentElement.scrollWidth-innerWidth})"))
        b.close()
