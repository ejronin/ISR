"""Qualify the visual candidate. Needs Playwright with Chromium; everything else is standard library.

  python scripts/qualify.py [--built-home PATH] [--model PATH]

--built-home  text or HTML of the built site's home page; the copied findings must appear in it word for word
--model       data/public-current-state.json from a release build; re-derives the aggregates and compares
"""
import argparse, functools, hashlib, json, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]; RESULTS = []
ap = argparse.ArgumentParser(); ap.add_argument("--built-home"); ap.add_argument("--model"); OPT = ap.parse_args()
J = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
def check(name, ok, detail=""): RESULTS.append({"check": name, "result": "PASS" if ok else "FAIL", "detail": str(detail)[:600]})

class Server(ThreadingHTTPServer): request_queue_size = 256
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = Server(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"
routes = J("data/routes.json")["r"]
SITE = ["overview", "economy", "page-hormuz-overview", "timeline", "claim-checks", "sample-document", "source-library", "methodology", "archive", "page-talks-mou", "page-military-losses", "page-start-actors"]
PAGES = ["index.html", "brand.html", "motion.html", "directions.html", "compare.html"] + ["site.html#" + s for s in SITE]

AUDIT = r"""() => {
  const out = {}, vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('[hidden]') && !e.closest('.vh,.skip'); };
  const all = s => [...document.querySelectorAll(s)];
  const name = e => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map(i => document.getElementById(i)?.textContent || '').join(' ') || e.textContent || e.labels?.[0]?.textContent || e.title || '').trim();
  out.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  out.spill = all('main *').filter(e => vis(e) && !e.closest('svg,.scroll,pre,.theatre') && e.getBoundingClientRect().right > innerWidth + 1).slice(0, 4).map(e => e.tagName + '.' + e.className);
  out.unnamed = all('a,button,input,select,summary').filter(e => vis(e) && !name(e)).map(e => e.outerHTML.slice(0, 80));
  out.images = all('img:not([alt]),svg:not([aria-hidden]):not([aria-label]):not([aria-labelledby])').length;
  const ids = all('[id]').map(e => e.id); out.dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  out.refs = all('[aria-labelledby],[aria-describedby]').flatMap(e => ((e.getAttribute('aria-labelledby') || '') + ' ' + (e.getAttribute('aria-describedby') || '')).trim().split(/\s+/)).filter(i => i && !document.getElementById(i));
  out.links = all('a[href^="#"]').map(a => a.hash.slice(1)).filter(i => i && !document.getElementById(i));
  const hs = all('h1,h2,h3,h4').filter(vis).map(h => +h.tagName[1]); out.h1 = hs.filter(x => x === 1).length; out.skip = hs.some((x, i) => i && x > hs[i - 1] + 1);
  out.small = all('a,button,input,select,summary').filter(e => vis(e)).filter(e => { const r = e.getBoundingClientRect(); return (r.height < 23.5 || r.width < 23.5) && !e.closest('p,li>div,.note,td,h3,figcaption,.crumb,.pager,.foot,.margin,label'); }).map(e => e.outerHTML.slice(0, 80));
  const px = c => { const m = c.match(/[\d.]+/g).map(Number); return c.startsWith('color(srgb') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
  const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const bg = e => { const st = []; for (let n = e; n; n = n.parentElement) { const c = px(getComputedStyle(n).backgroundColor); st.push(c); if (c[3] === 1) break; } let b = [255, 255, 255]; for (const c of st.reverse()) b = over(c, b); return b; };
  out.low = []; out.texts = 0; out.min = 99;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while (t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || !vis(e) || e.closest('script,style,title,desc,noscript')) continue;
    const s = getComputedStyle(e), svg = e.closest('svg'); let b = bg(svg || e), f = svg ? s.fill : s.color; if (!/\d/.test(f)) continue;
    const m = svg && [...e.classList].find(c => c.startsWith('on-'));
    if (m) { const r = svg.querySelector('.step-' + m.slice(3)), q = getComputedStyle(r); const c = px(q.fill); c[3] = +q.fillOpacity; b = over(c, b); }
    const fg = over(px(f), b), a = lum(fg), z = lum(b), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), size = parseFloat(s.fontSize), big = size >= 24 || (size >= 18.66 && +s.fontWeight >= 600);
    out.texts++; out.min = Math.min(out.min, k); if (k < (big ? 3 : 4.5)) out.low.push([t.data.trim().slice(0, 30), +k.toFixed(2)]); }
  out.tiny = [...document.querySelectorAll('svg.chart text')].filter(vis).map(e => parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement.getBoundingClientRect().width / e.ownerSVGElement.viewBox.baseVal.width)).filter(x => x < 11.9).slice(0, 2);
  out.twice = [...document.querySelectorAll('figure')].filter(f => vis(f) && f.querySelector('.wide') && [...f.querySelectorAll('.wide,.mid,.narrow')].filter(vis).length !== 1).length;
  out.low = out.low.slice(0, 6); return out; }"""

def view_job(job):
    page, w, scheme, extra = job
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": w, "height": 844 if w < 800 else 900}, color_scheme=scheme)
        errs, ext = [], []; pg.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("request", lambda r: ext.append(r.url) if not r.url.startswith((BASE, "data:")) else None)
        pg.goto(BASE + page); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(1700)
        if extra == "text200": pg.add_style_tag(content="html{font-size:200%}")
        if extra == "spacing": pg.add_style_tag(content="*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}")
        r = pg.evaluate(AUDIT); r.update(job=f"{page} {w} {scheme} {extra}", errs=errs, ext=ext); b.close(); return r

def interactions(_):
    out = []; add = lambda n, ok, d="": out.append((n, ok, d))
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1440, "height": 900}); focus = lambda: pg.evaluate("document.activeElement.textContent.trim().slice(0,40) || document.activeElement.id")
        pg.goto(BASE + "site.html"); pg.keyboard.press("Tab"); add("Skip link is first", focus() == "Skip to content", focus())
        add("Skip link is visible on focus", pg.evaluate("(async()=>{await new Promise(r=>setTimeout(r,100));return document.activeElement.getBoundingClientRect().top>=0})()"))
        pg.keyboard.press("Enter"); add("Skip link moves to content", pg.evaluate("document.activeElement.id") == "content"); add("Skip link keeps the view", pg.locator("#overview").is_visible())
        seen, bad = 0, []; pg.goto(BASE + "site.html#archive"); pg.wait_for_timeout(300); pg.evaluate("document.activeElement.blur(); scrollTo(0,0)")
        for _ in range(45):
            pg.keyboard.press("Tab"); s = pg.evaluate("""(()=>{const e=document.activeElement,s=getComputedStyle(e),r=e.getBoundingClientRect();if(e===document.body)return null;const h=document.querySelector('.top').getBoundingClientRect();
              return {t:e.outerHTML.slice(0,70),ring:(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>=2)||s.outlineStyle==='auto',covered:!e.closest('.top,.skip')&&r.bottom<=h.bottom}})()""")
            if s is None: continue
            seen += 1
            if not s["ring"] or s["covered"]: bad.append(s)
        add("Every tab stop has a visible focus ring clear of the header", seen > 20 and not bad, f"{seen} stops {bad[:2]}")
        pg.goto(BASE + "site.html"); pg.fill("#find", "hormuz"); add("Find lists matching pages", pg.locator("#found a").count() >= 2, pg.locator("#found a").count())
        pg.focus("#find"); pg.keyboard.press("ArrowDown"); add("Down arrow reaches results", pg.evaluate("!!document.activeElement.closest('#found')"))
        pg.keyboard.press("Escape"); add("Escape closes results and returns", pg.locator("#found").is_hidden() and pg.evaluate("document.activeElement.id") == "find")
        pg.fill("#find", "timeline"); pg.keyboard.press("Enter"); pg.wait_for_timeout(200); add("Enter opens the first result", pg.url.endswith("#timeline"), pg.url); add("Focus moves to the new heading", pg.evaluate("document.activeElement.tagName") == "H1"); add("Page title changes", pg.title().startswith("Timeline"), pg.title())
        pg.go_back(); pg.wait_for_timeout(200); add("Back returns to the earlier view", pg.locator("#overview").is_visible())
        pg.fill("#find", "zzz"); add("Find explains an empty result", "No page has that name" in pg.inner_text("#found"))
        for r in ("overview", "timeline", "claim-checks"): pass
        pg.goto(BASE + "site.html#archive"); pg.fill("[name=q]", "ledger"); n = pg.locator("#results > li:visible").count(); add("Archive search filters and announces", 0 < n < 12 and pg.inner_text("#count") == f"{n} of 12 records", pg.inner_text("#count"))
        pg.fill("[name=q]", "zzz"); add("Archive empty state", pg.locator("#empty").is_visible()); pg.click("#clear"); add("Clear restores all records", pg.inner_text("#count") == "12 of 12 records")
        pg.select_option("[name=state]", "none-recorded"); add("State filter", pg.locator("#results > li:visible").count() == 1); add("Count is a live region", pg.get_attribute("#count", "role") == "status")
        pg.goto(BASE + "site.html#claim-checks")
        for s, l in (("supported", "Supported"), ("disputed", "Disputed"), ("unverified", "Unverified"), ("none-recorded", "None recorded")):
            pg.check(f"[value={s}]", force=True); add(f"Claim record shows {l}", pg.inner_text("[data-verdict-state]").strip() == l and pg.get_attribute(".meet", "data-state") == s)
        pg.click("[data-theme-toggle]"); add("Theme switches and is remembered", pg.evaluate("document.documentElement.dataset.theme") == "dark"); pg.reload(); add("Theme survives reload", pg.evaluate("document.documentElement.dataset.theme") == "dark")
        pg.click("[data-theme-toggle]"); add("Choosing the device's theme hands control back to the device", pg.evaluate("!document.documentElement.dataset.theme && !localStorage.guideTheme"))
        ground = lambda: pg.evaluate("getComputedStyle(document.documentElement).backgroundColor"); day = ground(); pg.emulate_media(color_scheme="dark"); pg.wait_for_timeout(100); night = ground(); add("Theme follows the device while the page is open", day != night and pg.get_attribute("[data-theme-toggle]", "aria-label") == "Switch to paper", f"{day} to {night}"); pg.emulate_media(color_scheme="light")
        pg.goto(BASE + "site.html#economy"); m = pg.locator("#economy .wide [data-tip]").nth(38); m.scroll_into_view_if_needed(); m.hover(force=True); add("Price chart reads out the mark under the pointer", pg.inner_text("[data-readout]").startswith("2 Oct: $135.51"), pg.inner_text("[data-readout]"))
        pg.click(".parts a >> nth=2"); pg.wait_for_timeout(200); add("Headline figures jump to their section", pg.evaluate("document.activeElement.id") == "eco-money" and pg.locator("#economy").is_visible())
        pg.set_viewport_size({"width": 390, "height": 844}); pg.goto(BASE + "site.html"); pg.click(".open-index"); add("Contents opens as a modal", pg.evaluate("document.querySelector('dialog').matches(':modal')"))
        add("Contents lists all 27 pages", pg.locator("dialog li").count() == len(routes) == 27, pg.locator("dialog li").count()); pg.fill("#find-small", "mou"); add("Contents can be searched", pg.locator("dialog li:visible").count() == 1)
        pg.keyboard.press("Escape"); add("Escape closes Contents and returns focus", not pg.evaluate("document.querySelector('dialog').open") and "Contents" in focus(), focus()); b.close()
        b = p.chromium.launch(); pg = b.new_page(reduced_motion="reduce"); pg.goto(BASE + "motion.html"); pg.wait_for_timeout(200); add("Reduced motion: nothing animates", pg.evaluate("document.getAnimations().length") == 0)
        pg.click("[data-replay]"); add("Reduced motion: replay stays still", pg.evaluate("document.getAnimations().length") == 0); b.close()
        b = p.chromium.launch(); pg = b.new_page(); pg.goto(BASE + "index.html"); add("Logo reveal plays on first page", pg.evaluate("document.querySelector('.top .lockup').classList.contains('assemble')")); pg.wait_for_timeout(1900); add("Nothing keeps moving after 1.9 seconds", pg.evaluate("document.getAnimations().filter(a=>a.playState==='running').length") == 0)
        pg.goto(BASE + "brand.html"); add("Reveal plays once per visit", not pg.evaluate("document.querySelector('.top .lockup').classList.contains('assemble')")); b.close()
        b = p.chromium.launch(); pg = b.new_context(java_script_enabled=False).new_page(); pg.goto(BASE + "site.html"); add("Without scripts every view is readable", pg.locator(".view:visible").count() == 28, pg.locator(".view:visible").count()); b.close()
        b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); pg = c.new_page(); s = c.new_cdp_session(pg); s.send("Network.enable"); s.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 200000, "uploadThroughput": 90000}); s.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        pg.add_init_script("window.__c=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__c+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{window.__l=l.getEntries().at(-1).startTime}).observe({type:'largest-contentful-paint',buffered:true})")
        pg.goto(BASE + "site.html", wait_until="networkidle"); pg.wait_for_timeout(1800); m = pg.evaluate("({lcp:Math.round(__l),cls:+__c.toFixed(4),bytes:performance.getEntriesByType('resource').reduce((a,r)=>a+r.encodedBodySize,performance.getEntriesByType('navigation')[0].encodedBodySize),nodes:document.querySelectorAll('*').length})")
        add("Slow phone (1.6 Mbit/s, 4x CPU): largest paint under 2.5 s, layout shift under 0.1", m["lcp"] < 2500 and m["cls"] < .1, m); b.close()
    return out

