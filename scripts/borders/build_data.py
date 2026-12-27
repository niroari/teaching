"""Builds public/borders/data/geo.js from scripts/borders/raw. See README.md.
Run from the project root (needs shapely, numpy, pillow):  python3 scripts/borders/build_data.py"""
import json, os, sys
import numpy as np
from shapely import transform, set_precision
from shapely.geometry import LineString, Polygon, MultiPolygon, Point, box, mapping
from shapely.ops import polygonize, unary_union, substring, linemerge, split
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = HERE + "/raw/"
sys.path.insert(0, HERE)
import svgpath

def km2(g):
    R = 6371.0072
    return transform(g, lambda a: np.c_[np.radians(a[:, 0]) * R, np.sin(np.radians(a[:, 1])) * R]).area
def rel(name, i=0):
    """Outline of a relation: polygonize its member ways; holes (inner ways) are cut out."""
    e = [x for x in json.load(open(RAW + name + ".json"))["elements"] if x["type"] == "relation"][i]
    def ways(role): return [LineString([(p["lon"], p["lat"]) for p in m["geometry"]]) for m in e["members"]
                            if m["type"] == "way" and len(m.get("geometry") or []) > 1 and (m["role"] == "inner") == (role == "inner")]
    out = unary_union(list(polygonize(unary_union(ways("outer")))))
    inn = ways("inner")
    return out.difference(unary_union(list(polygonize(unary_union(inn))))) if inn else out
def poly(g):
    ps = [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and km2(p) > .15]
    return MultiPolygon(ps) if len(ps) != 1 else ps[0]
def icp(pts, target, A, trim=85, n=40):
    """Refine the affine A (2x3) so that pts fall on the target line."""
    q = np.c_[pts, np.ones(len(pts))]
    for _ in range(n):
        w = q @ A.T
        near = np.array([target.interpolate(target.project(Point(*p))).coords[0] for p in w])
        d = np.hypot((near - w)[:, 0] * 95, (near - w)[:, 1] * 111)
        k = d <= np.percentile(d, trim)
        A = np.linalg.lstsq(q[k], near[k], rcond=None)[0].T
    print("  fit: median %.2f km, p85 %.2f km" % (np.median(d), np.percentile(d, 85)))
    return A
def warp(a, A): return np.c_[a, np.ones(len(a))] @ A.T
def affine(src, dst): return np.linalg.lstsq(np.c_[src, np.ones(len(src))], np.array(dst), rcond=None)[0].T

mandate = rel("ohm_mandate"); wb = rel("osm_west_bank")
# the OHM outline runs into the sea in places: keep only the land side of the OSM coastline
cw = [LineString([(p["lon"], p["lat"]) for p in w["geometry"]]) for w in json.load(open(RAW + "osm_coast.json"))["elements"]]
frame = box(34.0, 31.25, 36.2, 33.15)
sides = list(polygonize(unary_union([frame.boundary, *cw])))
shore = unary_union([p for p in sides if p.distance(Point(35.2, 32.0)) == 0 or p.distance(Point(35.45, 33.1)) == 0])
before = km2(mandate); mandate = mandate.difference(frame.difference(shore).buffer(0)); print("  sea removed: %.0f km2" % (before - km2(mandate))); gaza = rel("osm_gaza")
sinai = rel("ohm_sinai"); golan = rel("ohm_golan"); undof = rel("ohm_undof"); dmz = rel("ohm_syria_dmz")
areaA, areaB = rel("osm_areas_ab", 0), rel("osm_areas_ab", 1)
gaza = gaza.buffer(.0015).intersection(mandate.buffer(.002)); il49 = poly(mandate.difference(wb.buffer(.0002)).difference(gaza))
ej = poly(rel("osm_jerusalem").intersection(wb))

