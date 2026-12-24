"""Fonds de carte des récits, tirés de Natural Earth 1:10m : python3 carte/recits.py → js/recits-cartes.js"""
import json, math, os
from shapely.geometry import shape, box
from shapely.ops import unary_union, transform
G = os.environ.get('GEO', '/home/claude/geo'); ICI = os.path.dirname(os.path.abspath(__file__)); R = math.pi / 180
lire = lambda n: [(f['properties'], shape(f['geometry'])) for f in json.load(open(f'{G}/{n}.geojson'))['features'] if f['geometry']]
equi = lambda l0, p0, e: (lambda lo, la: ((lo - l0) * math.cos(p0 * R) * e, (p0 - la) * e))
def laea(l0, p0, e):
    def f(lo, la):
        l, p, b = (lo - l0) * R, la * R, p0 * R; k = math.sqrt(2 / (1 + math.sin(b) * math.sin(p) + math.cos(b) * math.cos(p) * math.cos(l)))
        return e * k * math.cos(p) * math.sin(l), -e * k * (math.cos(b) * math.sin(p) - math.sin(b) * math.cos(p) * math.cos(l))
    return f
FONDS = {  # projection, son écriture en js, cadre en degrés, simplification, taille minimale d'une île, rivières gardées
    'midi': (equi(2.05, 43.15, 330), 'equi(2.05, 43.15, 330)', (-1.6, 40.6, 6.6, 45.8), 1.0, 30, 7), 'ouest': (equi(.4, 47.4, 210), 'equi(.4, 47.4, 210)', (-7, 43.4, 7.5, 51.6), 1.0, 40, 6), 'mer': (laea(-34, 55, 1050), 'laea(-34, 55, 1050)', (-85, 34, 16, 82), 1.1, 14, 0)}
terres, lacs, riv = [g for _, g in lire('ne_10m_land')], [(p, g) for p, g in lire('ne_10m_lakes')], lire('ne_10m_rivers_lake_centerlines')
def polys(g): return [g] if g.geom_type == 'Polygon' else [p for q in getattr(g, 'geoms', []) for p in polys(q)]
def lignes(g): return [g] if g.geom_type == 'LineString' else [p for q in getattr(g, 'geoms', []) for p in lignes(q)]
sortie = []
for n, (p, js, c, tol, mini, rang) in FONDS.items():
    b = box(*c).segmentize(.5); t = unary_union([g.buffer(0).intersection(b) for g in terres if g.intersects(b)]); pr = lambda x, y, z=None: tuple(zip(*[p(a, d) for a, d in zip(x, y)])) if hasattr(x, '__iter__') else p(x, y)
    t = transform(pr, t).buffer(0).simplify(tol); L = unary_union([transform(pr, g.buffer(0).intersection(b)).buffer(0) for q, g in lacs if g.intersects(b) and (q.get('scalerank') or 0) <= 5]) if n == 'mer' else None
    if L is not None: t = t.difference(L.simplify(tol))
    P = [q for q in polys(t) if q.area > mini]; tr = lambda q: 'M' + ' '.join(f'{x:.0f},{y:.0f}' for x, y in q.coords[:-1]) + 'Z'; d = ''.join(tr(q.exterior) + ''.join(tr(i) for i in q.interiors if n == 'mer') for q in P)
    e = ''.join('M' + ' '.join(f'{x:.0f},{y:.0f}' for x, y in l.coords) for q, g in riv if rang and g.intersects(b) and (q.get('scalerank') or 99) <= rang for l in lignes(transform(pr, g.intersection(b)).simplify(tol * 1.3)) if l.length > 26)
    print(n, len(d), len(e)); sortie.append(f' {n}: {{ p: {js}, t: "{d}", e: "{e}" }}')
open(os.path.join(ICI, '..','..', 'js', 'recits-cartes.js'), 'w').write('''// Fonds de carte des récits (Natural Earth, simplifiés). Écrit par carte/recits.py.
const R = Math.PI / 180, equi = (l0, p0, e) => (lo, la) => [(lo - l0) * Math.cos(p0 * R) * e, (p0 - la) * e];
const laea = (l0, p0, e) => (lo, la) => { const l = (lo - l0) * R, p = la * R, b = p0 * R, k = Math.sqrt(2 / (1 + Math.sin(b) * Math.sin(p) + Math.cos(b) * Math.cos(p) * Math.cos(l))); return [e * k * Math.cos(p) * Math.sin(l), -e * k * (Math.cos(b) * Math.sin(p) - Math.sin(b) * Math.cos(p) * Math.cos(l))]; };
export const FONDS = {
''' + ',\n'.join(sortie) + '\n};\n')
