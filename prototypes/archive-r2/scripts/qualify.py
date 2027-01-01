"""Check the candidate and write qualification.json. Serve the repository root first, then:

python scripts/qualify.py http://127.0.0.1:PORT/prototypes/archive-r2/
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BASE = sys.argv[1]
MAIN = ["index", "find", "contents", "timeline", "accounts", "audit", "changes", "palettes", "doc/2-2-01", "doc/3-1-03", "doc/4-3-02", "doc/5-2-02"]
ALL = [str(p.relative_to(ROOT)).replace("\\", "/")[:-5] for p in sorted(ROOT.rglob("*.html"))]
rows = []


def ok(name, passed, detail=""): rows.append(dict(check=name, passed=bool(passed), detail=str(detail)))


CONTRAST = r"""() => {
  const c = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
  const rgb = s => { c.clearRect(0,0,1,1); c.fillStyle = s; c.fillRect(0,0,1,1); const d = c.getImageData(0,0,1,1).data; return [d[0],d[1],d[2],d[3]/255]; };
  const lum = v => { const f = x => (x/=255) <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4; return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2]); };
  const over = (a,b) => [0,1,2].map(i => a[i]*a[3]+b[i]*(1-a[3])).concat(1);
  const back = n => { const st=[]; for (let e=n;e;e=e.parentElement){ const b=rgb(getComputedStyle(e).backgroundColor); if(b[3]){st.push(b); if(b[3]===1)break;} } let r=[255,255,255,1]; while(st.length) r=over(st.pop(),r); return r; };
  const bad=[]; let low=99, count=0;
  for (const n of document.querySelectorAll('body *')) {
    if (![...n.childNodes].some(t => t.nodeType===3 && t.data.trim()) || n.closest('.vh, script, style, option, [disabled]') || !n.getClientRects().length) continue;
    const cs=getComputedStyle(n), svg=n.closest('svg'); if (cs.visibility==='hidden') continue;
    const f=rgb(svg ? cs.fill : cs.color), b=n.matches('text.on') ? rgb(getComputedStyle(svg.querySelector('.kept')).fill) : back(svg||n), a=lum(over(f,b)), d=lum(b), r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);
    const px=parseFloat(cs.fontSize), need = px>=24 || px>=18.66 && +cs.fontWeight>=700 ? 3 : 4.5; count++; low=Math.min(low,r);
    if (r<need) bad.push(`${n.tagName}.${n.getAttribute('class')||''} ${r.toFixed(2)} ${n.textContent.trim().slice(0,30)}`);
  }
  for (const n of document.querySelectorAll('input[placeholder]')) { const a=lum(rgb(getComputedStyle(n,'::placeholder').color)), d=lum(back(n)), r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05); count++; low=Math.min(low,r); if (r<4.5) bad.push('placeholder '+r.toFixed(2)); }
  return {bad:[...new Set(bad)].slice(0,8), low:+low.toFixed(2), count}; }"""
STRUCTURE = r"""() => { const bad=[]; if (document.querySelectorAll('h1').length!==1) bad.push('h1');
  let last=0; for (const h of document.querySelectorAll('h1,h2,h3,h4')) { const l=+h.tagName[1]; if (l>last+1) bad.push('jump '+h.textContent.slice(0,30)); last=l; }
  const ids=[...document.querySelectorAll('[id]')].map(n=>n.id); if (new Set(ids).size!==ids.length) bad.push('ids '+ids.filter((x,i)=>ids.indexOf(x)!==i).slice(0,3));
  for (const n of document.querySelectorAll('a[href],button,input,select')) { const t=(n.getAttribute('aria-label')||n.labels&&[...n.labels].map(l=>l.textContent).join('')||n.textContent).trim(); if(!t) bad.push('name '+n.outerHTML.slice(0,60)); }
  for (const i of document.querySelectorAll('img')) if(!i.alt||!i.naturalWidth) bad.push('img '+i.src);
  if (!/Everything in it is invented/.test(document.body.innerText)) bad.push('sample label');
  for (const a of document.querySelectorAll('a[href^="#"]')) if (!document.getElementById(a.getAttribute('href').slice(1))) bad.push('anchor '+a.getAttribute('href'));
  if (document.querySelector('[style], style')) bad.push('inline style'); return bad; }"""
OVER = "() => document.documentElement.scrollWidth - innerWidth"
TARGETS = """() => [...document.querySelectorAll('button, .field, .spine a, .tick, summary, input[type=range]')].filter(n => n.getClientRects().length).map(n => [n.getBoundingClientRect(), n]).filter(([r]) => r.width < 24 || r.height < 24).map(([r, n]) => n.outerHTML.slice(0, 70) + r.height)"""


def look(job):
    """One browser per job, so that jobs can run side by side."""
    kind, names = job; out = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name in names:
            errors = []
            def page(w, h, **k):
                g = b.new_page(viewport=dict(width=w, height=h), reduced_motion="reduce", **k)
                g.on("pageerror", lambda e: errors.append(str(e))); g.on("console", lambda m: errors.append(m.text) if m.type == "error" else None); g.on("requestfailed", lambda r: errors.append(r.url))
                g.goto(BASE + name + ".html", wait_until="load"); g.wait_for_timeout(120); return g
            r = dict(name=name)
            if kind == "main":
                r["contrast"] = {}
                for scheme in ("light", "dark"):
                    g = page(1440, 900, color_scheme=scheme); r["contrast"][scheme] = g.evaluate(CONTRAST)
                    g.evaluate("document.documentElement.dataset.palette = 'carbon'"); r["contrast"]["carbon " + scheme] = g.evaluate(CONTRAST); g.close()
                g = page(390, 844); r["phone"] = g.evaluate(CONTRAST); r["over390"] = g.evaluate(OVER); r["small"] = g.evaluate(TARGETS); g.close()
                g = page(320, 640); r["over320"] = g.evaluate(OVER); g.close()
                g = page(1280, 800); g.evaluate("document.documentElement.style.fontSize = '200%'"); g.wait_for_timeout(80); r["over200"] = g.evaluate(OVER); r["motion"] = g.evaluate("[...document.querySelectorAll('*')].filter(n => parseFloat(getComputedStyle(n).transitionDuration) > 0 || getComputedStyle(n).animationName !== 'none').length"); g.close()
            g = page(1024, 768); r["structure"] = g.evaluate(STRUCTURE); r["links"] = g.evaluate("[...document.querySelectorAll('a[href]')].map(a => new URL(a.getAttribute('href'), location).href)"); g.close()
            r["errors"] = errors; out.append(r)
        b.close()
    return out


def flows():
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport=dict(width=1440, height=900)); g.set_default_timeout(4000); n = lambda: g.locator(".slips[data-slips] > .slip:visible").count()
        go = lambda path: (g.goto(BASE + path), g.wait_for_timeout(150)); data = json.loads((ROOT / "data/archive.json").read_text("utf-8")); docs = data["documents"]
        go("find.html"); g.keyboard.press("/"); g.keyboard.type("boxes"); g.wait_for_timeout(80)
        ok("Slash key goes to search; matches are marked", g.locator(".slip:visible mark").count() and 0 < n() < 48, n())
        ok("Search is kept in the address", "q=boxes" in g.url, g.url.split("/")[-1])
        g.fill("#q", ""); g.locator('[name="state"][value="disputed"]').check(); want = sum(d["state"] == "disputed" for d in docs); ok("Disputed filter count matches the data", n() == want, n())
        g.select_option('[name="from"]', "1974"); g.select_option('[name="to"]', "1974"); want = sum(d["state"] == "disputed" and d["first"][:4] <= "1974" <= d["last"][:4] for d in docs if d["first"]); ok("Year filter counts any overlapping date", n() == want, n())
        g.reload(); g.wait_for_timeout(150); ok("Filters survive a reload", n() == want, n())
        while g.locator(".chips button").count(): g.locator(".chips button").first.click()
        ok("Removing every chip brings all documents back", n() == 48, n())
        g.fill("#q", "anexe"); g.wait_for_timeout(80); g.locator("[data-near] button").click(); ok("Misspelling offers a word that works", n() > 0, g.input_value("#q"))
        g.fill("#q", "zzqx"); g.wait_for_timeout(80); g.locator("[data-clear]").click(); ok("Clear restores all", n() == 48, n())
        empty = {f["empty"]: f["id"] for s in data["series"] for f in s["folders"] if f["empty"]}
        said = []
        for k, f in sorted(empty.items()): go("find.html?folder=" + f); said.append(g.locator("[data-near]").inner_text())
        ok("Empty and unopened folders say different things", len(set(said)) == 2 and "not been reviewed" in " ".join(said), " / ".join(said))
        go("timeline.html"); g.keyboard.press("Tab"); g.locator(".spine [data-contents]").click(); d = g.locator("dialog[open]"); ok("Contents lists 27 folders", d.locator(".folders a").count() == 27)
        g.keyboard.type("annexe"); g.wait_for_timeout(50); ok("Contents can be narrowed", 0 < d.locator(".folders a:visible").count() < 27, d.locator(".folders a:visible").count())
        g.keyboard.press("Escape"); ok("Escape closes Contents and returns focus", g.evaluate("document.activeElement.matches('[data-contents]')"))
        g.locator('[data-year="1974"]').click(); shown = g.locator(".by-year .slip:visible").count(); want = sum(bool(d["first"]) and d["first"][:4] <= "1974" <= d["last"][:4] for d in docs); ok("Timeline year agrees with the data", shown == want and g.locator(".mark-doc:not(.off)").count() == want, f"{shown} of {want}")
        g.locator('.mark-doc[tabindex="0"]').focus(); g.keyboard.press("ArrowRight"); g.keyboard.press("ArrowDown"); g.keyboard.press("Enter"); ok("Timeline works with arrow keys and Enter", g.locator("[data-picked] .slip").count() == 1)
        go("doc/2-2-01.html"); w = lambda: g.evaluate("parseFloat(getComputedStyle(document.querySelector('.read .text')).fontSize)"); a = w(); g.locator('button[data-size="1"]').click(); ok("Larger text", w() > a, f"{a} to {w()}"); g.locator('button[data-size="-1"]').click()
        g.locator("[data-notes]").click(); ok("Notes can be hidden", g.locator(".margin:visible").count() == 0); g.locator("[data-notes]").click()
        go("accounts.html"); g.locator("#month").focus()
        for _ in range(42): g.keyboard.press("ArrowLeft")
        ok("Slider names a month with no figure", "no figure" in g.locator("[data-out]").inner_text(), g.locator("[data-out]").inner_text())
        g.locator("[data-theme-button]").click(); t = g.evaluate("document.documentElement.dataset.theme"); go("find.html"); ok("Theme choice carries to the next page", g.evaluate("document.documentElement.dataset.theme") == t, t); g.locator("[data-theme-button]").click(); ok("Choosing the device theme forgets the choice", g.evaluate("localStorage.getItem('r2theme')") is None)
        go("doc/2-2-01.html"); g.fill("#q-bar", "boxes"); g.press("#q-bar", "Enter"); g.wait_for_timeout(300); ok("Header search opens the results", "find.html?q=boxes" in g.url and 0 < n() < 48, n())
        go("HANDOFF.md"); g.set_content(f'<iframe name="f" sandbox="allow-scripts" width="1280" height="800" src="{BASE}index.html"></iframe>'); f = g.frame("f"); g.wait_for_timeout(500); f.fill("#q-bar", "boxes"); f.press("#q-bar", "Enter"); g.wait_for_timeout(400); a = f.locator("[data-count]").inner_text(); f.locator(".slip:visible h2 a").first.click(); g.wait_for_timeout(400); ok("Works in a locked-down frame with no storage", a != "48 documents" and f.locator(".doc-head h1").count() == 1, a); f.locator("[data-theme-button]").click(); ok("Theme button works without storage", f.evaluate("document.documentElement.dataset.theme") in ("dark", "light"))
        go("doc/2-2-01.html"); seen, lost = 0, []
        for _ in range(60):
            g.keyboard.press("Tab"); f = g.evaluate("(() => { const n = document.activeElement; if (n === document.body) return null; const c = getComputedStyle(n), box = n.closest('.searchbox'); return [n.outerHTML.slice(0, 60), c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2 || !!box && getComputedStyle(box).outlineStyle !== 'none']; })()")
            if f is None: break
            seen += 1
            if not f[1]: lost.append(f[0])
        ok("Every keyboard stop shows focus", seen > 10 and not lost, f"{seen} stops {lost[:3]}")
        g.close(); c = b.new_context(java_script_enabled=False, viewport=dict(width=390, height=844)); g = c.new_page()
        go("find.html"); a = g.locator(".slip:visible").count(); go("contents.html"); f = g.locator(".folders a").count(); go("timeline.html"); m = g.locator(".by-year .slip:visible").count(); go("accounts.html"); s = g.locator("figure svg:visible").count(); go("doc/2-2-01.html"); t = g.locator(".read .text:visible").count()
        ok("Everything can be read without JavaScript", (a, f, m) == (48, 27, 48) and s >= 4 and t >= 4, (a, f, m, s, t)); b.close()


def repeatable():
    for s in ("fixtures", "build_tokens", "build"):
        r = subprocess.run([sys.executable, str(ROOT / f"scripts/{s}.py"), "--check"], capture_output=True, text=True, cwd=ROOT); ok(f"{s}.py gives the same files again", r.returncode == 0, (r.stdout + r.stderr).strip()[-120:])
    changed = subprocess.run(["git", "diff", "--name-only", "origin/main"], capture_output=True, text=True, cwd=ROOT).stdout.split(); new = subprocess.run(["git", "ls-files", "--others", "--exclude-standard", "--full-name"], capture_output=True, text=True, cwd=ROOT).stdout.split()
    away = [x for x in changed + new if not x.startswith("prototypes/")]; ok("Only files under prototypes/ differ from the merged site", not away, away[:4])


rest = [n for n in ALL if n not in MAIN]; part = lambda l, k: [l[i::k] for i in range(k)]
with ThreadPoolExecutor(6) as pool:
    looks = [pool.submit(look, ("main", n)) for n in part(MAIN, 4)] + [pool.submit(look, ("rest", rest))]; flow = pool.submit(flows)
    pages = [r for f in looks for r in f.result()]; flow.result()
repeatable()
main = [p for p in pages if "contrast" in p]
bad = [f"{p['name']} {k}: {x}" for p in main for k, c in {**p["contrast"], "phone": p["phone"]}.items() for x in c["bad"]]
ok("Text contrast as rendered, two themes and two palettes", not bad, bad[:10] or f"lowest {min(c['low'] for p in main for c in p['contrast'].values())} over {sum(c['count'] for p in main for c in p['contrast'].values())} texts")
for key, label in (("over390", "No sideways scroll at 390"), ("over320", "No sideways scroll at 320"), ("over200", "No sideways scroll at 200% text"), ("motion", "No motion when reduced motion is set")): bad = [(p["name"], p[key]) for p in main if p[key] > 0]; ok(label, not bad, bad)
bad = [(p["name"], p["small"][:3]) for p in main if p["small"]]; ok("Controls are at least 24 pixels", not bad, bad)
bad = [(p["name"], p["structure"]) for p in pages if p["structure"]]; ok(f"Headings, names, images and labels on {len(pages)} pages", not bad, bad[:5])
bad = [(p["name"], p["errors"][:2]) for p in pages if p["errors"]]; ok("No page errors or failed loads", not bad, bad[:5])
links = {l.split("#")[0].split("?")[0] for p in pages for l in p["links"]}; missing = [l for l in links if l.startswith(BASE) and not (ROOT / l[len(BASE):]).is_file()]; ok(f"All {len(links)} links lead somewhere inside the candidate", not missing and all(l.startswith(BASE) for l in links), missing[:5])
rows.sort(key=lambda r: r["check"])
(ROOT / "qualification.json").write_text(json.dumps(dict(browser="Chromium only", not_tested=["Screen readers", "Firefox and Safari", "Real readers"], passed=sum(r["passed"] for r in rows), of=len(rows), checks=rows), ensure_ascii=False, indent=1) + "\n", "utf-8", newline="\n")
for r in rows: print("PASS" if r["passed"] else "FAIL", r["check"], "|", r["detail"][:700].encode("ascii", "replace").decode())