# --- 1947 partition: Commons SVG, fitted to the mandate boundary
svg = open(RAW + "partition_1947.svg").read()
pts = np.vstack([a for i in ("path94", "path98", "path102", "path104", "path106") for a in svgpath.get(svg, i)])
P = icp(pts, mandate.boundary, np.array([[.0027, 0, 33.154], [0, -.001844, 33.522]]))
G = np.array([[1.1865926, 0, -96.777548], [0, 1.0766407, -72.031091]])
def spoly(i, g=False):
    a = svgpath.get(svg, i)[0]; a = warp(a, G) if g else a
    return Polygon(warp(a, P)).buffer(0)
arab = unary_union([spoly("path92", True), spoly("path294", True)])
jer = spoly("path292-7")
jaffa = Polygon([(34.745, 32.030), (34.752, 32.058), (34.765, 32.062), (34.772, 32.050), (34.770, 32.030)])
# snap the outer edge: near the mandate edge the Arab state runs all the way to it
grown = arab.buffer(.022).intersection(mandate).difference(mandate.buffer(-.022))
# ...and in two places where the fit is ~3 km off: the western Galilee coast and the strip along the Egyptian border
galil = mandate.intersection(Polygon([(35.0, 32.905), (35.085, 32.905), (35.16, 32.95), (35.16, 33.12), (35.0, 33.12)]))
strip = mandate.intersection(LineString([(34.219, 31.322), (34.267, 31.22), (34.40, 30.87)]).buffer(.035)); coastal = mandate.intersection(LineString([(34.22, 31.33), (34.49, 31.60), (34.63, 31.80)]).buffer(.025))
grown = unary_union([grown, galil, strip, coastal])
arab = arab.union(grown).buffer(.004).buffer(-.004).intersection(mandate)
arab = poly(unary_union([arab, jaffa.intersection(mandate)]).difference(jer)); jer = poly(jer)
jewish = poly(mandate.difference(arab).difference(jer).buffer(-.003).buffer(.003))

# --- Sinai lines: Commons SVG, fitted to the Sinai outline
svg2 = open(RAW + "sinai_arrangements.svg").read()
import re
def pl(cls):
    m = re.search(r'<polyline class="%s" points="([^"]+)"' % cls, svg2) or re.search(r'<polyline[^>]*points="([^"]+)"[^>]*class="%s"' % cls, svg2)
    return np.array([float(x) for x in re.findall(r"-?[\d.]+", m.group(1))]).reshape(-1, 2)
# control points: canal mouth, Rafah, Ras Muhammad, Taba. The SVG is close to Mercator, so fit y in Mercator.
merc = lambda la: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(la) / 2)))
unmerc = lambda y: np.degrees(2 * np.arctan(np.exp(np.radians(y))) - np.pi / 2)
CT = [(33.1, 84.1), (341.2, 69.3), (349, 717.4), (451.4, 410)]; LL = [(32.31, 31.26), (34.217, 31.325), (34.252, 27.735), (34.900, 29.490)]
SA = affine(CT, [(x, merc(y)) for x, y in LL])
def sw(a): w = warp(np.array(a), SA); w[:, 1] = unmerc(w[:, 1]); return w
print("  sinai control residuals (km):", (np.hypot(*((sw(CT) - LL) * [96, 111]).T)).round(1).tolist())
from shapely.geometry import shape
land = shape(json.load(open(RAW + "ne_land.json"))); sinai = poly(sinai.intersection(land.buffer(.004)))
def ext(a, k=.12):
    a = np.array(a); u = a[0] - a[1]; v = a[-1] - a[-2]
    return LineString([a[0] + u / np.hypot(*u) * k, *a, a[-1] + v / np.hypot(*v) * k])
l74, l75, l79 = (sw(pl(c)) for c in ("cls-20", "cls-16", "cls-17"))
def east(line, seed=(34.3, 30.0)):
    ps = list(split(sinai, line).geoms); keep = [p for p in ps if p.representative_point().x > line.interpolate(line.project(p.representative_point())).x or p.contains(Point(seed))]
    return poly(unary_union(keep))
print("  lines:", l74[[0, -1]].round(2).tolist(), l75[[0, -1]].round(2).tolist(), l79[[0, -1]].round(2).tolist())
sin74, sin75, sin79 = east(ext(l74)), east(ext(l75)), east(ext(l79))
canal = LineString([(32.31, 31.27), (32.32, 30.85), (32.31, 30.58), (32.37, 30.35), (32.52, 30.2), (32.58, 29.93)])
sin56 = poly(sinai.difference(canal.buffer(16 / 103)))

