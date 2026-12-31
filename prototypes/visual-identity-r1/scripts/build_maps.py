"""Draw the maps from the repository's reviewed Natural Earth geography. Standard library only.

  map-region     reference sheet, 1:50 million source: countries, capitals, waters, graticule, scale bar
  map-gulf       the Gulf at the 1:10 million source, the finest coastline the repository holds
  map-forecast   countries shaded by how far their 2026 growth forecast fell
  map-publishers proportional circles: area is the number of source entries

Lambert conformal conic, two standard parallels per sheet. Country outlines take no position on borders.
Land outside the 1:50 million country layer comes from data/other-land.json, unlabelled.
No site, route, unit or event is ever drawn; capitals are the only points.
"""
import json, math, re, sys
from chartlib import REPO, ROOT, n, save, text, write
GEO = json.loads((REPO / "assets/geography/atlas-reference-geography.geojson").read_text(encoding="utf-8"))["features"]; J = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
SHORT = {"Turkey": "Türkiye", "United Arab Emirates": "UAE"}; R = math.pi / 180

class Sheet:
    def __init__(s, name, width, w, e, south, north, layer, step, tol=.35):
        s.name, s.width, s.b = name, width, []; p1, p2 = (south + (north - south) / 6) * R, (north - (north - south) / 6) * R; s.lon0 = (w + e) / 2; lat0 = (south + north) / 2 * R
        s.k = math.log(math.cos(p1) / math.cos(p2)) / math.log(math.tan(math.pi/4 + p2/2) / math.tan(math.pi/4 + p1/2)); s.f = math.cos(p1) * math.tan(math.pi/4 + p1/2) ** s.k / s.k; s.r0 = s.f / math.tan(math.pi/4 + lat0/2) ** s.k
        s.pad = 24; inner = width - 2 * s.pad; xl, xr = s.raw(w, south)[0], s.raw(e, south)[0]; xl, xr = max(xl, s.raw(w, north)[0]), min(xr, s.raw(e, north)[0]); s.sc = inner / (xr - xl); s.x0 = xl; s.top = s.raw(s.lon0, north)[1]; s.h = (s.top - s.raw(s.lon0, south)[1]) * s.sc; s.height = s.h + 2 * s.pad
        pid = re.sub(r"\W", "-", name); s.id = "charts-" + pid; defs = []; s.seen = {}
        extra = [{"properties": {"layer": layer, "iso_a3": "other", "name": "Other land"}, "geometry": {"type": "MultiPolygon", "coordinates": json.loads((ROOT / "data/other-land.json").read_text(encoding="utf-8"))["polygons"]}}] if layer == "regional_50m" else []
        for ft in extra + GEO:
            q = ft["properties"]
            if q["layer"] != layer: continue
            g = ft["geometry"]; d = ""
            for poly in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
                for ring in poly:
                    if not any(w - 12 < c[0] < e + 12 and south - 8 < c[1] < north + 8 for c in ring): continue
                    pts, last = [], None
                    for c in ring:
                        xy = s.P(max(-10, min(110, c[0])), max(-4, min(62, c[1])))
                        far = not (-20 < xy[0] < width + 20 and -20 < xy[1] < s.height + 20)          # coarse where the sheet will not show it
                        if last is None or math.hypot(xy[0]-last[0], xy[1]-last[1]) > (8 if far else tol): pts.append(xy); last = xy
                    if len(pts) > 2: d += "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
            if d: i = f"{s.id}-{(q['iso_a3'] or q['name']).replace(' ', '')}"; s.seen[q["name"]] = i; defs.append(f'<path id="{i}" d="{d}"/>')
        s.defs = f'<defs><clipPath id="{s.id}-c"><rect x="{s.pad}" y="{s.pad}" width="{n(inner)}" height="{n(s.h)}"/></clipPath><g id="{s.id}-land">{"".join(defs)}</g></defs>'
        s.b.append(f'<rect class="sea" x="{s.pad}" y="{s.pad}" width="{n(inner)}" height="{n(s.h)}"/>'); s.ticks = []
        for lo in range(int(w // step - 3) * step, int(e) + 4 * step, step):
            s.b.append(f'<path class="graticule" d="M' + "L".join("%s %s" % tuple(map(n, s.P(lo, la / 2))) for la in range(int(south - 6) * 2, int(north + 7) * 2)) + '"/>')
            x = s.edge(lo, True)
            if s.pad + 16 < x < width - s.pad - 16: s.ticks.append(text(x, s.height - 6, f"{lo}°E", "label", "middle") + f'<path class="axis" d="M{n(x)} {n(s.height-s.pad)}v5"/>')
        for la in range(int(south // step - 1) * step, int(north) + 2 * step, step):
            s.b.append(f'<path class="graticule" d="M' + "L".join("%s %s" % tuple(map(n, s.P(lo / 2, la))) for lo in range(int(w - 14) * 2, int(e + 15) * 2)) + '"/>')
            y = s.edge(la, False)
            if s.pad + 20 < y < s.height - s.pad - 10: s.ticks.append(f'<path class="axis" d="M{s.pad} {n(y)}h-5"/><text class="label" x="0" y="0" text-anchor="middle" transform="translate(14 {n(y)}) rotate(-90)">{la}°N</text>')
        for c in (3, 2, 1): s.b.append(f'<use class="shore shore-{c}" href="#{s.id}-land"/>')
        s.b.append(f'<use class="land" href="#{s.id}-land"/>')
    def raw(s, lo, la): q = s.f / math.tan(math.pi/4 + la * R / 2) ** s.k; t = s.k * (lo - s.lon0) * R; return q * math.sin(t), s.r0 - q * math.cos(t)
    def P(s, lo, la): x, y = s.raw(lo, la); return s.pad + (x - s.x0) * s.sc, s.pad + (s.top - y) * s.sc
    def edge(s, v, lon):
        """Where a meridian meets the bottom edge, or a parallel meets the left edge."""
        a, z = (-4, 62) if lon else (-10, 110)
        for _ in range(60):
            m = (a + z) / 2; x, y = s.P(v, m) if lon else s.P(m, v)
            if lon: a, z = (a, m) if y < s.height - s.pad else (m, z)
            else: a, z = (a, m) if x > s.pad else (m, z)
        return (s.P(v, a) if lon else s.P(a, v))[0 if lon else 1]
    def tint(s, c, cls): s.b.append(f'<use class="land {cls}" href="#{s.seen[c]}"/>')
    def label(s, lo, la, t, cls="label strong", dy=0, anchor="middle"): x, y = s.P(lo, la); s.b.append(text(x, y + dy, t, cls, anchor))
    def lead(s, a, z, t, anchor="middle", dy=0, cls="label strong"):
        x, y = s.P(*a); u, v = s.P(*z); s.b.append(f'<path class="lead" d="M{n(x)} {n(y)}L{n(u)} {n(v)}"/><circle class="pin" cx="{n(x)}" cy="{n(y)}" r="1.8"/>' + text(u + (4 if anchor == "start" else -4 if anchor == "end" else 0), v + dy, t, cls, anchor))
    def capital(s, lo, la, t, anchor="start"): x, y = s.P(lo, la); s.b.append(f'<circle class="capital" cx="{n(x)}" cy="{n(y)}" r="3"/>' + text(x + (7 if anchor == "start" else -7), y + 5, t, "label place", anchor))
    def water(s, lo, la, t, turn=0): x, y = s.P(lo, la); s.b.append(f'<text class="label water" x="0" y="0" text-anchor="middle" transform="translate({n(x)} {n(y)}) rotate({turn})">{t}</text>')
    def scale(s, km, la, right=False):
        px = km / 6371.0 * s.sc * s.k * (s.f / math.tan(math.pi/4 + la * R / 2) ** s.k) / math.cos(la * R); x = s.width - s.pad - 14 - px if right else s.pad + 14; y = s.height - s.pad - 14
        s.b.append(f'<path class="axis halo" d="M{n(x)} {n(y-6)}V{n(y)}H{n(x+px)}V{n(y-6)}M{n(x+px/2)} {n(y-4)}V{n(y)}"/>' + text(x + px / 2, y - 11, f"{km} km", "label", "middle"))
    def done(s, title, desc): save(s.name, s.width, s.height, s.defs + f'<g clip-path="url(#{s.id}-c)">{"".join(s.b)}</g><rect class="neat" x="{s.pad}" y="{s.pad}" width="{n(s.width-2*s.pad)}" height="{n(s.h)}"/>' + "".join(s.ticks), title, desc)

def region(name, width):
    w = width > 500; s = Sheet(name, width, 22, 73, 12.5, 42.5, "regional_50m", 5 if w else 10, .3 if w else .5)
    for c, at in {"Iran": (55.6, 33.4 if w else 31.6), "Saudi Arabia": (43.6 if w else 46.2, 21.6), "Türkiye": (37, 38.7), "Iraq": (42.4, 32.2), "Yemen": (47.2, 16.2), "Oman": (56.6, 20.6), "Syria": (38.8, 35.4), "Egypt": (31.6, 27.2), "Turkmenistan": (60.6, 39.1), "Afghanistan": (64.6, 32.6), "Pakistan": (64.8, 28.2)}.items():
        if w or c in ("Iran", "Saudi Arabia", "Iraq", "Yemen", "Oman"): s.label(*at, c)
    for a, z, t, an in (((47.7, 29.3), (49.6, 31.0), "Kuwait", "start"), ((50.55, 26.05), (49.0, 25.0), "Bahrain", "end"), ((51.2, 25.2), (50.2, 23.2), "Qatar", "end"), ((35.9, 33.9), (33.4, 34.3), "Lebanon", "end"), ((34.9, 31.6), (33.6, 32.8), "Israel / Palestinian", "end"), ((36.6, 31.2), (37.6, 29.6), "Jordan", "middle")):
        if w and t not in ("Kuwait", "Bahrain"): s.lead(a, z, t, an, 12 if an == "middle" else 5)
    s.label(54.3, 23.3, "UAE")
    if w: s.label(33.6, 32.8, "territories", dy=22, anchor="end")
    if w:
        for lo, la, t, a in ((51.4, 35.7, "Tehran", "start"), (44.4, 33.3, "Baghdad", "start"), (46.7, 24.7, "Riyadh", "end"), (58.4, 23.6, "Muscat", "start"), (44.2, 15.35, "Sanaa", "end"), (32.85, 39.9, "Ankara", "start")): s.capital(lo, la, t, a)
        s.water(50.9, 40.6, "Caspian Sea", 78); s.water(37.6, 22.2, "Red Sea", 58); s.water(61.6, 17.6, "Arabian Sea"); s.water(49.3, 13.6, "Gulf of Aden", -8)
        s.water(51.6, 27.45, "Persian Gulf", 34); s.water(59.3, 24.9, "Gulf of Oman", 18)
    else: s.capital(51.4, 35.7, "Tehran"); s.water(61, 17, "Arabian Sea"); s.water(37.2, 22.6, "Red Sea", 58)
    s.scale(500, 15, True); s.done("The region: reference sheet", "Country outlines, capitals and seas from Türkiye and Egypt to Pakistan. Iran lies between the Caspian Sea to the north and the Persian Gulf and Gulf of Oman to the south. No sites, routes or events are shown.")

def gulf(name, width):
    w = width > 500; s = Sheet(name, width, 50.8, 60.8, 22.7, 28.7, "hormuz_10m", 2 if w else 4, .25 if w else .4)
    s.label(56.2, 28.1, "Iran"); s.label(54.6, 23.5, "UAE"); s.label(57.2, 23.05, "Oman"); s.water(53.0, 26.0, "Persian Gulf"); s.water(58.9 if w else 59.2, 25.0 if w else 24.3, "Gulf of Oman")
    if w: s.lead((56.45, 26.55), (57.9, 26.2), "Strait of Hormuz", "start", 5, "label water"); s.lead((56.3, 26.05), (54.9, 26.35), "Oman (Musandam)", "end", 5, "label"); s.lead((51.4, 25.3), (52.1, 24.95), "Qatar", "start", 5); s.capital(54.4, 24.45, "Abu Dhabi", "end"); s.capital(58.4, 23.6, "Muscat", "start")
    else: s.lead((56.45, 26.55), (56.8, 27.0), "Strait of Hormuz", "start", 5, "label water")
    s.scale(100, 25, True); s.done("The Gulf and the Strait of Hormuz: reference sheet", "The coasts of Iran, the United Arab Emirates, Oman and Qatar around the Strait of Hormuz, which joins the Persian Gulf to the Gulf of Oman. Coastline only; no shipping lanes, sites or events are shown.")

def forecast_map(name, width):
    rows = {r["country"]: r for r in J("data/economy.json")["gdp"]["rows"]}; w = width > 500; s = Sheet(name, width, 31 if w else 29, 67 if w else 73, 15.5, 40, "regional_50m", 10, .4 if w else .55); sg = lambda v: ("+" if v > 0 else "−") + f"{abs(v):.1f}"
    for c, r in rows.items(): s.tint(c, "rise" if r["change"] > 0 else "fall-1" if r["change"] > -3 else "fall-2" if r["change"] > -8 else "fall-3")
    s.label(54, 33, "Iran", dy=-4); s.label(54, 33, sg(rows["Iran"]["change"]), dy=15); s.label(44.4, 24, "Saudi Arabia", dy=-4); s.label(44.4, 24, sg(rows["Saudi Arabia"]["change"]), dy=15); s.label(56.7, 20.6, "Oman", dy=-4); s.label(56.7, 20.6, sg(rows["Oman"]["change"]), dy=15)
    for c, a, z, an in (("Kuwait", (47.7, 29.3), (42.6, 31.2) if w else (44.6, 31.4), "end"), ("Bahrain", (50.55, 26.05), (46.4, 28.2) if w else (46.0, 27.6), "end"), ("Qatar", (51.2, 25.3), (48.6, 18.6) if w else (47.6, 18.4), "end"), ("United Arab Emirates", (54.6, 23.9), (60.8, 24.4) if w else (59.6, 24.2), "start")): s.lead(a, z, f"{SHORT.get(c, c)} {sg(rows[c]['change'])}", an, 5)
    s.done("Change in the 2026 growth forecast, January to July", "Percentage points. " + " ".join(f"{c}: {sg(r['change'])}." for c, r in rows.items()))

def publishers(name, width):
    counts = J("data/aggregates.json")["source_countries"]; at = {"Iran": (54, 32.6), "Saudi Arabia": (44.5, 23.6), "Türkiye": (35, 39), "United Arab Emirates": (54.3, 23.6), "Qatar": (51.2, 25.3)}; w = width > 500; s = Sheet(name, width, 23, 69, 13.5, 42, "regional_50m", 10, .5 if w else .6); big = max(counts[c] for c in at); rad = lambda v: (34 if w else 26) * math.sqrt(v / big)
    for c in at: s.tint({"Türkiye": "Turkey"}.get(c, c), "has")
    side = {"Iran": ("top", 0), "Saudi Arabia": ("left", 0), "Türkiye": ("right", 0), "United Arab Emirates": ("right", 0), "Qatar": ("left", 0)}
    for c in sorted(at, key=lambda c: -counts[c]):
        x, y = s.P(*at[c]); q = rad(counts[c]); s.b.append(f'<circle class="count" cx="{n(x)}" cy="{n(y)}" r="{n(max(q, 2.5))}"/>'); t = f"{SHORT.get(c, c)}, {counts[c]}"; m = side[c][0]
        s.b.append(text(x, y - q - 8, t, "label strong", "middle") if m == "top" else text(x + (1 if m == "right" else -1) * (q + 7), y + 5, t, "label strong", "start" if m == "right" else "end"))
    s.done("Where the publishers are based: reference sheet", "Circle area shows source entries by publisher country within the sheet: " + ", ".join(f"{c} {counts[c]}" for c in at) + ". No sites, routes or events are shown.")

for f, nm in ((region, "map-region"), (gulf, "map-gulf"), (forecast_map, "map-forecast"), (publishers, "map-publishers")): f(nm + "-wide", 760); f(nm + "-narrow", 360)
if __name__ == "__main__": sys.exit(write("maps"))
