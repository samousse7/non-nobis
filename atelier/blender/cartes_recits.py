"""Les cartes en relief des récits : python cartes_recits.py [q] midi ouest mer baie_automne baie_hiver jetons
Altitudes : GEBCO_08 (NASA Visible Earth, domaine public), une mesure par minute d'arc. Côtes et fleuves : Natural Earth.
→ img/s/carte_*.webp, img/s/jeton_*.webp et js/recits-reliefs.js (où tombe chaque lieu sur l'image)"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.environ['OPENCV_IO_MAX_IMAGE_PIXELS'] = '1000000000'
import scenes as Sc; from scenes import *
Q = 'q' in sys.argv; GEO = os.environ.get('GEO', '/home/claude/geo'); PHI = math.radians(52); SF, CF = math.sin(PHI), math.cos(PHI); RD = math.pi / 180
def equi(l0, p0, e): c = math.cos(p0 * RD); return (lambda lo, la: ((lo - l0) * c * e, (p0 - la) * e)), (lambda x, y: (x / c / e + l0, p0 - y / e))
def laea(l0, p0, e):
    b = p0 * RD; sb, cb = math.sin(b), math.cos(b)
    def f(lo, la): l, p = (lo - l0) * RD, la * RD; k = np.sqrt(2 / (1 + sb * np.sin(p) + cb * np.cos(p) * np.cos(l))); return e * k * np.cos(p) * np.sin(l), -e * k * (cb * np.sin(p) - sb * np.cos(p) * np.cos(l))
    def g(x, y): X, Y = x / e, -y / e; r = np.sqrt(X * X + Y * Y) + 1e-12; c = 2 * np.arcsin(np.minimum(1, r / 2)); return l0 + np.arctan2(X * np.sin(c), r * cb * np.cos(c) - Y * sb * np.sin(c)) / RD, np.arcsin(np.cos(c) * sb + Y * np.sin(c) * cb / r) / RD
    return f, g
lis = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); C = lambda h: np.array(hexa(h)[:3]); mel = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]
ELEV = None
def altitude(lo, la):
    global ELEV
    if ELEV is None: a = cv2.imread(f'{GEO}/gebco/e.png', -1); ELEV = (a if a.ndim == 2 else a[..., 0]).astype(np.float32)
    h, w = ELEV.shape; mx, my = ((lo + 180) / 360 * w - .5).astype(np.float32), ((90 - la) / 180 * h - .5).astype(np.float32); x0, x1, y0, y1 = int(mx.min()) - 6, int(mx.max()) + 7, int(my.min()) - 6, int(my.max()) + 7; return np.maximum(0, cv2.remap(cv2.GaussianBlur(ELEV[y0:y1, x0:x1], (0, 0), .7), mx - x0, my - y0, cv2.INTER_CUBIC)) * 27.5
def geojson(n): return json.load(open(f'{GEO}/{n}.geojson'))['features']
class Pays:
    def __init__(s, nom, proj, centre, taille, u, exag, puiss=.8, rang=6, plus=(), iles=()):
        s.nom, (s.f, s.g), s.u = nom, proj, u; s.cx, s.cy = centre; s.LX, s.LY = taille[0] / u, taille[1] / u; m = .9; n = 420 if Q else 900; s.X = np.linspace(-s.LX / 2 - m, s.LX / 2 + m, n); dy = s.X[1] - s.X[0]; bas, haut = -s.LY / 2 / SF - 2.6, s.LY / 2 / SF + m; s.Y = np.arange(bas, haut, dy); s.GX, s.GY = np.meshgrid(s.X, s.Y, indexing='ij'); s.dx = dy
        lo, la = s.g(s.GX * u + s.cx, -s.GY * SF * u + s.cy); s.lo, s.la = lo, la; alt = altitude(lo, la); s.m = alt
        s.terre = s.masque_terre()
        for a, b, q in iles: x, y = s.ou(a, b); s.terre = np.maximum(s.terre, 1 - lis((np.hypot(s.GX - x, (s.GY - y) * 1.15) + .1 * (s.fbm(2.5, 3, 200) - .5) - q) / .05))
        s.riv = s.rivieres(rang, plus); d = cv2.distanceTransform((s.terre < .5).astype(np.uint8), cv2.DIST_L2, 5) * dy; s.mer = np.where(s.terre > .5, 0, d); di = cv2.distanceTransform((s.terre > .5).astype(np.uint8), cv2.DIST_L2, 5) * dy; s.cote = di
        r = s.crete(1.5, 4, 3); s.H = exag * (alt / 1000) ** puiss * (.86 + .3 * r) * lis(di / .25) + (.05 + .03 * s.fbm(1.3, 3, 8)) * lis(di / .06); s.H = np.where(s.terre > .5, s.H, -.06)
    def bruit(s, f, g=0):
        T = np.random.default_rng(100 + g).random((96, 96)); a, b = (s.GX + 40) * f, (s.GY + 40) * f; i, j = np.floor(a).astype(int), np.floor(b).astype(int); a, b = a - i, b - j; a, b = a ** 3 * (a * (a * 6 - 15) + 10), b ** 3 * (b * (b * 6 - 15) + 10); h = lambda x, y: T[x % 96, y % 96]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b
    def fbm(s, f, n, g=0): return sum(s.bruit(f * 2 ** k, g + k) * .5 ** k for k in range(n)) / sum(.5 ** k for k in range(n))
    def crete(s, f, n, g=0): return sum((1 - abs(2 * s.bruit(f * 2 ** k, g + k) - 1)) ** 2 * .5 ** k for k in range(n)) / sum(.5 ** k for k in range(n))
    def pix(s, lo, la): x, y = s.f(np.asarray(lo, float), np.asarray(la, float)); return np.stack([(-(y - s.cy) / s.u / SF - s.Y[0]) / s.dx, ((x - s.cx) / s.u - s.X[0]) / s.dx], -1)  # colonne (y), ligne (x)
    def masque_terre(s):
        k = 4; im = np.zeros((len(s.X), len(s.Y)), np.uint8); lo0, lo1, la0, la1 = s.lo.min() - 1, s.lo.max() + 1, s.la.min() - 1, s.la.max() + 1
        for f in geojson('ne_10m_land'):
            G = f['geometry']; P = [G['coordinates']] if G['type'] == 'Polygon' else G['coordinates']
            for p in P:
                A = []
                for r in p:
                    r = np.array(r)[:, :2]; 
                    if r[:, 0].max() < lo0 or r[:, 0].min() > lo1 or r[:, 1].max() < la0 or r[:, 1].min() > la1: continue
                    r = np.stack([np.clip(r[:, 0], lo0 - 25, lo1 + 25), np.clip(r[:, 1], la0 - 12, min(86, la1 + 12))], -1); A.append(np.round(s.pix(r[:, 0], r[:, 1]) * 2 ** k).astype(np.int32))
                if A: t = np.zeros_like(im); cv2.fillPoly(t, A, 1, cv2.LINE_8, k); im |= t
        return cv2.GaussianBlur(im.astype(np.float32), (0, 0), .8)
    def rivieres(s, rang, plus):
        k = 4; D = np.full(s.GX.shape, 9., np.float32); lo0, lo1, la0, la1 = s.lo.min(), s.lo.max(), s.la.min(), s.la.max(); L = [] if not rang else [(q, f['properties'].get('scalerank') or 9) for f in geojson('ne_10m_rivers_lake_centerlines') if f['geometry'] and (f['properties'].get('scalerank') or 99) <= rang for q in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates'])]
        for q, r in L + [(q, r) for q, r in plus]:
            q = np.array(q)[:, :2]
            if q[:, 0].max() < lo0 or q[:, 0].min() > lo1 or q[:, 1].max() < la0 or q[:, 1].min() > la1: continue
            im = np.ones(s.GX.shape, np.uint8); cv2.polylines(im, [np.round(s.pix(q[:, 0], q[:, 1]) * 2 ** k).astype(np.int32)], False, 0, 1, cv2.LINE_8, k); D = np.minimum(D, cv2.distanceTransform(im, cv2.DIST_L2, 5) * s.dx - (.06 if r <= 3 else .046 if r <= 5 else .032 if r <= 7 else .022))
        return D
    def ou(s, lo, la): x, y = s.f(lo, la); return float((x - s.cx) / s.u), float(-(y - s.cy) / s.u / SF)
    def ij(s, x, y): return int(np.clip(round((x - s.X[0]) / s.dx), 0, len(s.X) - 1)), int(np.clip(round((y - s.Y[0]) / s.dx), 0, len(s.Y) - 1))
    def z(s, x, y): return float(s.H[s.ij(x, y)])
    def poser_lieux(s, L):  # {id: (lon, lat, rayon, hauteur en plus)}
        s.L = {}
        for k, (lo, la, r, dz) in L.items():
            x, y = s.ou(lo, la); d = np.hypot(s.GX - x, s.GY - y); q = d < r; z = max(.06, float(np.median(s.H[q & (s.terre > .5)])) if (q & (s.terre > .5)).any() else .06) + dz; w = (1 - lis((d - r * .8) / (r * (.55 if dz > .15 else .8)))) * (s.terre > .5); s.H = s.H * (1 - w) + z * w; s.L[k] = (x, y, z, r); s.riv = np.where(d < r * .8, 9, s.riv)
    def peindre(s, style):
        H, m, GX, GY = s.H, s.m, s.GX, s.GY; gx, gy = np.gradient(H, s.X, s.Y); s.pente = pt = np.sqrt(gx ** 2 + gy ** 2); f1, f2, f3 = s.fbm(.9, 4, 80), s.fbm(3.2, 3, 90), s.fbm(.3, 3, 95); str_ = .5 + .5 * np.sin((H + .06 * f2) * 60); rk = mel(C('#94805f'), C('#cdbd9b'), np.clip(.45 * str_ + .6 * (s.fbm(5, 3, 140) - .2), 0, 1))
        plaine = (1 - lis((m - 230) / 260)) * (1 - lis((pt - .35) / .35)); s.W = np.where(s.terre > .5, 1 - lis((s.riv) / .022), 1.)
        if style == 'midi':
            col = mel(C('#a3a75a'), C('#b9b06a'), lis((f1 - .35) / .3)); col = mel(col, C('#9a9450'), lis((m - 250) / 500) * .8); col = mel(col, C('#7f8a4a'), lis((m - 600) / 700) * .75); col = mel(col, C('#b98a5a'), lis((f3 - .55) / .1) * (1 - lis((m - 500) / 400)) * .4); champs = .8
        elif style == 'ouest':
            col = mel(C('#9fae5c'), C('#b6b065'), lis((f1 - .35) / .3)); col = mel(col, C('#8d9c50'), lis((m - 120) / 300) * .6); col = mel(col, C('#c0a35e'), lis((f3 - .54) / .1) * .35); champs = .9; plaine = (1 - lis((m - 330) / 200)) * (1 - lis((pt - .3) / .3))
        elif style == 'mer':
            la, lo = s.la, s.lo; col = mel(C('#8f9a58'), C('#a7a263'), lis((f1 - .35) / .3)); col = mel(col, C('#8b8a62'), lis((la - 57 + 4 * (f1 - .5)) / 3)); am = lis((-44 - lo) / 3) * (1 - lis((la - 60.5) / 2)); col = mel(col, C('#6d8150'), am * .8); col = mel(col, C('#a59c84'), lis((la - 59.5 + 3 * (f2 - .5)) / 3) * lis((-50 - lo) / 4)); champs = 0
        else:
            h = style == 'hiver'; col = mel(C('#e9ecec' if h else '#a3a05a'), C('#d5dad6' if h else '#b9a765'), lis((f1 - .35) / .3)); col = mel(col, C('#b9b7a2' if h else '#8f9450'), lis((f3 - .5) / .15) * (.35 if h else .6)); champs = 0
        if champs:
            cs, sn = math.cos(.5), math.sin(.5); fu, fv = (GX * cs + GY * sn) / .36, (-GX * sn + GY * cs) / .23; iu = np.floor(fu).astype(int); iv = np.floor(fv + .5 * (iu % 2)).astype(int); ch = np.random.default_rng(5).random((64, 64))[iu % 64, iv % 64]; bo = np.minimum(np.minimum(fu % 1, 1 - fu % 1) * .36, np.minimum((fv + .5 * (iu % 2)) % 1, 1 - (fv + .5 * (iu % 2)) % 1) * .23); s.champ = plaine * lis((bo - .012) / .016) * (ch > .3) * lis((s.fbm(.7, 2, 160) - .38) / .12)
            for a, b, c in ((.3, .48, '#c9ba6b'), (.48, .66, '#8fa850'), (.66, .82, '#b58c5e'), (.82, 1.01, '#adbc69')): col = mel(col, C(c), s.champ * ((ch > a) & (ch <= b)) * champs * .8)
        else: s.champ = np.zeros_like(H)
        roc = lis((pt - 1.35) / .7); col = col * (1 - roc[..., None] * .9) + rk * roc[..., None] * .9
        if style == 'midi': col = mel(col, C('#a69c84'), lis((m - 1500 + 500 * (f2 - .5)) / 500) * .8); nei = lis((m - 2250 + 900 * (f2 - .5)) / 350) * lis((2.6 - pt) / 1.6)
        elif style == 'mer': nei = np.maximum(lis((m - 700 + 400 * (f2 - .5)) / 300) * lis((s.la - 58) / 3) * (s.lo < -20.5), lis((m - 900 + 300 * (f2 - .5)) / 250) * lis((s.la - 62) / 1)); nei = np.maximum(nei, lis((m - 500) / 300) * (s.lo > -60) * (s.lo < -20) * (s.la > 60) * (s.lo < -25)); col = mel(col, C('#8f8674'), lis((m - 250) / 300) * lis((s.la - 58) / 2) * .7)
        else: nei = np.zeros_like(H)
        col = mel(col, C('#f1f4f7'), nei * .95); s.nei = nei; plage = (1 - lis((s.cote - .03) / .09)) * (1 - lis((pt - 1.2) / .6)); col = mel(col, C('#e6d9b0' if style != 'hiver' else '#dfe3e2'), plage * (.8 if style != 'mer' else .5))
        for x, y, z, r in getattr(s, 'L', {}).values(): d = np.hypot(GX - x, GY - y); col = mel(col, C('#cdb98a' if style != 'hiver' else '#d8d3c4'), (1 - lis((d - r * .7) / .16)) * .7)
        ber = (1 - lis((s.riv - .012) / .05)) * (s.terre > .5); col = mel(col, C('#c9c68a' if style != 'hiver' else '#cfd6d6'), ber * .5); fro = style in ('mer', 'hiver', 'automne'); e1, e2, e3 = ('#76aeb8', '#357a98', '#234f74') if fro else ('#86c2bf', '#3f8aa8', '#2a6389'); d = s.mer + .12 * (s.fbm(1.2, 3, 170) - .5); sea = mel(mel(C(e1), C(e2), lis((d - .02) / (.2 if style == 'mer' else .3))), C(e3), lis((d - .2) / (.8 if style == 'mer' else 1.5))); riv = np.ones(col.shape) * C('#3f8dbb'); eau = np.where((s.terre > .5)[..., None], riv, sea); col = mel(col, eau, s.W); s.col = col; s.H = s.H - .02 * s.W * (s.terre > .5)
    def maillage(s):
        nx, ny = s.GX.shape; me = bpy.data.meshes.new('pays'); v = np.stack([s.GX, s.GY, s.H], -1).reshape(-1, 3).astype(np.float32); i = np.arange(nx * ny).reshape(nx, ny); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype=np.int32)); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); a = me.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([s.col, s.W[..., None]], -1).astype(np.float32).ravel()); me.validate(); o = bpy.data.objects.new('pays', me); bpy.context.scene.collection.objects.link(o)
        m = bpy.data.materials.new('pays'); m.use_nodes = True; nt, b = noeud(m); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'teinte'; g = nt.nodes.new('ShaderNodeNewGeometry'); ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 11; ns.inputs['Detail'].default_value = 8; nt.links.new(g.outputs['Position'], ns.inputs['Vector']); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'OVERLAY'; mx.inputs[0].default_value = .24; nt.links.new(at.outputs[0], mx.inputs[6]); nt.links.new(ns.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        rr = nt.nodes.new('ShaderNodeMath'); rr.operation = 'MULTIPLY_ADD'; rr.inputs[1].default_value = -.62; rr.inputs[2].default_value = .93; nt.links.new(at.outputs[1], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
        wv = nt.nodes.new('ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 5.5; wv.inputs['Detail'].default_value = 5; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 1.5, 1); nt.links.new(g.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], wv.inputs['Vector']); mh = nt.nodes.new('ShaderNodeMix'); mh.data_type = 'FLOAT'; nt.links.new(at.outputs[1], mh.inputs[0]); nt.links.new(ns.outputs[0], mh.inputs[2]); nt.links.new(wv.outputs[0], mh.inputs[3]); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .32; bp.inputs['Distance'].default_value = .05; nt.links.new(mh.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); o.data.materials.append(m)
    def planter(s, n, seuil, especes, taille, ok, g0=8):  # ok : gain de densité selon longitude, latitude, altitude (tableaux)
        g = np.random.default_rng(g0); gr = random.Random(g0)
        def mod(f): a = len(OBJS); f(); L = OBJS[a:]; del OBJS[a:]; return L
        P1 = lambda c, d: (lambda: tour([(0, .3, .3), (.12, .5, .5), (.5, .4, .4), (1.3, .02, .02)], tissu(c, d), 7)); R1 = lambda c, d: (lambda: [boule((x, y, z), (r, r, r * .9), tissu(c, d), seg=7) for x, y, z, r in ((0, 0, .42, .46), (.26, .1, .34, .34), (-.22, -.12, .4, .36))])
        x, y = g.uniform(s.X[0], s.X[-1], n), g.uniform(s.Y[0], s.Y[-1], n); i = np.clip(np.round((x - s.X[0]) / s.dx).astype(int), 0, len(s.X) - 1); j = np.clip(np.round((y - s.Y[0]) / s.dx).astype(int), 0, len(s.Y) - 1); dens = s.fbm(.8, 3, 120)
        q = (s.terre[i, j] > .9) & (s.cote[i, j] > .07) & (s.riv[i, j] > .05) & (s.nei[i, j] < .35) & (s.champ[i, j] < .35) & (dens[i, j] + ok(s.lo[i, j], s.la[i, j], s.m[i, j]) > seuil + g.uniform(-.03, .05, n))
        for a, b, _, r in s.L.values(): q &= ~((np.hypot(x - a, y - b) < r + .1) | (abs(x - a) < .62) & (y - b > -.75) & (y - b < 0))
        x, y, z = x[q], y[q], s.H[i[q], j[q]] - .012; k = len(x); po = np.array([e[3] for e in especes], float); es = g.choice(len(especes), k, p=po / po.sum()); an, e = g.uniform(0, 6.3, k), g.uniform(*taille, k)
        for m, (ty, c, d, _) in enumerate(especes):  # chaque essence est semée sur les faces d'un maillage : des milliers d'arbres, un seul modèle
            w = es == m; X_ = np.stack([x[w], y[w], z[w]], -1); A, E = an[w], e[w] / 2; ca, sa = np.cos(A) * E, np.sin(A) * E; Z0 = np.zeros_like(A); V_ = np.stack([X_ + np.stack(o, -1) for o in ((-ca + sa, -sa - ca, Z0), (ca + sa, sa - ca, Z0), (ca - sa, sa + ca, Z0), (-ca - sa, -sa + ca, Z0))], 1).reshape(-1, 3); me = bpy.data.meshes.new('semis'); me.from_pydata(V_.tolist(), [], np.arange(len(V_)).reshape(-1, 4).tolist()); po_ = bpy.data.objects.new('semis', me); bpy.context.scene.collection.objects.link(po_); po_.instance_type = 'FACES'; po_.use_instance_faces_scale = True; po_.show_instancer_for_render = False
            for o in mod((P1 if ty == 'P' else R1)(c, d)): o.parent = po_
        print(s.nom, 'arbres', k, flush=True)
    def lieu(s, k, e, ang=0): x, y, z, _ = s.L[k]; return pose_m(Matrix.Translation(Vector((x, y, z - .01))) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Scale(e, 4))
    def reperes(s): return {k: [round(x * s.u + s.cx, 1), round(-(y * SF + z * CF) * s.u + s.cy, 1)] for k, (x, y, z, _) in s.L.items()}
    def cadre(s): return [round(s.cx - s.LX * s.u / 2, 1), round(s.cy - s.LY * s.u / 2, 1), round(s.LX * s.u, 1), round(s.LY * s.u, 1)]
# ---------- les modèles ----------
P_ = lambda: (PIERRE(), PIERRE2(), CHAUX(), TUILE(), ARDOISE(), BOIS())
def maisons(g, n, r0, r1, T, e=1):
    P, P2, CH, *_ = P_(); K = []
    for _ in range(400):
        if len(K) >= n: break
        a, d = g.uniform(0, 6.3), g.uniform(r0, r1); x, y = d * math.cos(a), d * math.sin(a) * .9
        if any(math.hypot(x - u, y - v) < 1.05 * e for u, v in K): continue
        K.append((x, y)); maison(x, y, g.uniform(1, 1.5) * e, g.uniform(.9, 1.2) * e, g.uniform(.9, 1.4) * e, CH if g.random() < .6 else P, T, g.uniform(-.4, .4), 0, .6)
def rempart(n, rx, ry, h, m, tr=.55, ht=None, toit=None, dec=.2): Pn = [(rx * math.cos(2 * math.pi * i / n + dec), ry * math.sin(2 * math.pi * i / n + dec)) for i in range(n)]; [mur(Pn[i], Pn[(i + 1) % n], h, m, .36) for i in range(n)]; [tour_r(x, y, tr, ht or h * 1.45, m, toit=toit, cr=not toit) for x, y in Pn]
def drapeau(x, y, h, c='#f6f2e8', croix='#c3122b', e=1): BO = BOIS(); tube([(x, y, 0), (x, y, h)], .09, BO, 6); l = 1.5 * e; boite((x + l / 2 + .05, y, h - .75 * e), (1.3 * e, .06, l), tissu(c, c)); R_ = tissu(croix, croix); boite((x + l / 2 + .05, y - .075, h - .75 * e), (.24 * e, .06, l * .78), R_); boite((x + l / 2 + .05, y - .06, h - .72 * e), (.95 * e, .06, .24 * e), R_)
def eglise(x, y, e, m, t, clocher=True, ang=0):
    with pose_m(Matrix.Translation(Vector((x, y, 0))) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Scale(e, 4)):
        maison(0, 0, 3.4, 1.6, 2.1, m, t, 0, 0, .65); tour_r(1.75, 0, .78, 1.7, m, toit=(t, .8), cr=False)
        if clocher: tour_c(-1.7, 0, 1.1, 3.6, m, toit=(t, .95), cr=False)
def temple(): P, P2, CH, T, A, BO = P_(); rempart(8, 3.1, 2.8, 1.35, CH, .55, 2.0, (T, .9)); eglise(.2, .7, .92, CH, T); maisons(random.Random(2), 3, 1.2, 1.9, T, .85); drapeau(2.3, -.3, 5.6)
def cite(g, r=3, n=9, toit=None, mt=None, eg=1): P, P2, CH, T, A, BO = P_(); mt = mt or P; rempart(9, r, r * .88, 1.25, mt, .5); eglise(0, .4, 1.05 * eg, P, toit or T); maisons(random.Random(g), n, 1.7, r - .75, toit or T, .85)
def bourg(g, n=6, toit=None): P, P2, CH, T, A, BO = P_(); eglise(0, .3, .85, P, toit or T); maisons(random.Random(g), n, 1.5, 2.4, toit or T, .8)
def cathedrale(x, y, e, m, t, fl=0, tr=2):
    with pose_m(Matrix.Translation(Vector((x, y, 0))) @ Matrix.Scale(e, 4)):
        maison(0, 0, 5, 1.7, 3, m, t, 0, 0, .8); maison(.4, 0, 1.4, 4, 2.8, m, t, 0, 0, .3); tour_r(2.6, 0, .85, 2.4, m, toit=(t, .9), cr=False); [tour_c(-2.7, s * .75, 1, 4.6, m, toit=(t, 2.6) if fl else None, cr=not fl) for s in ((1, -1) if tr == 2 else (0,))]
def donjon(x, y, l, h, m, toit=None): tour_c(x, y, l, h, m, toit=toit, cr=not toit); [tour_r(x + a * l * .5, y + b * l * .5, l * .24, h * .55, m, z=h * .55, toit=(ARDOISE(), 1.6) if toit else None, cr=not toit) for a in (-1, 1) for b in (-1, 1)]
def tourbe(x, y, l, a=0, fume=0):  # une longue maison de tourbe
    H_ = matiere('tourbe', '#7f8f4a', '#5d6d38', 4, .8); D = matiere('mottes', '#7a5c3c', '#543e28', 4, .8)
    with pose_m(Matrix.Translation(Vector((x, y, 0))) @ Matrix.Rotation(a, 4, 'Z')): v = [(sx * l / 2 * (1 if k < 2 else .82), sy * (.95 if k == 0 else .8 if k == 1 else 0), [0, .7, 1.45][k]) for k in range(3) for sx in (-1, 1) for sy in ((-1, 1) if k < 2 else (0,))]; boite((0, 0, .35), (.7, 1.7, l), D); objet([(-l / 2 - .1, -1, .6), (l / 2 + .1, -1, .6), (l / 2 - .1, 0, 1.5), (-l / 2 + .1, 0, 1.5), (-l / 2 - .1, 1, .6), (l / 2 + .1, 1, .6)], [(0, 1, 2, 3), (3, 2, 5, 4)], H_, epais=.12); fen(l * .2, -.87, 0, .5, .62, mat('trou', '#1c1410', 0, 1), 0, False)
    if fume: fumee(x, y, 1.5, 4, .2, '#eceae6', 22, .25)
def tipi(x, y, e=1):  # une demeure d'écorce de bouleau
    E = matiere('ecorce', '#d9c7a4', '#a98f66', 5, .5)
    with pose_m(Matrix.Translation(Vector((x, y, 0))) @ Matrix.Scale(e, 4)): tour([(0, 1.15, 1.15), (.8, .85, .85), (1.7, .35, .35), (2.05, .16, .16)], E, 12); [tube([(.5 * math.cos(q), .5 * math.sin(q), 1.4), (-.35 * math.cos(q), -.35 * math.sin(q), 2.75)], .045, BOIS(), 5) for q in np.linspace(0, 5.4, 6)]; objet([(-.36, -1.12, .02), (.36, -1.12, .02), (.1, -.78, 1.05), (-.1, -.78, 1.05)], [(0, 1, 2, 3)], mat('trou', '#1c1410', 0, 1), lisse=False)
def iceberg(x, y, e, g): r = random.Random(g); G = matiere('glace', '#f2f8fb', '#bcd8e6', 1.2, .6, .35); [objet([(x + e * w * math.cos(a) * r.uniform(.7, 1.15) + bx * e, y + e * w * .8 * math.sin(a) * r.uniform(.7, 1.15), -.05) for a in np.linspace(0, 2 * math.pi, 8)[:-1]] + [(x + bx * e + r.uniform(-.15, .15) * e, y + r.uniform(-.1, .1) * e, h * e)], [(i, (i + 1) % 7, 7) for i in range(7)], G, lisse=False) for bx, w, h in ((0, .5, .75), (.42, .36, .45), (-.38, .32, .5))]
def floes(s, n, ok, g=4):
    r = random.Random(g); G = matiere('banquise', '#eef5f8', '#c9dfe9', 1.5, .4, .5); k = 0; V = []
    for _ in range(n * 30):
        if k >= n: break
        x, y = r.uniform(s.X[0], s.X[-1]), r.uniform(s.Y[0], s.Y[-1]); i, j = s.ij(x, y)
        if s.terre[i, j] > .1 or not ok(s.lo[i, j], s.la[i, j], s.mer[i, j], r): continue
        e = r.uniform(.03, .1); a = r.uniform(0, 6)
        if any(math.hypot(x - u, y - v) < (e + w) * 1.22 for u, v, w in V): continue  # deux plaques l'une sur l'autre font des trous noirs
        V.append((x, y, e)); h = -.02 + r.uniform(-.006, .006); P = [(x + e * math.cos(a + q) * r.uniform(.7, 1.2), y + e * 1.2 * math.sin(a + q) * r.uniform(.7, 1.2)) for q in np.linspace(0, 2 * math.pi, 7)[:-1]]; objet([(u, v, h) for u, v in P] + [(u, v, -.055) for u, v in P], [tuple(range(6))] + [(q, (q + 1) % 6, 6 + (q + 1) % 6, 6 + q) for q in range(6)], G, lisse=False); k += 1
# ---------- les quatre pays ----------
def midi():
    aude = [[2.1, 42.62], [2.13, 42.7], [2.18, 42.79], [2.19, 42.87], [2.2, 42.92], [2.25, 42.95], [2.26, 43.0], [2.23, 43.06], [2.3, 43.14], [2.36, 43.21], [2.46, 43.21], [2.6, 43.2], [2.72, 43.21], [2.85, 43.23], [2.98, 43.25], [3.1, 43.24], [3.24, 43.21]]; orb = [[3.05, 43.62], [3.1, 43.55], [3.05, 43.48], [3.16, 43.42], [3.21, 43.34], [3.28, 43.25]]
    s = Pays('midi', equi(2.05, 43.15, 330), (90, -33), (1330, 1020), 62, .66, .72, 7, [(aude, 4), (orb, 6)])
    s.poser_lieux(dict(toulouse=(1.44, 43.6, .55, 0), vaour=(1.8, 44.07, .5, 0), douzens=(2.6, 43.145, .5, 0), pezenas=(3.42, 43.46, .5, 0), campagne=(2.2, 42.9, .5, 0), montsaunes=(.94, 43.11, .5, 0), masdeu=(2.81, 42.6, .5, 0), beziers=(3.19, 43.32, .36, .1), carcassonne=(2.34, 43.235, .36, .08), minerve=(2.75, 43.37, .26, .12), lavaur=(1.82, 43.71, .28, 0), pamiers=(1.61, 43.11, .28, 0), muret=(1.33, 43.44, .26, 0), montsegur=(1.83, 42.88, .16, .5), avignonet=(1.79, 43.37, .24, 0), d_catalogne=(1.4, 42.36, .26, .05)))
    s.peindre('midi'); s.maillage(); s.planter(60000, .60, (('P', '#4f6d3c', '#3d5733', 3), ('P', '#5f7d44', '#4a6639', 2), ('R', '#6d8648', '#566e3d', 3), ('R', '#84944f', '#66793f', 2)), (.065, .11), lambda lo, la, m: -.13 + .3 * lis((m - 280) / 500) - .5 * lis((m - 1700) / 300))
    P, P2, CH, T, A, BO = P_(); rose = matiere('brique', '#c98a6a', '#a8654a', 2, .4, brique=1.6); e = .155
    with s.lieu('toulouse', .165): cite(4, 3.4, 13, T, rose); tour_c(1.4, 1.5, .8, 3.8, rose, toit=(T, 1.6), cr=False); drapeau(2.6, -.8, 5.4)
    for k in ('vaour', 'douzens', 'pezenas', 'campagne', 'montsaunes', 'masdeu'):
        with s.lieu(k, e): temple()
    with s.lieu('beziers', .125): cathedrale(0, .6, .72, P, T, 0, 1); rempart(8, 2.9, 2.5, 1.2, P, .5); maisons(random.Random(6), 8, 1.6, 2.3, T, .85)
    with s.lieu('carcassonne', .13): rempart(10, 3.1, 2.6, 1.2, P2, .5, 1.9, (A, 1.5)); rempart(7, 2.0, 1.6, 1.7, P2, .48, 2.6, (A, 1.6), .5); donjon(0, .2, 1.3, 2.8, P2); maisons(random.Random(5), 3, .9, 1.3, T, .7)
    with s.lieu('minerve', .115): bourg(3, 6); tour_c(1.8, .9, .8, 3, P2, cr=False)
    with s.lieu('lavaur', .115): cite(8, 2.4, 5)
    with s.lieu('pamiers', .115): cite(9, 2.4, 5)
    with s.lieu('muret', .115): bourg(5, 5); donjon(1.9, .5, 1, 2.6, P)
    with s.lieu('avignonet', .11): bourg(7, 6)
    with s.lieu('montsegur', .115): [mur(a, b, 1.7, P2, .5) for a, b in zip([(-2, -.9), (1.5, -1.1), (2.1, .3), (-1.2, 1)], [(1.5, -1.1), (2.1, .3), (-1.2, 1), (-2, -.9)])]; tour_c(-1.6, .2, 1.4, 3, P2)
    with s.lieu('d_catalogne', .12): bourg(11, 5); donjon(1.7, .6, .9, 2.8, P2)
    return s, ('#efe3c8', '#cfd9e2', '#94b4da')
def ouest():
    s = Pays('ouest', equi(.4, 47.4, 210), (12, -21), (1010, 790), 47.5, .95, .8, 6, [([[1.75, 47.95], [2.0, 47.85]], 9)][:0])
    V = dict(paris=(2.35, 48.86, .62), etampes=(2.16, 48.43, .3), chartres=(1.49, 48.45, .42), orleans=(1.91, 47.93, .42), blois=(1.33, 47.62, .32), vendome=(1.07, 47.79, .28), tours=(.69, 47.36, .4), lemans=(.2, 48.0, .36), angers=(-.55, 47.45, .42), saumur=(-.08, 47.24, .3), loudun=(.08, 47.01, .28), chatell=(.54, 46.82, .3), thouars=(-.21, 46.98, .28), poitiers=(.34, 46.58, .44), parthenay=(-.25, 46.65, .28), niort=(-.46, 46.32, .34), fontenay=(-.81, 46.47, .28), rochelle=(-1.12, 46.17, .46)); s.poser_lieux({k: (*v, 0) for k, v in V.items()})
    s.peindre('ouest'); s.maillage(); s.planter(60000, .585, (('R', '#a8742e', '#7d5522', 2), ('R', '#b98a3a', '#8a6628', 3), ('R', '#8f8a44', '#6d6b34', 3), ('R', '#9a5a2a', '#6f3f1e', 1.4), ('P', '#54703f', '#40582f', 1.2)), (.07, .115), lambda lo, la, m: -.03 + .1 * lis((m - 100) / 200))
    P, P2, CH, T, A, BO = P_(); D = lambda: drapeau(2.1, -.6, 5.2)
    with s.lieu('paris', 0.192): rempart(12, 4.6, 3.7, 1.2, P, .45); cathedrale(-.6, -1.0, .75, P2, A); donjon(1.9, 1.4, 1.3, 4.2, P2, (A, 1.3)); maisons(random.Random(1), 16, 1.6, 3.6, A, .8); drapeau(3.1, 1.1, 5.6)
    with s.lieu('chartres', 0.160): cathedrale(0, .4, .95, P2, A, 1); maisons(random.Random(2), 7, 2.2, 3, T, .8)
    with s.lieu('orleans', 0.160): rempart(9, 3.1, 2.5, 1.2, P, .5); cathedrale(0, .5, .62, P2, A); maisons(random.Random(3), 6, 1.5, 2.3, A, .75); D()
    with s.lieu('tours', 0.160): rempart(8, 2.9, 2.3, 1.2, P, .5); cathedrale(0, .5, .62, P2, A); maisons(random.Random(4), 6, 1.5, 2.2, A, .75)
    with s.lieu('angers', 0.160): rempart(9, 2.9, 2.4, 1.9, GRIS(), .7, 2.6); eglise(0, .3, .9, P2, A); maisons(random.Random(5), 4, 1.3, 1.9, A, .75); D()
    with s.lieu('poitiers', 0.160): rempart(9, 3.1, 2.5, 1.2, P, .5); eglise(-.5, .7, 1.1, P2, A); donjon(1.5, .2, 1, 2.8, P2); maisons(random.Random(6), 6, 1.4, 2.3, T, .75); D()
    with s.lieu('rochelle', 0.160): rempart(8, 2.9, 2.4, 1.2, P, .5); [tour_r(x, -2.5, .72, 3.4, P2, toit=(A, 1.5) if x < 0 else None, cr=x > 0) for x in (-1.0, .9)]; eglise(0, .8, .85, P2, T); maisons(random.Random(7), 6, 1.4, 2.2, T, .75); D()
    with s.lieu('lemans', 0.154): rempart(8, 2.7, 2.2, 1.2, P, .5); cathedrale(0, .4, .6, P2, A, 0, 1); maisons(random.Random(8), 4, 1.5, 2, A, .75)
    with s.lieu('niort', 0.154): donjon(-.7, .6, 1.2, 3, P2); donjon(1.1, .6, 1.2, 3, P2); maisons(random.Random(9), 6, 1.8, 2.5, T, .8)
    for k, g in (('etampes', 11), ('chatell', 12)):
        with s.lieu(k, 0.147): bourg(g, 6, A); D()
    for k, g in (('blois', 13), ('vendome', 14), ('saumur', 15), ('loudun', 16), ('thouars', 17), ('parthenay', 18), ('fontenay', 19)):
        with s.lieu(k, 0.141): bourg(g, 5, A if g < 16 else T); donjon(1.9, .5, 1, 2.7, P2) if g % 2 else tour_r(1.9, .5, .7, 2.6, P2)
    x, y, z, r = s.L['rochelle']; [bateau(x - .62 + a, y - .28 + b, .05 * e, an) for a, b, e, an in ((0, 0, 1.0, 30), (-.36, -.3, 1.15, 200), (-.1, -.62, .9, 100))]
    return s, ('#e9e2d2', '#c6cfd8', '#8ea9cc')
def portugal():
    tage = [([[-4.9, 39.75], [-5.6, 39.76], [-6.3, 39.73], [-7.0, 39.67], [-7.55, 39.65], [-7.9, 39.53], [-8.2, 39.48], [-8.45, 39.44], [-8.62, 39.28], [-8.85, 39.02], [-9.0, 38.85]], 3), ([[-8.41, 39.75], [-8.41, 39.6], [-8.36, 39.48]], 7), ([[-7.2, 40.5], [-7.6, 40.55], [-8.0, 40.3], [-8.43, 40.2], [-8.8, 40.14]], 6), ([[-5.75, 36.32], [-5.95, 36.27], [-6.09, 36.27]], 7)]
    s = Pays('portugal', equi(-8.1, 39.1, 230), (-20, 0), (1330, 1080), 60, .8, .74, 7, tage)
    V = dict(tomar=(-8.41, 39.64, .58), lisbonne=(-9.09, 38.75, .55), santarem=(-8.69, 39.25, .34), soure=(-8.72, 40.14, .4), pombal=(-8.68, 39.86, .38), almourol=(-8.18, 39.42, .36), branco=(-7.49, 39.84, .42), idanha=(-7.1, 40.08, .4), montalvao=(-7.5, 39.55, .36), evora=(-7.9, 38.57, .4), avis=(-7.89, 39.05, .32), marim=(-7.44, 37.27, .5), coimbra=(-8.36, 40.25, .42), porto=(-8.52, 41.13, .42), salamanque=(-5.66, 40.94, .42), seville=(-5.98, 37.4, .5), alcantara=(-6.88, 39.72, .34))
    s.poser_lieux({k: (*v, .06 if k in ('tomar', 'branco', 'idanha') else 0) for k, v in V.items()}); s.peindre('midi'); s.maillage()
    s.planter(60000, .585, (('R', '#6f8648', '#566b3b', 4), ('R', '#84904e', '#66713d', 3), ('P', '#54703f', '#40582f', 2)), (.06, .1), lambda lo, la, m: -.05 + .12 * lis((la - 39.6) / 1.5) + .1 * lis((m - 350) / 300) - .1 * lis((lo + 6.4) / 1.2) - .5 * lis((m - 1700) / 300))
    P, P2, CH, T, A, BO = P_(); e = .15; D = lambda: drapeau(2.1, -.6, 5.2)
    with s.lieu('tomar', .19): rempart(9, 3.3, 2.8, 1.5, P, .5); tour([(0, 1.25, 1.25), (3.2, 1.25, 1.25), (3.2, 1.4, 1.4), (3.5, 1.4, 1.4), (3.5, .05, .05)], P, 16).matrix_world = M[-1] @ Matrix.Translation(Vector((.9, .3, 0))); donjon(-1.5, .5, 1.2, 3.6, P2); maisons(random.Random(2), 4, 1.7, 2.3, T, .8); drapeau(-1.5, .5, 7.2)
    with s.lieu('lisbonne', .185): cite(4, 3.3, 14, T, CH); donjon(1.4, 1.4, 1.1, 3.4, P2)
    with s.lieu('marim', .18): rempart(8, 2.9, 2.4, 1.5, CH, .55); donjon(.2, .5, 1.5, 3, CH); maisons(random.Random(5), 5, 1.5, 2.1, T, .8); D()
    for k in ('branco', 'idanha', 'almourol', 'pombal', 'soure'):
        with s.lieu(k, .155): rempart(7, 2.4, 2.1, 1.3, P2, .5); donjon(0, .4, 1.2, 3.1, P2); maisons(random.Random(len(k)), 3, 1.3, 1.7, T, .7); D()
    with s.lieu('montalvao', .145): bourg(6, 5); donjon(1.8, .5, .9, 2.4, P2)
    for k, g in (('santarem', 11), ('avis', 12), ('alcantara', 14)):
        with s.lieu(k, .135): cite(g, 2.4, 6)
    for k, g, tr in (('evora', 5, 2), ('coimbra', 6, 1), ('porto', 7, 2), ('salamanque', 8, 2)):
        with s.lieu(k, .15): cathedrale(0, .5, .72, P2, T, 0, tr); rempart(8, 2.9, 2.4, 1.2, P, .5); maisons(random.Random(g), 7, 1.6, 2.3, T, .8)
    with s.lieu('seville', .165): cite(21, 3.2, 11, T, matiere('brique', '#d2a270', '#b07e50', 2, .4, brique=1.6)); tour_c(1.3, .9, .95, 5.4, P, cr=False)
    x, y, z, r = s.L['lisbonne']; [bateau(x + a, y + b, .05 * q, an) for a, b, q, an in ((-.5, -.62, 1.1, 30), (-1.0, -.35, 1, 200))]; bateau(*s.ou(-9.9, 37.3), .075, 200); bateau(*s.ou(-10.3, 40.3), .072, 170)
    return s, ('#efe3c8', '#cfd9e2', '#94b4da')
def guinee():
    s = Pays('guinee', equi(-14, 27, 46), (-75, 0), (1330, 1190), 60, .62, .72, 4, iles=[(-16.95, 32.75, .2), (-25.5, 37.8, .15), (-28.2, 38.55, .12), (-28.7, 38.45, .1), (-25.1, 36.95, .1), (-17.9, 28.65, .13), (-23.6, 15.1, .16), (-24.3, 16.6, .13)], plus=[([[-13.2, 13.4], [-12.4, 14.7], [-13.4, 16.1], [-15.2, 16.65], [-16.3, 16.3]], 4)])
    il = ((s.lo < -13) & (s.la > 27) & (s.la < 29.6)) | (s.lo < -22) | ((s.lo < -16) & (s.la > 32) & (s.la < 33.5)); s.H = np.where(il & (s.terre > .5), np.minimum(s.H, .16 + .1 * np.tanh(s.H)), s.H)
    s.poser_lieux(dict(lisbonne=(-9.05, 38.78, .32, 0), tomar=(-8.3, 39.75, .3, 0), sagres=(-8.82, 37.18, .28, 0), ceuta=(-5.4, 35.75, .28, 0), tanger=(-5.95, 35.55, .26, 0), madere=(-16.95, 32.75, .24, 0), acores=(-25.5, 37.8, .17, 0), canaries=(-15.6, 27.9, .2, 0), fes=(-5.0, 34.03, .32, 0), safi=(-9.05, 32.2, .28, 0), noun=(-10.6, 28.65, .24, 0), bojador=(-14.25, 26.1, .3, 0), oro=(-15.5, 23.7, .26, 0), arguin=(-16.1, 20.4, .28, 0), capvert=(-17.0, 14.75, .28, 0)))
    st = Pays.peindre
    st(s, 'midi'); la = s.la + 1.6 * (s.fbm(.9, 4, 210) - .5); f1, f2 = s.fbm(.7, 4, 211), s.fbm(3.2, 3, 212); T_ = s.terre > .5; dune = .5 + .5 * np.sin(s.GX * 13 + s.GY * 5 + 5 * f1); sab = mel(mel(C('#d9b478'), C('#c4925c'), lis((f1 - .42) / .2)), C('#e6cb96'), dune * .3 * lis((f2 - .4) / .2)); d = lis((31.6 - la) / 2.4) * lis((la - 15.6) / 2.2) * lis((2300 - s.m) / 600); s.col = np.where((T_ & (s.W < .5))[..., None], mel(s.col, sab, d * .95), s.col); sah = lis((17.4 - la) / 2.2); s.col = np.where((T_ & (s.W < .5))[..., None], mel(s.col, C('#a3a052'), sah * .6), s.col); s.maillage()
    s.planter(60000, .57, (('R', '#6f8648', '#566b3b', 4), ('R', '#84904e', '#66713d', 3), ('P', '#54703f', '#40582f', 1.5)), (.05, .085), lambda lo, la, m: np.where((la < 32) & (la > 16.2), -9., .02 + .1 * lis((m - 500) / 400)) - .5 * lis((m - 2100) / 300))
    P, P2, CH, T, A, BO = P_(); D = lambda: drapeau(2.1, -.6, 5.2); BR = matiere('brique', '#cf9a66', '#a9744a', 2, .4, brique=1.6)
    with s.lieu('lisbonne', .105): cite(4, 3.3, 14, T, CH)
    with s.lieu('tomar', .1): rempart(9, 3.0, 2.6, 1.5, P, .5); tour([(0, 1.25, 1.25), (3.2, 1.25, 1.25), (3.2, 1.4, 1.4), (3.5, 1.4, 1.4), (3.5, .05, .05)], P, 16).matrix_world = M[-1] @ Matrix.Translation(Vector((.4, .3, 0))); drapeau(-1.6, .4, 5.6)
    with s.lieu('sagres', .1): eglise(0, .4, .9, CH, T); maisons(random.Random(3), 4, 1.6, 2.3, T, .8); D()
    with s.lieu('ceuta', .1): cite(7, 2.7, 9, None, CH); D()
    with s.lieu('tanger', .092): cite(9, 2.6, 9, CH, BR)
    with s.lieu('fes', .11): cite(10, 3.1, 13, matiere('vert', '#4f7d5a', '#3a6245', 5, .5), BR); tour_c(1.2, .9, .9, 4.6, BR, cr=False)
    with s.lieu('safi', .092): cite(11, 2.4, 7, CH, BR)
    with s.lieu('madere', .078): bourg(6, 5)
    with s.lieu('arguin', .092): maisons(random.Random(8), 6, .3, 2.2, CH, .85); [deco_('tente', x, y, 0, q, a) for x, y, q, a in ((-2.2, .6, 1.5, 20), (2.1, .9, 1.4, -20))]
    with s.lieu('capvert', .092): [tour([(0, .62, .62), (.7, .6, .6), (.72, .86, .86), (1.7, .04, .04)], matiere('chaume', '#b89a5a', '#8a6f3a', 6, .7), 12).__setattr__('matrix_world', M[-1] @ Matrix.Translation(Vector((x, y, 0)))) for x, y in ((-1.6, .4), (0, 1.1), (1.5, .3), (-.4, -.9), (1, -1.0))]
    [boule((x + r_.uniform(-.12, .5), y + r_.uniform(-.3, .26), .0), (r_.uniform(.03, .09), .022, .018), mat('ecume', '#f3f7f4', .7), seg=7) for x, y in (s.ou(-15.0, 26.35),) for r_ in (random.Random(3),) for _ in range(70)]; bateau(*s.ou(-19.5, 35.2), .06, 200); bateau(*s.ou(-22.5, 30.4), .055, 170)
    return s, ('#efe1c4', '#cfd9e2', '#94b4da')
def bateau(x, y, e, a, voile='#f4efe2', croix=False, ferlee=False):
    with pose_m(Matrix.Translation(Vector((x, y, -.05)))): Sc.le_bateau(0, 0, e, a, voile, croix, ferlee, 0)
def mer():
    f, g = laea(-34, 55, 1050); s = Pays('mer', (f, g), (-45, -30), (900, 810), 58, .62, .75, 0, iles=[(-3.0, 59.0, .3), (-6.95, 62.1, .26)])
    s.poser_lieux(dict(orcades=(-3.0, 59.05, .28, 0), feroe=(-6.95, 62.15, .25, 0), islande=(-20.9, 64.25, .42, 0), groenland=(-45.4, 61.25, .42, 0), helluland=(-66.2, 62.95, .3, 0), markland=(-58.9, 53.95, .38, 0), maisons=(-56.1, 51.2, .34, 0), baie=(-64.9, 44.75, .4, 0)))
    s.peindre('mer'); s.maillage(); s.planter(60000, .5, (('P', '#46643c', '#34502f', 4), ('P', '#58753f', '#456033', 2), ('R', '#a8702e', '#7d5022', .7)), (.055, .095), lambda lo, la, m: np.where((lo < -52) & (la < 57.5), .12, np.where((lo > -11) & (la < 58.6), -.02, -9.)) - .4 * lis((m - 700) / 300))
    P, P2, CH, T, A, BO = P_()
    with s.lieu('orcades', .118): eglise(0, .4, 1.15, matiere('gres', '#b0654a', '#8a4a36', 2, .4, brique=1.6), A); tourbe(-2.4, -.8, 2.6, .2); tourbe(2.2, -.9, 2.2, -.3)
    with s.lieu('feroe', .112): eglise(.1, .5, .75, BO, matiere('tourbe', '#7f8f4a', '#5d6d38', 4, .8)); tourbe(-1.9, -.4, 2.4, .1); tourbe(1.8, -.7, 2.2, -.2)
    with s.lieu('islande', .11): eglise(0, .8, .85, BO, BO); tourbe(-2.6, .1, 3, .1, 1); tourbe(2.4, .2, 2.8, -.15); tourbe(-.4, -1.4, 3.2, 0)
    with s.lieu('groenland', .128): eglise(0, .8, 1.05, P2, matiere('tourbe', '#7f8f4a', '#5d6d38', 4, .8), False); tourbe(-2.8, -.2, 3.2, .15, 1); tourbe(2.7, -.3, 3, -.1); mur((-1.6, -1.7), (1.8, -1.9), .5, P2, .4, cr=False)
    with s.lieu('markland', .135): [tube([(-1.6 + i * .24, -.8, .15 + .22 * (i % 2)), (-1.6 + i * .24, 1.3, .15 + .22 * (i % 2))], .13, BO, 7) for i in range(8)]; tipi(1.6, .3, .9)
    with s.lieu('maisons', .12): [tourbe(x, y, l, a) for x, y, l, a in ((-1.7, .6, 2.6, .3), (1.5, .8, 2.8, -.2), (0, -1.1, 3, .05))]
    with s.lieu('baie', .13): tipi(-1.6, .4, 1); tipi(.4, .9, 1.1); tipi(1.9, -.2, .95); fumee(.1, -.9, .1, 4, .16, '#eceae6', 20, .25)
    for i, (lo, la, e) in enumerate(((-39.5, 60.6, .3), (-42.2, 58.6, .24), (-47.6, 58.9, .3), (-50.5, 57.2, .22), (-52.6, 60.4, .28), (-53.5, 55.0, .24), (-37.5, 62.9, .26), (-56.5, 61.6, .22), (-33.8, 65.2, .24))): x, y = s.ou(lo, la); iceberg(x, y, e, i)
    floes(s, 90 if Q else 460, lambda lo, la, d, r: (la > 59.4 and -46 < lo < -20 and d < r.uniform(0, 1.0) and lo < -28) or (lo < -52 and la > 57 and d < r.uniform(0, .6)))
    BL = tissu('#33465a', '#22303f'); [(boule((x, y, -.03), (.2, .055, .05), BL, seg=12), objet([(x - .24, y, -.02), (x - .33, y + .06, .05), (x - .3, y - .05, .05)], [(0, 1, 2)], BL, epais=.01)) for x, y in (s.ou(-33, 56.4), s.ou(-31.6, 55.9))]
    return s, ('#dfe6ea', '#c3d3e2', '#86a8d0')
def baie(style):
    f, g = laea(-34, 55, 1050); s = Pays('baie_' + style, (f, g), (-386, 102), (114, 104), 7.1, .5, .75, 7)
    s.poser_lieux(dict(baie=(-64.25, 44.72, .56, 0), vill=(-65.3, 44.42, .52, 0))); h = style == 'hiver'; s.peindre(style); s.maillage()
    s.planter(70000, .40, ((('P', '#5f7a62', '#486250', 5), ('P', '#8fa296', '#6f8478', 3), ('R', '#8a7f72', '#6b6156', 1)) if h else (('P', '#46643c', '#34502f', 4), ('R', '#a85c36', '#7c4024', 1.7), ('R', '#b98a45', '#8a6630', 2.2), ('R', '#8f8a44', '#6d6b34', 1.2))), (.09, .16), lambda lo, la, m: 0 * lo)
    P, P2, CH, T, A, BO = P_()
    with s.lieu('baie', .125):
        for x, y, a in ((-1.9, .5, .15), (.3, 1.1, -.05), (2.2, .1, -.25)): maison(x, y, 2, 1.4, 1.1, BO, matiere('chaume', '#9a8450', '#6f5c34', 5, .7), a, 0, .75)
        [tube([(3.6 * math.cos(q), 3 * math.sin(q), 0), (3.6 * math.cos(q), 3 * math.sin(q), 1.05)], .12, BO, 6) for q in np.linspace(.2, 5.6, 40)]; drapeau(-.7, -1.5, 5.4); fumee(.3, 1.1, 1.8, 4, .18, '#f1efea', 24, .25)
    with s.lieu('vill', .125): [tipi(x, y, e) for x, y, e in ((-2.1, .4, 1), (-.3, 1.3, 1.1), (1.7, .7, 1), (-.9, -1.1, .95), (1.4, -1.2, 1.0))]; fumee(.2, .1, .1, 4, .16, '#f1efea', 24, .25); [tube([(2.6, -2.2 + i * .1, .4), (4.0, -2.4 + i * .1, .4)], .05, BO, 5) for i in range(3)]
    x, y = s.ou(-63.75, 44.25); [bateau(x + a, y + b, .1, q, ferlee=True) for a, b, q in ((0, 0, 60), (.8, -.35, 200))]
    return s, (('#eef0f2', '#cfd8e2', '#a0b4cc') if h else ('#f0e2c8', '#cdd6de', '#90aed0'))
# ---------- les jetons, sur fond transparent ----------
def jeton(nom):
    ciel('#e9dcc4', '#c7d3e0', '#8fb0d8', .8); soleil_(-58, 38, 4.6, '#ffe6bc', 2); M[:] = [Matrix.Identity(4)]; BO = BOIS()
    if nom == 'nef': Sc.le_bateau(0, 0, 1, 200, '#f6f1e4', True, False, 0); vue, cz = 6.8, 2.0
    elif nom == 'nef_nue': Sc.le_bateau(0, 0, 1, 200, '#efe6d2', False, False, 0); vue, cz = 6.8, 2.0
    elif nom == 'ost': [deco_('tente', x, y, 0, s, a) for x, y, s, a in ((-1.5, .7, 1.9, 20), (1.55, .9, 1.8, -20), (0, -.7, 2.1, 5))]; drapeau(.1, 1.2, 4.7, '#c3122b', '#f6f2e8', 1.2); [poser(figurine('crus', 'r0', False), x, y, 0, a, .9) for x, y, a in ((-1.75, -1.5, 160), (1.75, -1.5, 200))]; vue, cz = 7.4, 1.9
    else: deco_('charrette', .7, 0, 0, 1.35, 74); P = mat('paille', '#d8b45c', 0, 1); g = random.Random(3); boule((.7, 0, 1.12), (.75, .55, .34), P, seg=16); [tube([(.7 + g.uniform(-.85, .85), g.uniform(-.5, .5), 1.02 + g.uniform(0, .4)), (.7 + g.uniform(-1, 1), g.uniform(-.6, .6), 1 + g.uniform(0, .55))], .025, P, 5) for _ in range(360)]; poser(figurine('cav2', 'm2', False), -1.25, -.25, 0, 275, 1.15); poser(figurine('serg', 'm3', False), 2.0, -.9, 0, 280, 1.1); vue, cz = 7.2, 1.3
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = vue; o = bpy.data.objects.new('c', c); sc = bpy.context.scene; sc.collection.objects.link(o); sc.camera = o; ph = math.radians(28); o.location = (0, -40 * math.cos(ph), cz + 40 * math.sin(ph)); o.rotation_euler = (math.pi / 2 - ph, 0, 0); regler(360, 360, 40); sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; f = f'/tmp/spr/jeton_{nom}.png'; sc.render.filepath = f; bpy.ops.render.render(write_still=True); im = cv2.imread(f, -1); a = im[..., 3]; ys, xs = np.where(a > 8); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; cv2.imwrite(f'{OUT}/jeton_{nom}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88]); print('JETON', nom, im.shape[1], im.shape[0], flush=True)
def regler(l, h, ech):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = ech; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 24; sc.cycles.sample_clamp_indirect = 4; sc.render.film_transparent = False; sc.render.resolution_x, sc.render.resolution_y = l, h; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .45; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
def vider():
    VT.clear(); FIG.clear(); OBJS.clear(); MATS.clear(); Sc.modele.IDM = None; M[:] = [Matrix.Identity(4)]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for d in (bpy.data.meshes, bpy.data.materials, bpy.data.hair_curves, bpy.data.lights, bpy.data.worlds, bpy.data.cameras): [d.remove(x) for x in list(d) if not x.users]
CARTES = dict(portugal=portugal, guinee=guinee, midi=midi, ouest=ouest, mer=mer, baie_automne=lambda: baie('automne'), baie_hiver=lambda: baie('hiver'))
def carte(nom):
    t = time.time(); vider(); s, c3 = CARTES[nom](); ciel(*c3, .62); soleil_(-58, 33, 4.8, '#ffe4b8' if nom != 'baie_hiver' else '#ffe9d0', 1); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(s.LX, s.LY); c.clip_end = 400; o = bpy.data.objects.new('c', c); sc = bpy.context.scene; sc.collection.objects.link(o); sc.camera = o; o.location = (0, -60 * CF, 60 * SF); o.rotation_euler = (math.pi / 2 - PHI, 0, 0)
    l = 960 if Q else 2300; regler(l, round(l * s.LY / s.LX), 14 if Q else 36); f = f'/tmp/spr/carte_{nom}'; sc.render.filepath = f + '.png'; bpy.ops.render.render(write_still=True); im = cv2.imread(f + '.png').astype(np.float32) / 255; g = cv2.GaussianBlur(im, (0, 0), 1.2); im = np.clip(im + (im - g) * .3, 0, 1); hs = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hs[..., 1] = np.clip(hs[..., 1] * 1.08, 0, 1); im = (cv2.cvtColor(hs, cv2.COLOR_HSV2BGR).clip(0, 1) * 255).astype(np.uint8); cv2.imwrite(f + '_f.png', im)
    if not Q: cv2.imwrite(f'{OUT}/carte_{nom}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 78])
    json.dump({'cadre': s.cadre(), 'lieux': s.reperes()}, open(f'/tmp/spr/carte_{nom}.json', 'w')); print('CARTE', nom, round(time.time() - t), 's', flush=True)
def ecrire():
    R = {}
    for n in CARTES:
        p = f'/tmp/spr/carte_{n}.json'
        if os.path.exists(p): R[n] = json.load(open(p))
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..','..', 'js', 'recits-reliefs.js'), 'w').write('// Où tombe chaque lieu sur les cartes en relief, dans les unités de recits-cartes.js. Écrit par blender/cartes_recits.py.\nexport const RELIEFS = ' + json.dumps(R, separators=(',', ':')) + ';\n')
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a != 'q']:
        if n == 'jetons': [(vider(), jeton(j)) for j in ('nef', 'nef_nue', 'ost', 'convoi')]
        else: carte(n)
    ecrire()