# --- borders, cut out of the mandate outline by landmark
ring = LineString(max(getattr(mandate, "geoms", [mandate]), key=lambda p: p.area).exterior.coords)
def cut(a, b, via):
    n = ring.length; x, y = ring.project(Point(a)), ring.project(Point(b)); x, y = min(x, y), max(x, y)
    p = substring(ring, x, y); q = linemerge([substring(ring, y, n), substring(ring, 0, x)])
    return p if p.distance(Point(via)) < q.distance(Point(via)) else q
N, T, Y, E, B, R = (35.104, 33.093), (35.625, 33.245), (35.575, 32.655), (34.97, 29.545), (34.904, 29.49), (34.219, 31.322)
b_leb = cut(N, T, (35.57, 33.28)); b_syr = cut(T, Y, (35.62, 32.95)); b_jor = cut(Y, E, (35.4, 30.6)); b_egy = cut(B, R, (34.5, 30.4))
def near(line, g, d=.004):
    x = line.intersection(g.buffer(d)); return linemerge(x) if x.geom_type == "MultiLineString" else x
green = wb.boundary.difference(mandate.boundary.buffer(.01)).difference(b_jor.buffer(.03))
gline = gaza.boundary.intersection(il49.buffer(.004)).difference(b_egy.buffer(.004))
gol_leb = golan.boundary.intersection(rel("ohm_golan").boundary).difference(mandate.buffer(.006)).difference(undof.buffer(.008))
gol_leb = gol_leb.intersection(box(35.6, 33.22, 35.9, 33.36))
b_blue = unary_union([b_leb, gol_leb])
jor_n = b_jor.difference(wb.buffer(.02)); jor_wb = b_jor.intersection(wb.buffer(.02))
lineA = golan.boundary.intersection(undof.buffer(.006)); lineB = undof.boundary.difference(golan.buffer(.012)).difference(box(35.7, 32.7, 35.79, 32.76))

# --- today: lines read off published maps (approximate)
from PIL import Image
im = np.array(Image.open(RAW + "gaza_yellow_line.jpg").convert("RGB")).astype(int)
ys, xs = np.where((im[:, :, 0] > 225) & (im[:, :, 1] > 190) & (im[:, :, 2] < 90)); yel = np.c_[xs, ys]
GA = affine([(290, 860), (703, 70), (826, 183), (200, 640)], [(34.267, 31.2215), (34.4905, 31.5955), (34.567, 31.541), (34.2185, 31.3235)])
way = np.array([(662,130),(700,158),(722,175),(747,191),(725,212),(690,235),(668,262),(660,285),(632,294),(600,328),(565,366),(568,400),(525,436),(480,486),(434,547),(390,549),(384,575),(350,640),(325,662),(270,664),(220,624)])
way = np.array([yel[np.hypot(*(yel - p).T) < 9].mean(0) if (np.hypot(*(yel - p).T) < 9).any() else p for p in way])
gy = warp(way, GA); print("  gaza yellow line offset px:", len(yel))
gz_e = max(split(gaza, ext(gy, .03)).geoms, key=lambda p: p.representative_point().distance(Point(34.30, 31.45)))
parts = list(split(gaza, ext(gy, .03)).geoms); west = min(parts, key=lambda p: p.distance(Point(34.40, 31.47))); gz_e = poly(unary_union([p for p in parts if p is not west]))
# the security zone's northern line (without the Jezzine enclave), read off File:South_Lebanon_security_zone.svg by Matankic
SZ = [(190,858),(210,850),(235,880),(280,905),(318,873),(345,888),(370,908),(420,917),(450,912),(462,870),(485,860),(530,875),(600,857),(658,855),(655,765),(640,735),(645,695),(605,680),(592,645),(585,600),(615,592),(670,606),(715,600),(712,540),(690,470),(690,430),(698,360),(735,312),(785,270),(835,305),(880,310),(930,340),(965,372),(1020,390),(1060,378),(1105,388),(1117,440),(1115,500),(1112,550)]
sz = [(35.104 + (x - 92) * 63.3 / 93300, 33.093 + (998 - y) * 63.3 / 110900) for x, y in SZ]
brd = list(b_leb.coords)[:: (1 if b_leb.coords[0][0] > 35.4 else -1)]
leb = Polygon([*sz, (35.76, 33.33), *brd]).buffer(0).difference(golan).difference(mandate)
if leb.geom_type != "Polygon": leb = max(leb.geoms, key=lambda g: g.area)
LB = [(28,590),(72,597),(82,622),(130,627),(158,650),(180,667),(215,677),(250,672),(300,655),(330,610),(400,602),(475,602),(505,640),(520,630),(517,500),(508,430),(458,425),(450,360),(430,320),(432,295),(520,262),(572,270),(552,230),(565,172),(583,172),(612,225),(622,300),(650,318),(703,303),(706,250),(715,212),(740,215),(770,235),(780,335),(830,333),(830,295),(895,282),(935,150),(985,97),(1040,95),(1075,32),(1145,57),(1190,20),(1222,52)]
ly = np.array([(35.104 + (x + 420 - 302.8) * .000598, 33.093 + (1044 - y - 280) * .0005017) for x, y in LB])
lz = poly(Polygon([*ly, *[c for c in undof.boundary.interpolate(0, True).coords][:0], (35.88, 33.41), (35.80, 33.33), *list(b_leb.coords)[:: (1 if b_leb.coords[0][0] > 35.4 else -1)], (35.10, 33.10)]).buffer(0).difference(golan).difference(undof).difference(mandate))