def static():
    py = sys.executable
    cmds = [("tokens", ["build_tokens.py", "--check"]), ("marks", ["build_marks.py", "--check"]), ("charts", ["build_charts.py", "--check"]), ("economic charts", ["build_economy.py", "--check"]), ("maps", ["build_maps.py", "--check"]), ("pages", ["build_pages.py", "--check"])]
    if OPT.model: cmds.append(("aggregates match the release build", ["derive_data.py", "--model", OPT.model, "--check"])); cmds.append(("economic figures match the accepted records", ["derive_economy.py", "--model", OPT.model, "--check"]))
    for n, c in cmds:
        r = subprocess.run([py, str(ROOT / "scripts" / c[0]), *c[1:]], capture_output=True, text=True, encoding="utf-8"); check(f"Reproducible: {n}", r.returncode == 0, (r.stdout + r.stderr).strip()[-200:])
    A, copy = J("data/aggregates.json"), J("data/approved-copy.json"); site = (ROOT / "site.html").read_text(encoding="utf-8"); d = A["coverage"]["days"]; month = lambda m: [x["records"] for x in d if x["date"][5:7] == m]
    check("Contrast table: every token pair meets its requirement", all(x["pass"] for x in J("tokens/contrast.json")), f"{len(J('tokens/contrast.json'))} pairs")
    check("Counts add up: days", len(d) == 258 and sum(x["records"] == 0 for x in d) == 84); check("Counts add up: entries", sum(x["records"] for x in d) + sum(A["after_coverage"]["records_by_day"].values()) + A["before_coverage"]["records"] == A["chronology_records"], "covered days + after coverage + background before the war")
    check("Counts add up: source types and countries", sum(A["source_families"].values()) == sum(A["source_countries"].values()) == A["source_records"])
    check("Headline: April is the quietest full month", len(month("04")) == 30 and month("04").count(0) == 22 and all(sum(month("04")) < sum(month(f"{m:02}")) and 22 > month(f"{m:02}").count(0) for m in (3, 5, 6, 7, 8, 9, 10)))
    check("Headline: three in four sources unclassified", .74 < A["source_families"]["Other / not classified"] / A["source_records"] < .76); check("Month links carry the right totals", all(f"{n}<span>{sum(month(m))} entries" in site for n, m in (("February", "02"), ("March", "03"), ("August", "08"))))
    if OPT.built_home:
        t = Path(OPT.built_home).read_text(encoding="utf-8"); miss = [s for s in [copy["summary"]] + [x["text"] for x in copy["standing"]] if s not in t]; check("Copied findings match the built site word for word", not miss, miss)
    E = J("data/economy.json"); check("Purchasing power is worked out correctly", [b["left"] for b in E["buys"]] == [60.2, 43.9, 53.8, 50] and "54 of 100" in site and "<b>86%</b>" in site)
    check("Unaccepted price series is labelled where it is drawn", "not yet accepted into the record" in site); check("Headline: Iran's own inflation figure is the highest on record", all(i["pct"] < 86 for i in E["inflation"] if i["what"] == "All prices" and i["side"] == "world"))
    check("Headline: three neighbours' forecasts fell by more than Iran's", sum(r["change"] < -6.5 for r in E["gdp"]["rows"]) == 3)
    check("Invented records are labelled", site.count('class="fixture">Invented') == 3); man = J("fonts/manifest.json")
    check("Font files match the manifest and carry licenses", all(hashlib.sha256((ROOT / "fonts" / f["file"]).read_bytes()).hexdigest() == f["sha256"] for f in man) and len(list((ROOT / "fonts").glob("LICENSE*OFL.txt"))) == 2, f"{len(man)} files")
    html = "".join((ROOT / p).read_text(encoding="utf-8") for p in ("site.html", "index.html", "brand.html", "motion.html", "directions.html", "compare.html"))
    check("No inline style or inline script, as the site's content policy requires", ' style="' not in html and " onclick" not in html and "<style" not in html)

