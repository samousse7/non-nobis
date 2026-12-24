"""La grande carte en relief, à côté du vitrail : python carte_monde.py [q] monde occident orient
Même projection que carte/construire.py, pour que les provinces du jeu tombent juste dessus. Altitudes GEBCO_08 (NASA), côtes, lacs et fleuves Natural Earth.
→ img/s/relief_*.webp et js/relief.js"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cartes_recits as CR; from cartes_recits import *
CR.PHI = math.radians(64); CR.SF, CR.CF = math.sin(CR.PHI), math.cos(CR.PHI); PHI, SF, CF = CR.PHI, CR.SF, CR.CF
ICI = os.path.dirname(os.path.abspath(__file__))
# conique conforme de Lambert, WGS84, parallèles 33 et 53, origine 43 N 17 E : celle de construire.py, écrite à la main
_A, _E2 = 6378.137, .0066943799901413165; _E = math.sqrt(_E2); _m = lambda p: math.cos(p) / math.sqrt(1 - _E2 * math.sin(p) ** 2); _t = lambda p: np.tan(math.pi / 4 - p / 2) / ((1 - _E * np.sin(p)) / (1 + _E * np.sin(p))) ** (_E / 2)
_N = (math.log(_m(33 * RD)) - math.log(_m(53 * RD))) / (math.log(_t(33 * RD)) - math.log(_t(53 * RD))); _F = _m(33 * RD) / (_N * _t(33 * RD) ** _N); _R0 = _A * _F * _t(43 * RD) ** _N
def lcc():
    def f(lo, la): r = _A * _F * _t(np.asarray(la, float) * RD) ** _N; q = _N * (np.asarray(lo, float) - 17) * RD; return (r * np.sin(q) + 2230) * 8, (1760 - (_R0 - r * np.cos(q))) * 8
    def g(x, y):
        X, Y = np.asarray(x, float) / 8 - 2230, 1760 - np.asarray(y, float) / 8; r = np.sqrt(X * X + (_R0 - Y) ** 2); q = np.arctan2(X, _R0 - Y); u = (r / (_A * _F)) ** (1 / _N); p = math.pi / 2 - 2 * np.arctan(u)
        for _ in range(5): p = math.pi / 2 - 2 * np.arctan(u * ((1 - _E * np.sin(p)) / (1 + _E * np.sin(p))) ** (_E / 2))
        return q / _N / RD + 17, p / RD
    return f, g
MOD = ('Reservoir', 'Barrag', 'Baraj', 'Buhayrat', 'Vodokhr', 'Vdskh', 'Asad', 'Nasser', 'Keban', 'Atat', 'Kuyb', 'Rybin', 'Tsiml', 'Kakh', 'Kremen', 'Tharthar', 'Mosul', 'Hammar', 'Qadisiyah', 'Gorki', 'Saratov', 'Volgograd', 'Ivank', 'Kaniv', 'Kiev', 'Kyiv', 'Dnipr', 'Krasn', 'Razzaza', 'Habban')
# aridité, à la louche : 0 pays vert, 1 désert. Entre les points, moyenne pondérée par la distance
ARIDE = [(-9, 53, 0), (-3, 57, 0), (0, 52, 0), (2, 47, 0), (-1, 44, .05), (-8, 43, 0), (-4, 42.5, .2), (-4, 40, .55), (-1.5, 41.3, .6), (-6, 38.5, .5), (-3, 37.2, .6), (-1, 38, .75), (2, 42, .3), (3.5, 43.6, .3), (5.3, 43.6, .4), (9, 40, .45), (9, 45.3, .05), (12, 43.5, .2), (12.5, 41.5, .3), (16.5, 40.8, .5), (14.5, 37.3, .6), (15, 48, 0), (20, 52, 0), (20, 47, .12), (25, 45.5, .12), (22, 41.5, .3), (22.5, 38.5, .55), (25, 35.2, .6), (28, 38.5, .45), (31, 41, .1), (33, 38.5, .62), (32, 36.6, .45), (37, 39, .5), (39, 40.9, .1), (41.5, 41.6, .05), (43, 39, .45), (46, 38, .6), (30, 52, 0), (31, 47, .35), (38, 47, .35), (45, 46, .6), (42, 43.5, .15), (-6, 34, .4), (-5, 32, .75), (0, 35.5, .5), (0, 32.5, .95), (5, 36.6, .3), (5, 33.5, .95), (9.5, 36.7, .35), (10, 33.8, .9), (13, 32.5, .85), (13, 30.5, 1), (18, 30, 1), (21.7, 32.6, .55), (24, 31.2, .9), (27, 30.4, 1), (30, 27, 1), (34, 29.5, 1), (33.0, 35, .42), (35.7, 34.2, .15), (35.3, 33, .3), (35.0, 32.1, .42), (35.9, 35.2, .2), (34.8, 31.2, .85), (35.6, 31.4, .85), (36.1, 32.8, .6), (36.4, 33.5, .55), (36.9, 34.6, .6), (37.8, 33.6, 1), (37, 36.2, .5), (36.3, 36.4, .3), (35.6, 37, .3), (38.8, 37, .6), (39.5, 35, .95), (41, 37.3, .6), (43.2, 36.4, .6), (43, 34, 1), (44.4, 33.2, .55), (46, 32, .7), (42, 31, 1), (38, 31, 1), (46, 35.5, .5)]
class Monde(Pays):
    def rivieres(s, rang, plus):  # sans les canaux modernes de Suez
        vrai = CR.geojson; dans = lambda q: any(31.75 < a < 33.2 and 29.6 < b < 31.5 for a, b, *_ in q)
        def tri(n):
            if 'rivers' not in n: return vrai(n)
            R = []
            for f in vrai(n):
                G = f['geometry']
                if not G or (f['properties'].get('featurecla') or '') == 'Canal': continue
                L = [G['coordinates']] if G['type'] == 'LineString' else G['coordinates']; L = [q for q in L if not dans(q)]
                if L: R.append({'properties': f['properties'], 'geometry': {'type': 'MultiLineString', 'coordinates': L}})
            return R
        CR.geojson = tri
        try: return super().rivieres(rang, plus)
        finally: CR.geojson = vrai
    def masque_terre(s):
        t = super().masque_terre(); k = 4; im = np.zeros(t.shape, np.uint8)
        for f in geojson('ne_10m_lakes'):
            p = f['properties']; n = ' '.join(str(p.get(q) or '') for q in ('name', 'name_alt', 'featurecla')).lower()
            if (p.get('scalerank') or 0) > 6 or not f['geometry'] or any(m.lower() in n for m in MOD): continue
            for q in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates']):
                r = np.array(q[0])[:, :2]
                if r[:, 0].max() < s.lo.min() or r[:, 0].min() > s.lo.max() or r[:, 1].max() < s.la.min() or r[:, 1].min() > s.la.max(): continue
                cv2.fillPoly(im, [np.round(s.pix(r[:, 0], r[:, 1]) * 2 ** k).astype(np.int32)], 1, cv2.LINE_8, k)
        return np.minimum(t, 1 - cv2.GaussianBlur(im.astype(np.float32), (0, 0), .7))
    def poser(s, L, r, dz=0):  # les villes : un petit replat ; {id: (lon, lat)}
        s.L = {}; k = int(r * 2.4 / s.dx)
        for n, (lo, la, e) in L.items():
            x, y = s.ou(lo, la); i, j = s.ij(x, y); a, b, c, d = max(0, i - k), i + k, max(0, j - k), j + k; q = np.s_[a:b, c:d]; R = r * e; dd = np.hypot(s.GX[q] - x, s.GY[q] - y); t = s.terre[q] > .5; m = (dd < R) & t; z = max(.012, float(np.median(s.H[q][m])) if m.any() else .012); w = (1 - lis((dd - R * .8) / (R * .8))) * t; s.H[q] = s.H[q] * (1 - w) + z * w; s.L[n] = (x, y, z, R); s.riv[q] = np.where(dd < R * .55, 9, s.riv[q])
    def aride(s):
        pas = 6; lo, la = s.lo[::pas, ::pas], s.la[::pas, ::pas]; A = np.zeros_like(lo); W = np.zeros_like(lo)
        for a, b, v in ARIDE: w = 1 / (((lo - a) * .8) ** 2 + (la - b) ** 2 + .12) ** 1.7; A += w * v; W += w
        return cv2.resize((A / W).astype(np.float32), (s.GX.shape[1], s.GX.shape[0]), interpolation=cv2.INTER_CUBIC)
    def peindre(s, e):  # e : échelle des motifs
        H, m, GX, GY, la, lo = s.H, s.m, s.GX, s.GY, s.la, s.lo; gx, gy = np.gradient(H, s.X, s.Y); s.pente = pt = np.sqrt(gx ** 2 + gy ** 2); f1, f2, f3 = s.fbm(.9 * e, 4, 80), s.fbm(3.2 * e, 3, 90), s.fbm(.3 * e, 3, 95); ar = s.aride()
        nil = 1 - lis((np.minimum(np.hypot((lo - 31.05) * .86, la - 30.95) - .78, np.where((la < 30.3) & (lo < 31.7), s.riv * s.u / 8 / 111 - .13, 9)) + .1 * (f2 - .5)) / .12); meso = (1 - lis((s.riv * s.u / 8 / 111 - .1 + .1 * (f2 - .5)) / .15)) * lis((lo - 35.6) / .5) * (la < 37.5); ar = np.clip(ar * (1 - np.maximum(nil * (la < 31.8), meso * .75)) + .28 * (f1 - .5), 0, 1); s.ar = ar; s.nil = nil * (la < 31.8)
        str_ = .5 + .5 * np.sin((H + .02 * f2) * 160); rk = mel(C('#8d7a5c'), C('#c9b994'), np.clip(.45 * str_ + .6 * (s.fbm(5 * e, 3, 140) - .2), 0, 1)); s.W = np.where(s.terre > .5, 1 - lis(s.riv / .022), 1.)
        vert = mel(C('#93a556'), C('#a9af62'), lis((f1 - .35) / .3)); vert = mel(vert, C('#7f9450'), lis((la - 50 + 5 * (f3 - .5)) / 6) * .7); sec = mel(C('#b9ab66'), C('#c9b277'), lis((f1 - .35) / .3)); des = mel(C('#dcbf87'), C('#e6cf9f'), lis((f1 - .3) / .35)); des = mel(des, C('#c79d6c'), lis((m - 500 + 300 * (f2 - .5)) / 700) * .6)
        col = mel(vert, sec, lis(ar / .55)); col = mel(col, des, lis((ar - .6) / .3)); col = mel(col, C('#7f9b45'), s.nil * .8); col = mel(col, C('#8b8a50'), lis((m - 400) / 900) * (1 - lis((ar - .5) / .3)) * .5); col = mel(col, C('#b98a5a'), lis((f3 - .56) / .1) * lis((ar - .2) / .3) * .3); nord = lis((la - 58.5 + 3 * (f1 - .5)) / 3); col = mel(col, C('#8c8f6a'), nord * .7)
        s.champ = np.zeros_like(H); roc = lis((pt - .62) / .5); col = col * (1 - roc[..., None] * .85) + rk * roc[..., None] * .85; lim = 2350 - 32 * np.clip(la - 42, -8, 30) * 1.6 + 700 * lis((ar - .3) / .4)
        col = mel(col, C('#a89c82'), lis((m - lim + 750 + 500 * (f2 - .5)) / 400) * .75); nei = lis((m - lim + 700 * (f2 - .5)) / 300) * lis((2.4 - pt) / 1.4); col = mel(col, C('#f2f5f8'), nei * .95); s.nei = nei; plage = (1 - lis((s.cote - .015) / .045)) * (1 - lis((pt - .6) / .5)); col = mel(col, C('#e9dcb4'), plage * .7)
        for x, y, z, r in s.L.values(): i, j = s.ij(x, y); k = int(r * 1.6 / s.dx) + 2; q = np.s_[max(0, i - k):i + k, max(0, j - k):j + k]; d = np.hypot(GX[q] - x, GY[q] - y); col[q] = mel(col[q], C('#cfba8c'), (1 - lis((d - r * .55) / (r * .5))) * .6)
        d = s.mer + .10 * (s.fbm(1.2 * e, 3, 170) - .5); sud = lis((46 - la) / 8); E1, E2, E3 = (mel(C(a), C(b), sud) for a, b in (('#7fb0b8', '#84c6c2'), ('#3a7e9c', '#3a8db0'), ('#234f78', '#22608f'))); a, b = lis((d - .015) / .2)[..., None], lis((d - .15) / 1.0)[..., None]; sea = (E1 * (1 - a) + E2 * a) * (1 - b) + E3 * b; eau = np.where((s.terre > .5)[..., None], np.ones(col.shape) * C('#4a97c4'), sea); col = mel(col, eau, s.W); s.col = col; s.H = s.H - .006 * s.W * (s.terre > .5)
# ---------- les villes : quelques modèles, répétés ----------
TYPES = {}
def types():
    P, P2, CH, T, A, BO = P_(); SAB = matiere('sable', '#d8bd8e', '#b7976a', 3, .4, brique=1.6); OR_ = mat('dorure', '#e2b23e', .8, .3); BL = mat('dome', '#6fa39a', .1, .5)
    def dome(x, y, r, z, m, h=.9): boule((x, y, z), (r, r, r * h), m, seg=14)
    def islam(g, n, r):
        rempart(9, r, r * .88, 1.2, SAB, .5); boite((0, .4, .7), (1.6, 1.5, 1.8), CH); dome(0, .4, .75, 1.4, BL); tour_r(1.35, 1.0, .24, 4.2, SAB, toit=(BL, .6), cr=False); R = random.Random(g); K = []
        for _ in range(200):
            if len(K) >= n: break
            a, d = R.uniform(0, 6.3), R.uniform(1.4, r - .7); x, y = d * math.cos(a), d * math.sin(a) * .88
            if any(math.hypot(x - u, y - v) < .85 for u, v in K): continue
            K.append((x, y)); h = R.uniform(.6, 1.1); boite((x, y, h / 2), (R.uniform(.7, 1), h, R.uniform(.7, 1)), CH if R.random() < .5 else SAB)
    def grec(): rempart(9, 2.9, 2.5, 1.3, P, .5, 2.0, (T, .9)); boite((0, .3, .8), (1.7, 1.6, 1.7), P); dome(0, .3, .8, 1.65, OR_); [dome(a, .3 + b, .42, 1.45, T) for a, b in ((-.85, 0), (.85, 0), (0, -.8))]; maisons(random.Random(4), 6, 1.6, 2.2, T, .75)
    def jerusalem(): rempart(11, 3.5, 3.0, 1.25, CH, .5); boite((.7, .1, .45), (2.0, .9, 2.0), CH); dome(.7, .1, .82, 1.0, OR_, 1.05); eglise(-1.3, .9, .7, P, T); tour_c(-2.4, -.5, .8, 2.7, P2); maisons(random.Random(9), 9, 1.4, 2.6, T, .62)
    def rus(): rempart(8, 2.7, 2.3, 1.0, BO, .45, 1.8, (BO, .9)); boite((0, .3, .7), (1.2, 1.5, 1.2), CH); [boule((a, .3 + b, 1.75), (.3, .3, .42), OR_, seg=10) for a, b in ((0, 0), (-.4, -.3), (.4, .3))]; maisons(random.Random(3), 6, 1.4, 2, BO, .75)
    return dict(ouest1=lambda: (cathedrale(0, .4, .62, P2, A), rempart(9, 3, 2.5, 1.2, P, .5), maisons(random.Random(1), 7, 1.6, 2.3, A, .75)), ouest2=lambda: (bourg(5, 7, A), tour_c(1.9, .6, 1, 2.8, P2)), sud1=lambda: (cathedrale(0, .4, .62, P, T, 0, 1), rempart(9, 3, 2.5, 1.2, P, .5), maisons(random.Random(2), 7, 1.6, 2.3, T, .75)), sud2=lambda: (bourg(8, 7), tour_c(1.9, .6, 1, 2.8, P)), islam1=lambda: islam(3, 9, 3.1), islam2=lambda: islam(5, 5, 2.4), grec=grec, jerusalem=jerusalem, rus=rus, chateau=lambda: (rempart(9, 3.0, 2.5, 1.7, P2, .6, 2.5), donjon(0, .3, 1.5, 3.4, P2), drapeau(1.7, -.4, 5.0)))
def genre(p):
    r, i = p['r'], p['id']
    if i == 'jer': return 'jerusalem'
    if i in ('cra', 'ama', 'mon', 'gaz', 'tor'): return 'chateau'
    if r in ('byzance', 'serbie', 'georgie', 'armenie'): return 'grec'
    if r in ('rus', 'baltes', 'coumans', 'pologne', 'suede', 'danemark') : return 'rus'
    if r in ('fatimides', 'damas', 'alep', 'mossoul', 'almoravides', 'hammadides', 'zirides', 'rum', 'danichmend', 'turcs', 'abbassides'): return 'islam1' if p['w'] >= 4 else 'islam2'
    if r in ('jerusalem', 'tripoli', 'antioche', 'edesse', 'barcelone', 'toulouse', 'normands', 'genes', 'pise', 'venise', 'pape', 'aragon', 'leon', 'portugal') or p['id'] in ('pro', 'val', 'dau', 'guy', 'gas', 'que', 'per', 'lom', 'tos', 'rom', 'spo', 'vro', 'pie', 'dal', 'sar', 'cor'): return 'sud1' if p['w'] >= 4 else 'sud2'
    return 'ouest1' if p['w'] >= 4 else 'ouest2'
def semer(s, E, k):  # chaque modèle devient une collection ; les villes n'en sont que des copies
    V = types(); K = {}
    for i, (x, y, z, r) in s.L.items():
        g = E[i]
        if g not in K:
            a = len(OBJS); V[g](); L = OBJS[a:]; del OBJS[a:]; c = bpy.data.collections.new(g); [c.objects.link(o) for o in L]; [bpy.context.scene.collection.objects.unlink(o) for o in L if o.name in bpy.context.scene.collection.objects]; K[g] = c
        o = bpy.data.objects.new(i, None); o.instance_type = 'COLLECTION'; o.instance_collection = K[g]; o.location = (x, y, z - .004); o.scale = (k * r,) * 3; o.rotation_euler = (0, 0, random.Random(i).uniform(-.25, .25)); bpy.context.scene.collection.objects.link(o)
FEN = dict(monde=((19160, 13480), (38320, 26960), 40, 3072, 1150, .2, 1.15, 6), occident=((8100, 10400), (15000, 14600), 30, 3200, 1300, .22, 1.0, 8), orient=((31500, 20700), (11000, 10400), 30, 3200, 1300, .31, .85, 8))
def carte(nom):
    t = time.time(); vider(); ctr, tl, LX, px, n, ex, pu, rang = FEN[nom]; u = tl[0] / LX; lin = np.linspace; pts = 520 if Q else n
    np.linspace = lambda a, b, m=50, **k: lin(a, b, pts if m in (420, 900) else m, **k)  # la finesse du terrain dépend de la fenêtre
    s = Monde(nom, lcc(), ctr, tl, u, ex, pu, rang); np.linspace = lin; D = json.load(open(f'{ICI}/../site/data/carte.json')); f, g = lcc(); L, E = {}, {}
    for p in D['provinces']:
        x, y = p['v']
        if abs(x - ctr[0]) > tl[0] / 2 - 60 or abs(y - ctr[1]) > tl[1] / 2 - 60 or (nom == 'monde' and p['w'] < 2): continue
        lo, la = g(x, y); L[p['id']] = (float(lo), float(la), .8 + .09 * p['w']); E[p['id']] = genre(p)
    s.poser(L, {'monde': .16, 'occident': .27, 'orient': .24}[nom]); s.peindre({'monde': 1.6, 'occident': 1, 'orient': 1.1}[nom]); s.maillage(); z = {'monde': (.05, .085), 'occident': (.075, .125), 'orient': (.07, .115)}[nom]; ar = s.ar
    ix = lambda lo, la: None; feu = (('R', '#6f8a46', '#56703a', 3), ('R', '#839a50', '#667d3f', 2), ('P', '#4c6b3c', '#3b5531', 1.6))
    nb = 40000 if Q else {'monde': 260000, 'occident': 170000, 'orient': 150000}[nom]
    # la forêt dépend de l'aridité et de la montagne : on la lit sur la grille
    s.champ = np.maximum(s.champ, np.where(ar > .62, 1, 0)); s.champ = np.maximum(s.champ, s.nil)
    s.planter(nb, .585, feu, z, lambda lo, la, m: .03 - .16 * lis((s_ar(s, lo, la) - .1) / .5) + .10 * lis((m - 250) / 600) - .6 * lis((m - 1750) / 300) + .05 * lis((la - 47) / 4), 8)
    semer(s, E, {'monde': 1 / 3.5, 'occident': 1 / 3.4, 'orient': 1 / 3.3}[nom]); print(nom, 'villes', len(L), round(time.time() - t), 's', flush=True)
    ciel('#efe6d0', '#cdd8e2', '#94b4da', .62); soleil_(-58, 36, 4.7, '#ffe6bd', 1); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(s.LX, s.LY); c.clip_end = 400; o = bpy.data.objects.new('c', c); sc = bpy.context.scene; sc.collection.objects.link(o); sc.camera = o; o.location = (0, -60 * CF, 60 * SF); o.rotation_euler = (math.pi / 2 - PHI, 0, 0)
    l = 1200 if Q else px; regler(l, round(l * s.LY / s.LX), 12 if Q else 28); f = f'/tmp/spr/relief_{nom}'; sc.render.filepath = f + '.png'; bpy.ops.render.render(write_still=True); im = cv2.imread(f + '.png').astype(np.float32) / 255; g = cv2.GaussianBlur(im, (0, 0), 1.2); im = np.clip(im + (im - g) * .3, 0, 1); hs = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hs[..., 1] = np.clip(hs[..., 1] * 1.14, 0, 1); im = cv2.cvtColor(hs, cv2.COLOR_HSV2BGR).clip(0, 1); im = (im * 255).astype(np.uint8); cv2.imwrite(f + '_f.png', im)
    if nom != 'monde':  # bords fondus : la vue de détail se pose sur la grande sans couture
        h, w = im.shape[:2]; q = int(w * .05); r = lambda m: np.clip(np.minimum(np.arange(m), np.arange(m)[::-1]) / q, 0, 1); al = np.outer(r(h), r(w)); al = al * al * (3 - 2 * al); im = np.dstack([im, (al * 255).astype(np.uint8)])
    if not Q: cv2.imwrite(f'{OUT}/relief_{nom}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 76])
    print('RELIEF', nom, round(time.time() - t), 's', s.cadre(), flush=True)
def s_ar(s, lo, la): x, y = s.f(lo, la); i = np.clip(np.round(((x - s.cx) / s.u - s.X[0]) / s.dx).astype(int), 0, len(s.X) - 1); j = np.clip(np.round((-(y - s.cy) / s.u / SF - s.Y[0]) / s.dx).astype(int), 0, len(s.Y) - 1); return s.ar[i, j]
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a != 'q']: carte(n)