p47 = unary_union([arab.boundary, jer.boundary]).difference(mandate.boundary.buffer(.012))
p47 = unary_union([g for g in getattr(p47, "geoms", [p47]) if g.length > .02])
l56 = sin56.boundary.intersection(canal.buffer(16 / 103 + .004)); l56 = max(getattr(linemerge(l56) if l56.geom_type != "LineString" else l56, "geoms", [l56]), key=lambda g: g.length)
ab = unary_union([areaA.boundary, areaB.boundary])

F = []
def add(id, g, tol=.0006, **p):
    g = set_precision(g.simplify(tol), .00001)
    if "Polygon" in g.geom_type: p["km2"] = round(km2(g))
    F.append({"type": "Feature", "properties": {"id": id, **p}, "geometry": mapping(g)}); print("  %-14s %s %s" % (id, g.geom_type, p.get("km2", "")))
for i, g in dict(mandate=mandate, jewish47=jewish, arab47=arab, jer47=jer, il49=il49, wb=wb, gaza=gaza, dmz49=dmz, sinai=sinai, sinai56=sin56, sinai74=sin74, sinai75=sin75,
                 sinai79=sin79, golan=golan, undof=undof, lebzone=leb, ej=ej, areaA=areaA, areaB=areaB, areaC=wb.difference(areaA).difference(areaB), gazaeast=gz_e, gazawest=gaza.difference(gz_e), lebyellow=lz).items(): add(i, poly(g))
for i, g in dict(p47=p47, l_56=l56, ab=ab, l_leb=b_leb, l_syr=b_syr, l_jor=jor_n, l_jorwb=jor_wb, l_egy=b_egy, l_green=green, l_gaza=gline, l_blue=b_blue, l_alpha=lineA, l_bravo=lineB,
                 l_canal=canal, l_74=LineString(l74), l_75=LineString(l75), l_79=LineString(l79), l_gazay=LineString(gy), l_leby=LineString(ly), l_85=LineString(sz)).items(): add(i, g)
s = json.dumps({"type": "FeatureCollection", "features": F}, separators=(",", ":"))
open("public/borders/data/geo.js", "w").write("/* generated by scripts/borders/build_data.py. Data: (c) OpenStreetMap contributors (ODbL), OpenHistoricalMap, Wikimedia Commons (see content.js sources) */\nwindow.GEO=" + s + ";\n"); print(len(s) // 1024, "KB")