jobs = [(p, w, s, "") for p in PAGES for w, s in ((1440, "light"), (390, "dark"), (320, "light"))] + [(p, w, "dark", "") for p in ("site.html#timeline", "site.html#claim-checks", "site.html#source-library", "site.html#economy", "site.html#page-hormuz-overview", "brand.html", "site.html#overview") for w in (768, 1024, 1440)] + [(p, 1280, "light", x) for p in ("site.html#overview", "site.html#economy", "site.html#claim-checks", "site.html#archive", "index.html") for x in ("text200", "spacing")]
with ThreadPoolExecutor(6) as ex:
    inter = ex.submit(interactions, 0); st = ex.submit(static); audits = list(ex.map(view_job, jobs))
    for n, ok, d in inter.result(): check(n, ok, d)
    st.result()
def every(name, bad): hits = [(a["job"], bad(a)) for a in audits if bad(a)]; check(f"{name} ({len(audits)} page, width and theme combinations)", not hits, hits[:4])
every("No sideways scrolling, 320 px to 1440 px and 200% text", lambda a: a["overflow"] > 0 and a["overflow"]); every("Nothing spills past the edge", lambda a: a["spill"]); every("Text contrast meets AA as rendered", lambda a: a["low"]); every("Chart labels at least 12 px on screen", lambda a: a["tiny"]); every("Each chart shows exactly one drawing", lambda a: a["twice"]); every("Controls have names", lambda a: a["unnamed"])
every("Images have text alternatives", lambda a: a["images"]); every("No duplicate ids or broken references", lambda a: a["dup"] or a["refs"] or a["links"]); every("One main heading, no skipped levels", lambda a: a["h1"] != 1 or a["skip"]); every("Targets at least 24 px, inline links aside", lambda a: a["small"])
every("No console errors", lambda a: a["errs"]); every("No outside requests", lambda a: a["ext"])
report = {"checks": RESULTS, "texts_measured": sum(a["texts"] for a in audits), "lowest_text_contrast": round(min(a["min"] for a in audits), 2)}
(ROOT / "qualification.json").write_text(json.dumps(report, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
for r in RESULTS:
    if r["result"] == "FAIL": print("FAIL", r["check"], r["detail"])
print(f"{sum(r['result'] == 'PASS' for r in RESULTS)} of {len(RESULTS)} checks PASS; {report['texts_measured']} text runs measured, lowest contrast {report['lowest_text_contrast']}"); sys.exit(any(r["result"] == "FAIL" for r in RESULTS))
