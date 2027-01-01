"""Do the same jobs on the merged components and on this candidate, then write data/audit.json and compare/.

Run a local server in the repository root first, then: python scripts/audit.py http://127.0.0.1:PORT/prototypes/archive-r2/
"""
import io, json, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from audit_legacy import open_legacy

ROOT = Path(__file__).resolve().parent.parent
BASE = sys.argv[1]
SEEN = """s => { const v = [...document.querySelectorAll(s)].filter(n => { const r = n.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return r.width && x > 0 && x < innerWidth && y > 0 && y < innerHeight; }); return v.length; }"""
TOP = "s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY)"
images = {}


def new(b, path, w, h, scheme="light"):
    g = b.new_page(viewport=dict(width=w, height=h), color_scheme=scheme, reduced_motion="reduce"); g.goto(BASE + path); g.wait_for_timeout(500); return g


def save(g, name, clip=None):
    im = Image.open(io.BytesIO(g.screenshot(**({"clip": clip} if clip else {})))).convert("RGB")
    (ROOT / "compare").mkdir(exist_ok=True); im.save(ROOT / "compare" / f"{name}.webp", quality=82, method=6); images[name] = im.size


def legacy_count(g, words):
    g.fill('.chronology-controls input[type="search"]', words); g.wait_for_timeout(200); return g.locator(".chronology-card").count()


def new_count(g, words):
    g.fill("#q", words); g.wait_for_timeout(200); return g.locator(".slip:visible").count()


with sync_playwright() as p:
    b = p.chromium.launch(); W, P = (1440, 900), (390, 844)
    lw, lp, nw, np = open_legacy(b, "events", *W), open_legacy(b, "events", *P), new(b, "find.html", *W), new(b, "find.html", *P)
    save(lw, "before-find"); save(nw, "after-find"); save(lp, "before-phone"); save(np, "after-phone")
    first = [lw.evaluate(TOP, ".chronology-card"), lp.evaluate(TOP, ".chronology-card"), nw.evaluate(TOP, ".slip"), np.evaluate(TOP, ".slip")]
    places = [lp.evaluate(SEEN, ".primary-nav a, .context-nav a")]
    np.click("[data-contents]"); np.wait_for_timeout(200); places.append(np.locator("dialog .folders a").count()); np.keyboard.press("Escape")
    apart = [legacy_count(lw, "boxes annexe"), new_count(nw, "boxes annexe")]
    typo = [legacy_count(lw, "anexe"), new_count(nw, "anexe")]; hint = nw.locator("[data-near]").inner_text()
    for tag, size, old in (("", W, lw), ("-phone", P, lp)):
        up = 90 if tag == "" else 130
        to_card = lambda gap: (old.evaluate("gap => scrollTo(0, document.querySelector('.chronology-card').getBoundingClientRect().top + scrollY - gap)", gap), old.wait_for_timeout(200))
        legacy_count(old, "Fifty-five"); old.locator(".chronology-card details.evidence-drawer summary").first.click(); old.wait_for_timeout(200); to_card(up); save(old, "before-doc" + tag)
        g = new(b, "doc/2-2-01.html", *size); g.evaluate("y => scrollTo(0, y)", 0 if tag == "" else 420); g.wait_for_timeout(150); save(g, "after-doc" + tag); g.close()
        legacy_count(old, "long table by"); to_card(420 if tag == "" else up); save(old, "before-time" + tag)
        g = new(b, "timeline.html", *size); g.evaluate("y => scrollTo(0, y)", 0 if tag == "" else 540); g.wait_for_timeout(150); save(g, "after-time" + tag); g.close()
        a = open_legacy(b, "accounts", *size); save(a, "before-money" + tag)
        m = new(b, "accounts.html", *size); m.evaluate("y => scrollTo(0, y)", 440 if tag == "" else 830); m.wait_for_timeout(200); save(m, "after-money" + tag); m.close()
    b.close()

tasks = [
    dict(task="See the first record, desktop", before=f"{first[0]} pixels down the page", after=f"{first[2]} pixels down the page"),
    dict(task="See the first record, phone", before=f"{first[1]} pixels, about {first[1] / P[1]:.1f} screens", after=f"{first[3]} pixels, on the first screen"),
    dict(task="Search for “boxes annexe”", before=f"{apart[0]} found. The words must sit side by side", after=f"{apart[1]} found. The words can be anywhere"),
    dict(task="Search for “anexe”, misspelled", before=f"{typo[0]} found, with no help", after=f"{typo[1]} found, then “{' '.join(hint.split())}”"),
    dict(task="See where you can go, phone", before=f"{places[0]} of 33 menu links can be seen; the rest are off the edge or on other pages", after=f"One tap on Contents lists all {places[1]} folders"),
    dict(task="Read a document with its notes", before="No page for a document. Its details sit in a closed drawer inside a card", after="One click opens its own page"),
]
findings = [
    dict(what="Filters came before results.", why="Nine fields stood between the reader and the first record."),
    dict(what="Search looked for an exact phrase.", why="Two words that were not side by side found nothing, and a misspelling gave no hint."),
    dict(what="A document had no page.", why="It could not be read at length, and its notes could not sit beside the text."),
    dict(what="Every date looked exact.", why="The record card has one place for a date, so a range had to be given as its first day."),
    dict(what="A chart hid missing months.", why="The line chart drops months with no figure and joins its neighbors, so a gap looks like a sudden rise."),
    dict(what="The phone menu hid most of the site.", why="Two rows scroll sideways and show only a few places at a time."),
    dict(what="Everything had the same weight.", why="Record cards, notes and page sections used the same borders and spacing, so nothing led."),
]
(ROOT / "data/audit.json").write_text(json.dumps(dict(findings=findings, tasks=tasks, images=images), ensure_ascii=False, indent=1) + "\n", "utf-8", newline="\n")
for t in tasks: print(t)
