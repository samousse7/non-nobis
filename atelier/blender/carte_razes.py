"""La carte du Razès en relief : python carte_razes.py [q] → img/s/carte_razes.webp et les repères pour recit-razes.js
Relief sculpté à la main d'après la géographie du pays. Les distances sont un peu écartées au centre, pour que tout se lise."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scenes as Sc; from scenes import *
Q = 'q' in sys.argv; PHI = math.radians(50); SF, CF = math.sin(PHI), math.cos(PHI); LX, LY = 22.4, 18.0  # largeur et hauteur vues, en unités
# ---------- le pays ----------
def courbe(P, n=14):
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; R = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = P[i - 1:i + 3]; R.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(R + [P[-2]])
AUDE = courbe([(-8.6, -13), (-7.7, -9.6), (-7.0, -7.2), (-7.1, -5.2), (-6.1, -3.6), (-6.15, -2.1), (-5.0, -.9), (-3.9, -.45), (-3.2, .7), (-2.35, 1.7), (-2.75, 3.0), (-2.15, 4.1), (-2.85, 5.2), (-2.75, 6.4), (-3.8, 7.8), (-3.5, 10), (-4.6, 15)])
SALS = courbe([(14, -2.4), (11.2, -3.3), (9.3, -2.9), (7.6, -3.7), (6.2, -3.2), (5.35, -2.2), (5.6, -1.0), (5.0, .1), (3.9, .55), (2.7, .65), (1.9, 1.25), (.7, 1.1), (-.4, 1.55), (-1.4, 1.25), (-2.35, 1.7)])
RIAL = courbe([(14, 5.4), (10.8, 4.5), (8.9, 4.1), (7.5, 2.75), (5.9, 2.95), (4.5, 2.8), (3.0, 2.2), (1.9, 1.25)])
RUIS = courbe([(-1.0, -8.4), (-1.9, -6.6), (-3.3, -5.6), (-4.6, -5.6), (-5.6, -4.6), (-6.1, -3.6)])
ROUTE = courbe([(-4.3, 15), (-3.05, 10), (-3.3, 7.8), (-2.2, 6.4), (-2.35, 5.2), (-1.65, 4.1), (-2.25, 3.0), (-1.9, 1.85)]); ROUTE2 = courbe([(-2.65, 1.4), (-3.55, .3), (-4.6, -.5), (-5.6, -1.7), (-5.6, -3.4), (-6.6, -5.1), (-6.5, -7.2), (-7.2, -9.6), (-8, -14)]); ROUTE3 = courbe([(-1.9, 1.7), (-.4, 1.95), (.8, 1.5), (2.0, 1.65), (3.0, 2.6), (4.5, 3.2), (6.0, 3.35), (7.6, 3.1), (9.1, 4.45), (14, 5.8)]); ROUTE4 = courbe([(2.0, 1.65), (2.9, 1.0), (4.1, .9), (5.3, .4), (5.95, -1.0), (5.7, -2.1), (5.2, -2.5)]); SENT = courbe([(-2.1, 1.4), (-1.7, .5), (-2.7, -.3), (-2.75, -1.5), (-2.2, -2.2), (-1.7, -2.3)]); SENT2 = courbe([(-.6, -3.6), (-.2, -4.2), (.5, -4.7), (.9, -5.4)])
# nom : x, y, altitude, rayon du plat, raideur
LIEUX = dict(alet=(-1.3, 6.15, .1, 1.15, .7), arques=(6.35, 4.35, .16, 1.15, .9), coustaussa=(1.15, 2.95, 1.5, .72, .34), blanchefort=(3.85, 1.75, 1.15, .32, .5), rennes=(-1.0, -2.75, 2.45, 1.02, .36), bains=(4.3, -1.7, .16, .95, .8), campagne=(-4.75, -2.5, .12, 1.15, .7), bezu=(1.2, -5.75, 2.95, .6, .3), couiza=(-2.85, 2.15, .06, .5, .45))
N = 420 if Q else 860; X = np.linspace(-13, 13, N); Y = np.linspace(-15, 15, int(N * 30 / 26)); GX, GY = np.meshgrid(X, Y, indexing='ij')
def dist(P, w=None):
    d = np.full(GX.shape, 1e9)
    for a, b in zip(P[:-1], P[1:]):
        v = b - a; l = max(1e-9, v @ v); t = np.clip(((GX - a[0]) * v[0] + (GY - a[1]) * v[1]) / l, 0, 1); d = np.minimum(d, (GX - a[0] - t * v[0]) ** 2 + (GY - a[1] - t * v[1]) ** 2)
    return np.sqrt(d)
rg = np.random.default_rng(11); lis = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def bruit2(f, g=0):  # bruit de valeur lissé
    q = np.random.default_rng(100 + g); T = q.random((96, 96)); u, v = (GX + 40) * f, (GY + 40) * f; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; a, b = a * a * a * (a * (a * 6 - 15) + 10), b * b * b * (b * (b * 6 - 15) + 10); h = lambda x, y: T[x % 96, y % 96]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b
fbm = lambda f, n, g=0: sum(bruit2(f * 2 ** k, g + k) * .5 ** k for k in range(n)) / sum(.5 ** k for k in range(n)); crete = lambda f, n, g=0: sum((1 - abs(2 * bruit2(f * 2 ** k, g + k) - 1)) ** 2 * .5 ** k for k in range(n)) / sum(.5 ** k for k in range(n))
dA, dS, dR, dr = dist(AUDE), dist(SALS), dist(RIAL), dist(RUIS); val = np.minimum(np.minimum(lis((dA - .55) / 2.5), lis((dS - .28) / 1.7)), np.minimum(lis((dR - .5) / 2.0), lis((dr - .15) / 1.6)))
H = .06 + val * (.35 + 2.0 * crete(.21, 5, 3) ** 1.25 + .7 * fbm(.12, 2, 9)) * (1 + .3 * np.clip((-GY - 2) / 8, 0, 1) + .25 * np.clip((GX - 2) / 9, 0, 1)) + .05 * fbm(1.1, 3, 20)
def bosse(x, y, h, rx, ry, a=0, p=2.0): c, s = math.cos(a), math.sin(a); u, v = ((GX - x) * c + (GY - y) * s) / rx, (-(GX - x) * s + (GY - y) * c) / ry; return h * np.exp(-(u * u + v * v) ** (p / 2))
H += bosse(4.95, 1.6, 1.3, .8, .55, .3) * val ** .3  # le Cardou, derrière Blanchefort
H = np.maximum(H, bosse(1.1, -5.8, 2.95, 2.3, .62, .05, 3.0) * (.84 + .26 * crete(.9, 3, 40)))  # la crête du Bézu
B = bosse(7.9, -7.9, 5.2, 2.7, 1.5, -.14, 3.6); H = np.maximum(H, B * (.6 + .5 * crete(.5, 5, 50)) + .12 * B * fbm(1.7, 4, 60)); H += bosse(7.9, -7.9, 1.0, 4.2, 2.8, 0, 2) * val
def creuser(x, y, r0, r1, bas): global H; d = np.hypot(GX - x, (GY - y) * 1.0); w = (1 - lis((d - r0) / (r1 - r0))); H = H * (1 - w) + np.minimum(H, bas + .25 * crete(.6, 3, 33)) * w
for a in ((-1.0, -2.75, 1.5, 2.7, .55), (1.15, 2.95, 1.1, 1.9, .3), (4.4, -3.3, 1.5, 2.6, .25), (3.85, 1.75, .5, 1.1, .3)): creuser(*a)
for n, (x, y, z, r, k) in LIEUX.items():
    d = np.hypot(GX - x, GY - y) + (.16 * (fbm(1.1, 3, 77) - .5) * 2 if n in ('rennes', 'coustaussa', 'bezu') else 0); w = 1 - lis((d - r) / k); H = H * (1 - w) + z * w
    if n in ('rennes', 'coustaussa'): T_ = 1 - lis((d - r - .1) / 1.25); H = np.maximum(H, z * .52 * T_ * (.8 + .4 * crete(1.3, 3, 71)))
    if n == 'x': H += .16 * np.exp(-((d - r - .16) / .14) ** 2) * (crete(1.6, 2, 70) - .5)
eau = lambda d, l: 1 - lis((d - l) / .07); W_ = np.maximum(np.maximum(eau(dA, .2), eau(dS, .1)), np.maximum(eau(dR, .085), eau(dr, .045))); lit = np.maximum(np.maximum(1 - lis((dA - .24) / .4), 1 - lis((dS - .12) / .34)), np.maximum(1 - lis((dR - .1) / .34), 1 - lis((dr - .05) / .25))); H = H * (1 - lit) + .05 * lit - .05 * W_
alt = lambda x, y: float(H[int(np.clip(round((x + 13) / 26 * (len(X) - 1)), 0, len(X) - 1)), int(np.clip(round((y + 15) / 30 * (len(Y) - 1)), 0, len(Y) - 1))])
# ---------- la couleur, peinte point par point ----------
gx, gy = np.gradient(H, X, Y); pente = np.sqrt(gx ** 2 + gy ** 2); C = lambda h: np.array(hexa(h)[:3]); mel = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]; f1, f2, f3 = fbm(.5, 4, 80), fbm(2.2, 3, 90), fbm(.16, 3, 95)
col = mel(C('#8f9a4e'), C('#a9a45a'), lis((f1 - .35) / .3)); col = mel(col, C('#b3a066'), lis((H - .55) / .9) * .8); col = mel(col, C('#8a8a48'), lis((f2 - .5) / .25) * .45); col = mel(col, C('#b8875a'), lis((f3 - .56) / .1) * lis((H - .1) / .3) * .42)
plat = (1 - lis((val - .1) / .32)) * (1 - lis((pente - .3) / .3)); col = mel(col, C('#9fb05a'), plat * .8)
# les champs et les vignes, en lanières près de l'eau
cs, sn = math.cos(.5), math.sin(.5); fu, fv = (GX * cs + GY * sn) / .62, (-GX * sn + GY * cs) / .4; iu = np.floor(fu).astype(int); iv = np.floor(fv + .5 * (iu % 2)).astype(int); ch = np.random.default_rng(5).random((64, 64))[iu % 64, iv % 64]; bord = np.minimum(np.minimum(fu % 1, 1 - fu % 1) * .62, np.minimum((fv + .5 * (iu % 2)) % 1, 1 - (fv + .5 * (iu % 2)) % 1) * .4); champ = plat * lis((bord - .015) / .02) * (ch > .34)
for a, b, c in ((.34, .52, '#c4b768'), (.52, .68, '#86a04c'), (.68, .84, '#b08a5c'), (.84, 1.01, '#a7b765')): col = mel(col, C(c), champ * ((ch > a) & (ch <= b)) * .75)
rang = (np.sin(fv * 2 * math.pi * 4.5) > .1) & (ch > .68) & (ch <= .84); col = mel(col, C('#6d7a3a'), champ * rang * .6)
str_ = .5 + .5 * np.sin((H + .12 * fbm(1.2, 3, 150)) * 26); rk = mel(C('#94805f'), C('#cdbd9b'), np.clip(.55 * str_ + .6 * (fbm(3.2, 3, 140) - .2), 0, 1)); roc = lis((pente - 1.35) / .7); col = col * (1 - roc[..., None] * .92) + rk * roc[..., None] * .92; haut = lis((H - 2.9) / .8); col = mel(col, C('#aba596'), haut * .85); neige = lis((H - 4.0 + 1.1 * (f2 - .5)) / .5) * lis((2.6 - pente) / 1.4); col = mel(col, C('#f3f4f6'), neige * .85)
for P, l, t in ((ROUTE, .05, .9), (ROUTE2, .05, .9), (ROUTE3, .045, .9), (ROUTE4, .035, .85), (SENT, .028, .8), (SENT2, .025, .7)): col = mel(col, C('#dcc79a'), (1 - lis((dist(P) - l) / .04)) * t)
for n, (x, y, z, r, k) in LIEUX.items(): d = np.hypot(GX - x, GY - y); col = mel(col, C('#cdb98a'), (1 - lis((d - r * .72) / .3)) * (.75 if n not in ('bezu', 'blanchefort') else .3))
d = np.hypot(GX - 3.85, GY - 1.75); col = mel(col, C('#efeadd'), (1 - lis((d - .38) / .25)) * .9)
grv = np.maximum(1 - lis((dA - .27) / .09), np.maximum(1 - lis((dS - .14) / .07), 1 - lis((dR - .125) / .06))); col = mel(col, C('#d8c99a'), grv * .7); prof_ = mel(C('#4f9fc4'), C('#2f7fae'), lis((.2 - dA) / .16)); col = col * (1 - W_[..., None]) + prof_ * W_[..., None]
def terrain():
    nx, ny = GX.shape; me = bpy.data.meshes.new('pays'); v = np.stack([GX, GY, H], -1).reshape(-1, 3).astype(np.float32); i = np.arange(nx * ny).reshape(nx, ny); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype=np.int32)); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    a = me.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([col, W_[..., None]], -1).astype(np.float32).ravel()); me.validate(); o = bpy.data.objects.new('pays', me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new('pays'); m.use_nodes = True; nt, b = noeud(m); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'teinte'; ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 9; ns.inputs['Detail'].default_value = 8; g = nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'], ns.inputs['Vector']); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'OVERLAY'; mx.inputs[0].default_value = .28; nt.links.new(at.outputs[0], mx.inputs[6]); nt.links.new(ns.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    rr = nt.nodes.new('ShaderNodeMath'); rr.operation = 'MULTIPLY_ADD'; rr.inputs[1].default_value = -.72; rr.inputs[2].default_value = .93; nt.links.new(at.outputs[1], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .3; bp.inputs['Distance'].default_value = .04; nt.links.new(ns.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); o.data.materials.append(m)
# ---------- les bois : quelques arbres modèles, recopiés ----------
def modele_arbre(f):
    n = len(OBJS); f(); L = OBJS[n:]; del OBJS[n:]
    for o in L: o.hide_render = True
    return [(o, o.matrix_world.copy()) for o in L]
def planter():
    g = random.Random(8); P1 = lambda c, d: (lambda: [tour([(0, .3, .3), (.12, .52, .52), (.5, .42, .42), (1.25, .02, .02)], tissu(c, d), 8)]); R1 = lambda c, d, s: (lambda: [boule((x, y, z), (r, r, r * .9), tissu(c, d), seg=8) for x, y, z, r in ((0, 0, .42, .46), (.26, .1, .34, .34), (-.24, -.12, .36, .36), (.05, -.2, .56, .3))[:s]])
    A = [modele_arbre(f) for f in (P1('#56743f', '#435f38'), P1('#5f7d44', '#4a6639'), R1('#728b4a', '#5a7340', 4), R1('#7f9450', '#637a40', 4), R1('#8c9853', '#6c7b42', 3), R1('#9c8a56', '#7d6d44', 3))]
    dens = fbm(.42, 3, 120); n = 0; rou = np.minimum.reduce([dist(P) for P in (ROUTE, ROUTE2, ROUTE3, ROUTE4, SENT, SENT2)]); IX = lambda v, a, b, k: int(np.clip(round((v - a) / (b - a) * (k - 1)), 0, k - 1))
    for _ in range(26000):
        x, y = g.uniform(-12.6, 12.6), g.uniform(-14, 14); i, j = IX(x, -13, 13, len(X)), IX(y, -15, 15, len(Y)); 
        if W_[i, j] > .02 or lit[i, j] > .55 or rou[i, j] < .13 or pente[i, j] > 1.7 or H[i, j] > 3.1: continue
        if any(math.hypot(x - a, y - b) < r + (.42 if k_ != 'bezu' else .1) or abs(x - a) < 1.6 and -2.3 < y - b < 0 for k_, (a, b, _, r, _) in LIEUX.items()): 
            if g.random() > .05 or any(math.hypot(x - a, y - b) < r + .1 for a, b, _, r, _ in LIEUX.values()): continue
        s = dens[i, j] + .1 * min(1.4, H[i, j]) - (.5 if champ[i, j] > .4 else 0)
        if s < .655 + g.uniform(-.03, .05): continue
        k = g.choices(range(6), (3, 3, 3, 3, 2, .8) if H[i, j] > .7 else (1, 1, 3, 3, 3, 1.4))[0]; e = g.uniform(.15, .24); T = Matrix.Translation(Vector((x, y, float(H[i, j]) - .02))) @ Matrix.Rotation(g.uniform(0, 6.3), 4, 'Z') @ Matrix.Scale(e, 4); n += 1
        for o, m in A[k]: c = o.copy(); c.hide_render = False; bpy.context.scene.collection.objects.link(c); c.matrix_world = T @ m
    print('arbres', n)
# ---------- les huit lieux ----------
class lieu_:
    def __init__(s, n, e): x, y, z = LIEUX[n][:3]; s.c = pose_m(Matrix.Translation(Vector((x, y, z - .02))) @ Matrix.Scale(e, 4))
    def __enter__(s): return s.c.__enter__()
    def __exit__(s, *a): return s.c.__exit__(*a)
def lieux():
    P, P2, CH, T, AR = PIERRE(), PIERRE2(), CHAUX(), TUILE(), ARDOISE(); BL = matiere('blanche', '#f4efe2', '#d3cab6', 1.1, 1); g = random.Random(3); BO = BOIS()
    def village(L, e=1): [maison(x, y, l * e, p * e, h, CH if i % 3 else P, T, a, 0, .55) for i, (x, y, l, p, h, a) in enumerate(L)]
    with lieu_('alet', .265):  # l'abbaye, son clocher, ses murs
        [mur(a, b, 1.1, P, .35) for a, b in zip([(-3.6, -2.8), (3.4, -3.1), (4.4, .6), (2.6, 3.6), (-2.8, 3.4), (-4.2, .4)], [(3.4, -3.1), (4.4, .6), (2.6, 3.6), (-2.8, 3.4), (-4.2, .4), (-3.6, -2.8)])]; [tour_r(x, y, .55, 1.7, P) for x, y in ((-3.6, -2.8), (3.4, -3.1), (4.4, .6), (2.6, 3.6), (-2.8, 3.4), (-4.2, .4))]
        maison(.3, 1.2, 4.6, 1.9, 2.5, P, T, 0, 0, .6); maison(.3, .1, 4.2, 1, 1.4, P, T); tour_r(2.9, 1.2, 1.0, 2.2, P, toit=(T, .7), cr=False); tour_c(-2.2, 1.3, 1.5, 4.6, P, toit=(T, .8), cr=False); village(((-2.4, -1.4, 1.3, 1, 1.1, .2), (-.8, -1.7, 1.2, 1, 1.2, -.1), (.9, -1.6, 1.4, 1, 1.0, .1), (2.4, -1.7, 1.1, 1, 1.2, -.2)))
    with lieu_('arques', .265):  # le donjon aux quatre tourelles, encore en chantier
        [mur(a, b, 1.2, P2, .4) for a, b in zip([(-3.6, -3), (3.6, -3), (3.6, 3), (-3.6, 3)], [(3.6, -3), (3.6, 3), (-3.6, 3), (-3.6, -3)])]; tour_c(0, .4, 2.3, 5.6, P2, cr=False); [tour_r(x, .4 + y, .52, 2.4, P2, z=3.9, toit=(AR, 1.4) if x < 0 else None, cr=x > 0) for x in (-1.15, 1.15) for y in (-1.15, 1.15)]; maison(-2.3, -1.6, 1.6, 1.2, 1.2, P2, T)
        [tube([(x, y, 0), (x, y, 5.2)], .07, BO, 6) for x, y in ((1.75, -1.1), (1.75, .4), (1.75, 1.9))]; [tube([(1.75, -1.2, z), (1.75, 2, z)], .06, BO, 6) for z in (1.6, 3.2, 4.8)]; tube([(1.2, -.4, 6.2), (3.0, -1.6, 7.8)], .1, BO, 6); tube([(3.0, -1.6, 7.8), (3.0, -1.6, 4.4)], .035, BO, 5); [boule((2.6 + a, -2 + b, .2), (.32, .28, .24), P2, seg=6) for a, b in ((0, 0), (.5, .2), (.2, .5))]
    with lieu_('coustaussa', .265):  # le château fendu
        tour_c(-1.3, .6, 1.5, 3.4, P2, cr=False); objet([(-2.1, -.2, 3.4), (-.5, -.2, 3.4), (-.5, 1.4, 3.4), (-2.1, 1.4, 3.4), (-1.9, 0, 4.4), (-1.4, 1.2, 4.9)], [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5)], P2, lisse=False); mur((-.5, 1.1), (1.0, 1.4), 2.3, P2, .4, cr=False); mur((1.0, 1.4), (1.9, 1.2), 1.0, P2, .4, cr=False); mur((-2, -.4), (-.7, -.9), 1.4, P2, .4, cr=False); tour_c(2.1, .7, 1.0, 1.9, P2, ang=.3, cr=False); village(((.4, -1.0, 1.2, 1, 1.0, .1), (1.7, -1.1, 1.1, 1, .9, -.2), (-.9, -1.7, 1.2, .9, .9, 0)))
    with lieu_('blanchefort', .265):  # le rocher blanc
        [boule((a, b, c), (r, r * .85, h), BL, seg=8) for a, b, c, r, h in ((0, 0, .8, 1.35, 2.3), (1.1, .4, .3, 1.0, 1.5), (-1.1, .2, .2, .95, 1.4), (.3, -.7, 0, 1.0, 1.2), (-.5, .6, .9, .8, 1.7))]; tour_c(.05, .1, 1.2, 1.5, P2, z=2.5, cr=False); mur((-.6, .55), (-.6, -.45), .9, P2, .3, cr=False, z=2.9)
    with lieu_('rennes', .265):  # le village au vent et son église
        [mur(a, b, .9, P, .35) for a, b in zip([(-3.4, -1.9), (-.4, -2.9), (3.0, -2.2)], [(-.4, -2.9), (3.0, -2.2), (3.7, .2)])]; maison(1.4, -.5, 3.0, 1.5, 1.9, P, T, .12, 0, .65); tour_c(-.55, -.65, 1.0, 3.3, P, ang=.12, toit=(T, .8), cr=False); tour_c(-2.5, 1.2, 1.7, 2.9, P2); mur((-1.7, 1.5), (.2, 1.9), 1.7, P2, .4)
        village(((-2.5, -.9, 1.2, 1.1, 1.1, .3), (.6, 1.4, 1.3, 1.1, 1.2, .1), (2.2, 1.5, 1.2, 1.1, 1.1, -.2), (3.0, .6, 1.1, 1, 1.0, -.4), (-.2, -2.0, 1.2, .9, .9, .1), (1.6, -1.9, 1.3, .9, .9, -.15), (-1.4, .3, 1.1, 1, 1.1, .2)))
    with lieu_('bains', .265):  # l'eau chaude au fond du vallon
        maison(-1.2, .9, 2.4, 1.3, 1.7, P, T, .1, 0, .6); tour_c(-2.7, .8, .95, 3.0, P, ang=.1, toit=(T, .8), cr=False); village(((.9, 1.3, 1.3, 1.1, 1.3, -.2), (-1.8, -1.0, 1.3, 1.1, 1.1, .2), (-.2, -1.4, 1.2, 1, 1.2, -.1), (2.2, .6, 1.2, 1, 1.1, .3))); boite((1.5, -.9, .12), (.24, 1.5, 2.1), P2); boite((1.5, -.9, .2), (.14, 1.15, 1.7), m_eau('#8fd4d6', 4, .1))
        for i, (a, b) in enumerate(((1.1, -.7), (1.9, -1.1))): fumee(a, b, .5, 3.6, .22, '#f4f2ee', 26, .22)
    with lieu_('campagne', .265):  # la maison du Temple
        n = 9; Pn = [(3.3 * math.cos(2 * math.pi * i / n + .2), 2.9 * math.sin(2 * math.pi * i / n + .2)) for i in range(n)]; [mur(Pn[i], Pn[(i + 1) % n], 1.3, CH, .4) for i in range(n)]; [tour_r(x, y, .6, 1.9, CH, toit=(T, .9), cr=False) for x, y in Pn[::3]]; maison(.2, .9, 3.0, 1.5, 2.0, CH, T, 0, 0, .65); tour_c(-1.75, .9, 1.0, 3.2, CH, toit=(T, .8), cr=False); village(((-.9, -1.1, 1.5, 1, 1.1, .1), (1.2, -1.0, 1.4, 1, 1.1, -.1)))
        tube([(2.5, .9, 0), (2.5, .9, 5.2)], .08, BO, 6); W = tissu('#f6f2e8', '#e4dfd2'); R_ = tissu('#c3122b', '#9b0f22'); boite((3.35, .88, 4.45), (1.2, .06, 1.6), W); boite((3.35, .82, 4.45), (.95, .06, .26), R_); boite((3.35, .82, 4.5), (.26, .06, 1.1), R_)
    with lieu_('bezu', .33):  # la ruine sur la crête
        tour_c(-1.4, .1, 1.2, 2.2, P2, cr=False); objet([(-2, -.5, 2.2), (-.8, -.5, 2.2), (-.8, .7, 2.2), (-2, .7, 2.2), (-1.7, .3, 3.3)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], P2, lisse=False); mur((-.8, .2), (.8, -.05), 1.5, P2, .35, cr=False); mur((.8, -.05), (1.5, .15), .7, P2, .35, cr=False); mur((2.0, .1), (2.9, -.1), 1.3, P2, .35, cr=False); [boule((x, y, .1), (.4, .35, .3), P2, seg=6) for x, y in ((1.7, -.6), (.3, -.9), (-2.6, -.5), (3.3, .5))]
    with lieu_('couiza', .19): village(((-1.4, .3, 1.3, 1.1, 1.2, .2), (.2, .8, 1.3, 1.1, 1.3, -.1), (-.6, -.9, 1.2, 1, 1.0, .1), (1.4, -.2, 1.1, 1, 1.1, .3)))
    for x, y, a, l in ((-2.4, 1.72, -.75, .66), (-6.05, -2.6, .1, .66), (-2.82, 5.6, .1, .66), (5.5, -1.75, .1, .42), (2.0, 1.42, 1.2, .42)):  # les ponts
        with pose_m(Matrix.Translation(Vector((x, y, .1))) @ Matrix.Rotation(a, 4, 'Z')): boite((0, 0, .02), (.07, .13, l), P); [boite((0, s * .07, .075), (.05, .02, l), P) for s in (1, -1)]
def rendre():
    sc = bpy.context.scene; VT.clear(); FIG.clear(); OBJS.clear(); MATS.clear(); Sc.modele.IDM = None; M[:] = [Matrix.Identity(4)]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    ciel('#e9dcc4', '#c7d3e0', '#8fb0d8', .62); soleil_(-58, 31, 4.9, '#ffe0ac', 1); terrain(); planter(); lieux()
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = LX; c.clip_end = 400; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; o.location = (.4, 1.1 / SF - 60 * CF, 60 * SF); o.rotation_euler = (math.pi / 2 - PHI, 0, 0)
    e = 42 if Q else 100; sc.render.engine = 'CYCLES'; sc.cycles.samples = 16 if Q else 40; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.sample_clamp_indirect = 4; sc.render.film_transparent = False; sc.render.resolution_x, sc.render.resolution_y = int(LX * e), int(LY * e); sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .45; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'; f = '/tmp/spr/carte_razes'; sc.render.filepath = f + '.png'; t = time.time(); bpy.ops.render.render(write_still=True); im = cv2.imread(f + '.png').astype(np.float32) / 255
    g = cv2.GaussianBlur(im, (0, 0), 1.2); im = np.clip(im + (im - g) * .3, 0, 1); hs = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hs[..., 1] = np.clip(hs[..., 1] * 1.08, 0, 1); im = (cv2.cvtColor(hs, cv2.COLOR_HSV2BGR).clip(0, 1) * 255).astype(np.uint8); cv2.imwrite(f + '_f.png', im)
    if not Q: cv2.imwrite(f'{OUT}/carte_razes.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 80])
    print('CARTE', round(time.time() - t), 's'); print(json.dumps({n: [round(x, 2), round(y * SF + z * CF, 2)] for n, (x, y, z, *_) in LIEUX.items()} | {'bugarach': [7.9, round(-7.9 * SF + alt(7.9, -7.9) * CF, 2)]}))
rendre()
