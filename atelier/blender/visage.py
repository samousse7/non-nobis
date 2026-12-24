"""Bustes de Non nobis. Tête de base et formes : MakeHuman (CC0), cheveux et barbes tissés mèche par mèche ici."""
import bpy, os, sys, math, glob, numpy as np
from scipy.spatial import cKDTree
from mathutils import Matrix, Vector
MH = os.environ.get('MH', '/home/claude/mh/mhsrc/makehuman/data/'); CACHE = '/tmp/mh_tete.npz'
from modele import hexa, nrm, MATS
_T = {}
def cible(n):
    if n in _T: return _T[n]
    i, d = [], []
    for l in open(MH + 'targets/' + n + '.target'):
        if l[0] != '#' and l.strip(): a = l.split(); i.append(int(a[0])); d.append([float(x) for x in a[1:4]])
    _T[n] = (np.array(i, int), np.array(d, float).reshape(-1, 3)); return _T[n]
def lire():
    V, F, g = [], [], None
    for l in open(MH + '3dobjs/base.obj'):
        if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2] == 'g ': g = l.split()[1]
        elif l[:2] == 'f ' and g == 'body': F.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
    return np.array(V), F
V0, F0 = lire(); FT = [f for f in F0 if min(V0[i][1] for i in f) > 5.05]
IDX = np.unique(np.concatenate([np.array(f) for f in FT])); REM = -np.ones(len(V0), int); REM[IDX] = np.arange(len(IDX)); FQ = [tuple(REM[i] for i in f) for f in FT]; B0 = V0[IDX]
def poids(*noms):
    w = np.zeros(len(V0)); 
    for n in noms: i, d = cible(n); m = np.linalg.norm(d, axis=1); w[i] = np.maximum(w[i], m / (m.max() + 1e-9))
    return w[IDX]
def yeux_hp():
    V, F, UV, FU, ref = [], [], [], [], []; 
    for l in open(MH + 'eyes/high-poly/high-poly.obj'):
        if l[:2] == 'v ': V.append(l)
        elif l[:3] == 'vt ': UV.append([float(x) for x in l.split()[1:3]])
        elif l[:2] == 'f ': q = [p.split('/') for p in l.split()[1:]]; F.append([int(p[0]) - 1 for p in q]); FU.append([int(p[1]) - 1 for p in q])
    ok = False; sc = {}
    for l in open(MH + 'eyes/high-poly/high-poly.mhclo'):
        a = l.split()
        if a and a[0] in ('x_scale', 'y_scale', 'z_scale'): sc[a[0][0]] = (int(a[1]), int(a[2]), float(a[3]))
        if a and a[0] == 'verts': ok = True; continue
        if ok and len(a) == 9: ref.append([float(x) for x in a])
        elif ok and len(a) == 1 and a[0].isdigit(): ref.append([int(a[0])] * 3 + [1, 0, 0, 0, 0, 0])
    return F, UV, FU, np.array(ref), sc
YF, YUV, YFU, YREF, YSC = yeux_hp()
def mh(formes):
    V = V0.copy()
    for n, w in formes.items():
        i, d = cible(n); V[i] += d * w
    return V
def placer_yeux(V):
    s = [abs(V[YSC[k][0]] - V[YSC[k][1]])[j] / YSC[k][2] for j, k in enumerate('xyz')]; a = YREF[:, :3].astype(int); w = YREF[:, 3:6]
    return V[a[:, 0]] * w[:, :1] + V[a[:, 1]] * w[:, 1:2] + V[a[:, 2]] * w[:, 2:3] + YREF[:, 6:9] * np.array(s)
A = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)  # vers le repère de Blender : z en haut, visage vers -y
LES = {k: v for k, v in dict(levres=poids('mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-incr'), nez=poids('nose/nose-volume-incr', 'nose/nose-point-width-incr'), joues=poids('cheek/l-cheek-volume-incr', 'cheek/r-cheek-volume-incr'), oreilles=poids('ears/l-ear-scale-incr', 'ears/r-ear-scale-incr'), sourcils=poids('eyebrows/eyebrows-trans-up'), paupieres=poids('eyes/l-eye-height2-incr', 'eyes/r-eye-height2-incr'), poches=poids('eyes/l-eye-bag-incr', 'eyes/r-eye-bag-incr'), rire=poids('mouth/mouth-laugh-lines-in')).items()}

interp = np.interp; pas = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); doux = lambda x, a, b: (lambda q: q * q * (3 - 2 * q))(pas(x, a, b))
X, Y, Z = B0[:, 0], B0[:, 1], B0[:, 2]; CR = np.array([0, 7.5, .25]); DIR = nrm((B0 - CR).T).T if False else (B0 - CR) / np.linalg.norm(B0 - CR, axis=1)[:, None]
def m_cheveux(style, recul=0):
    yh = interp(Z, [-.6, .15, .5, .72, .95, 1.2, 1.42], [6.72, 6.78, 7.25, 7.34, 7.72, 7.98, 8.04]) + recul * interp(Z, [.5, .9, 1.3], [0, .55, .42]) * (1 + .35 * np.sin(pas(abs(X), .25, .6) * math.pi)); w = doux(Y, yh - .05, yh + .07) * (1 - pas(LES['oreilles'], .02, .12)) * (Y > 6.6)
    if style in ('tonsure', 'chauve'): c = DIR @ nrm(np.array([0, .97, -.12])); s = .72 if style == 'tonsure' else .5; w = w * (1 - doux(c, s - .02, s + .05))
    return w
def m_barbe():
    joue = interp(Z, [.35, .72, .85, 1.0, 1.2, 1.4, 1.7], [7.0, 7.18, 6.92, 6.72, 6.62, 6.58, 6.46]); w = doux(-Y, -joue - .02, -joue + .1) * doux(Y, 5.98, 6.16) * doux(Z, .3, .62) * (1 - pas(LES['levres'], .06, .25)) * (1 - pas(LES['oreilles'], .02, .1)); return w * (Y < 7.25)
def m_moustache(): return doux(Y, 6.65, 6.69) * doux(-Y, -6.84, -6.78) * doux(-abs(X), -.31, -.22) * (Z > 1.3) * (1 - pas(LES['levres'], .15, .5)) * (1 - pas(LES['nez'], .3, .6))
def m_sourcils():
    ax = abs(X); yc = interp(ax, [.1, .22, .36, .52], [7.45, 7.505, 7.53, 7.455]); return doux(-abs(Y - yc), -.036, -.008) * doux(ax, .07, .13) * doux(-ax, -.56, -.46) * (Z > 1.05)
TRI = np.array([t for f in FQ for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3])) if len(set(t)) == 3])
def normales(P):
    n = np.cross(P[TRI[:, 1]] - P[TRI[:, 0]], P[TRI[:, 2]] - P[TRI[:, 0]]); N = np.zeros_like(P); [np.add.at(N, TRI[:, k], n) for k in range(3)]; return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)
def semer(P, N, w, n, g):
    a = np.linalg.norm(np.cross(P[TRI[:, 1]] - P[TRI[:, 0]], P[TRI[:, 2]] - P[TRI[:, 0]]), axis=1) * w[TRI].mean(1); t = TRI[g.choice(len(TRI), n, p=a / a.sum())]; r = g.random((n, 2)); s = r.sum(1) > 1; r[s] = 1 - r[s]; b = np.stack([1 - r.sum(1), r[:, 0], r[:, 1]], 1)
    f = lambda Q: np.einsum('ij,ijk->ik', b, Q[t]); no = f(N); return f(P), no / np.linalg.norm(no, axis=1)[:, None], np.einsum('ij,ij->i', b, w[t]), f(B0)
def meches(R, N, dirf, L, arbre, NV, g, k=10, touffes=.6, nt=0, boucle=0, poids_=.35, ecart=.02, coucher=0):
    """fait pousser chaque poil depuis sa racine R ; dirf(P, u) donne la direction voulue"""
    n = len(R); C = np.zeros((n, k, 3)); C[:, 0] = R; d = N.copy(); pas_ = (L / (k - 1))[:, None]; V, NN = NV; br = g.normal(0, 1, (n, 3))
    for j in range(1, k):
        u = j / (k - 1); v = dirf(C[:, j - 1], u, N); d = d * (1 - poids_) + v * poids_ + br * .05; d /= np.linalg.norm(d, axis=1)[:, None]; q = C[:, j - 1] + d * pas_; _, ii = arbre.query(q); 
        if coucher: e0 = np.einsum('ij,ij->i', q - V[ii], NN[ii]); x = np.einsum('ij,ij->i', d, NN[ii]); d = d - NN[ii] * (np.maximum(x, 0) * coucher * np.clip(e0 / .06, 0, 1))[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]; q = C[:, j - 1] + d * pas_; _, ii = arbre.query(q)
        e = np.einsum('ij,ij->i', q - V[ii], NN[ii]); m = ecart * (.3 + u) - e; q += np.where((m > 0) & (e > -.4), m, 0)[:, None] * NN[ii]; C[:, j] = q
    if nt:  # touffes : chaque poil rejoint un guide vers la pointe
        gi = g.choice(n, min(nt, n), replace=False); _, w = cKDTree(R[gi]).query(R); G = C[gi][w]; u = np.linspace(0, 1, k)[None, :, None]; dec = (R - R[gi][w])[:, None]; C = C * (1 - touffes * u ** .8) + (G + dec * (1 - u * .75)) * touffes * u ** .8
        if boucle: ph = g.random(len(gi))[w][:, None] * 6.28 + np.linspace(0, 1, k)[None] * boucle; am = .035 * np.linspace(0, 1, k)[None]; C[..., 0] += am * np.cos(ph); C[..., 1] += am * np.sin(ph)
    return C
def courbes(C, r0, r1, m):
    n, k = C.shape[:2]; cu = bpy.data.hair_curves.new('poils'); cu.add_curves([k] * n); cu.attributes['position'].data.foreach_set('vector', C.reshape(-1).astype(np.float32)); ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); u = np.linspace(0, 1, k); ra.data.foreach_set('value', np.tile(r0 * (1 - u) ** .7 + r1, n).astype(np.float32)); cu.materials.append(m); o = bpy.data.objects.new('poils', cu); bpy.context.scene.collection.objects.link(o); return o
def m_poil(mel, roux=.4, alea=.25):
    k = ('poil', round(mel, 2), round(roux, 2)); 
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('poil'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); h = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
    for a, v in (('Melanin', mel), ('Melanin Redness', roux), ('Roughness', .38), ('Radial Roughness', .45), ('Random Color', alea), ('Random Roughness', .2)):
        if a in h.inputs: h.inputs[a].default_value = v
    nt.links.new(h.outputs[0], o.inputs[0]); MATS[k] = m; return m
def m_peau(brut=0):
    m = bpy.data.materials.new('peau'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'teinte'; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .52; b.inputs['Subsurface Weight'].default_value = .22; b.inputs['Subsurface Radius'].default_value = (.12, .05, .025); b.inputs['Subsurface Scale'].default_value = .6
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 26; n.inputs['Detail'].default_value = 6; p = nt.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .12 + brut * .3; p.inputs['Distance'].default_value = .02; nt.links.new(n.outputs['Fac'], p.inputs['Height']); nt.links.new(p.outputs[0], b.inputs['Normal']); return m
def m_oeil(coul):
    k = ('oeil', coul)
    if k in MATS: return MATS[k]
    import cv2; im = cv2.imread(MH + 'eyes/materials/brown_eye.png', -1); al = im[..., 3:]; im = im[..., :3].copy(); 
    if coul != 'brun':
        hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); s = hsv[..., 1] > 70; h, sa, va = {'bleu': (104, .62, 1.5), 'vert': (48, .5, 1.35), 'gris': (100, .25, 1.45), 'noisette': (16, .8, 1.35)}[coul]; hsv[..., 0][s] = h; hsv[..., 1][s] *= sa; hsv[..., 2][s] = np.clip(hsv[..., 2][s] * va, 0, 255); im = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    f = f'/tmp/oeil_{coul}_{os.getpid()}.png'; cv2.imwrite(f, np.dstack([im, al])); m = bpy.data.materials.new('oeil'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f, check_existing=False); nt.links.new(t.outputs[0], b.inputs['Base Color']); nt.links.new(t.outputs[1], b.inputs['Alpha']); b.inputs['Roughness'].default_value = .12; b.inputs['Specular IOR Level'].default_value = .7; MATS[k] = m; return m
TEINTS = dict(clair='#e6ac86', rose='#df9a79', hale='#cf9166', mat='#bd7f53', brun='#9c6540', fonce='#7d4e31')
POILS = dict(noir=(.93, .2), brun=(.78, .45), chatain=(.6, .55), clair=(.42, .6), blond=(.26, .55), roux=(.42, 1.0), gris=(.2, .12), blanc=(.05, .1))
OB = []
def lier(o, M): o.matrix_world = M; OB.append(o); return o
def tete(p, M=Matrix.Identity(4), poils=True):
    """p : formes, age 0 à 1, teint, poil, gris 0 à 1, barbe, cheveux, recul, yeux, graine"""
    g = np.random.default_rng(p.get('graine', 1)); a = p.get('age', .2); eth = p.get('sang', {'caucasian': 1}); f = {}
    for e, w in eth.items(): f[f'macrodetails/{e}-male-young'] = w * (1 - a * 1.1); f[f'macrodetails/{e}-male-old'] = w * a * 1.1
    gr = p.get('gras', 0); s = lambda n: 'averageweight' if n == 0 else 'maxweight' if n > 0 else 'minweight'
    for ag, w in (('young', 1 - a), ('old', a)): f[f'macrodetails/universal-male-{ag}-averagemuscle-averageweight'] = w * (1 - abs(gr)); f[f'macrodetails/universal-male-{ag}-averagemuscle-{s(gr)}'] = f.get(f'macrodetails/universal-male-{ag}-averagemuscle-{s(gr)}', 0) + w * abs(gr) if gr else w
    BASE = {'eyebrows/eyebrows-trans-forward': .35, 'chin/chin-width-incr': .3, 'chin/chin-bones-incr': .35, 'cheek/cheek-bones-incr': .35, 'cheek/cheek-inner-decr': .3, 'nose/nose-scale-depth-incr': .3, 'nose/nose-hump-incr': .25, 'mouth/mouth-upperlip-volume-decr': .35, 'mouth/mouth-lowerlip-volume-decr': .2, 'neck/neck-scale-horiz-incr': .25, 'eyes/eye-scale-incr': .3, 'eyes/eye-height2-incr': .35, 'mouth/mouth-laugh-lines-in': .15 + .7 * a, 'eyes/eye-bag-incr': .1 + .8 * a, 'cheek/cheek-volume-decr': .1 + .35 * a}
    for k, w in list(BASE.items()) + list(p.get('formes', {}).items()):
        ks = [k.replace('/', '/l-', 1), k.replace('/', '/r-', 1)] if k.split('/')[0] in ('eyes', 'cheek', 'ears') else [k]
        for q in ks: f[q] = f.get(q, 0) + w
    if p.get('femme'): f = {k.replace('-male-', '-female-'): w * (1 if k[:5] == 'macro' else .35 if k in BASE or k.replace('/l-', '/').replace('/r-', '/') in BASE else .8) for k, w in f.items()}
    W = mh({k: w for k, w in f.items() if abs(w) > 1e-3}); P = W[IDX]; O = np.array([0, P[abs(Y - 7.28) < .1][:, 1].mean() if False else W[YREF[:, 0].astype(int), 1].mean(), W[YREF[:, 0].astype(int), 2].mean() - 1.0]); P = A(P - O); N = normales(P)
    leg = p.get('leger'); FF = [q for q in FQ if Y[list(q)].min() > 6.0] if leg else FQ; me = bpy.data.meshes.new('tete'); me.from_pydata([tuple(q) for q in P], [], FF); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); base = np.array(hexa(TEINTS.get(p.get('teint', 'clair'), p.get('teint')))[:3]); col = np.tile(base, (len(P), 1)); rouge = base * np.array([1.0, .62, .58]); som = base * np.array([.72, .62, .6])
    mix = lambda w, c: col + (c - col) * np.clip(w, 0, 1)[:, None]
    col = mix(pas(LES['joues'], .1, .8) * .28, rouge); col = mix(pas(LES['nez'], .15, .8) * .38, rouge); col = mix(pas(LES['oreilles'], .1, .6) * .35, rouge); col = mix(pas(LES['levres'], .12, .5) * .75, base * np.array([.86, .47, .45])); col = mix(pas(LES['poches'], .1, .7) * (.35 + .3 * a), som); col = mix(pas(LES['paupieres'], .3, .9) * .22, som)
    b_ = p.get('barbe', 'courte'); mb, mm = m_barbe(), m_moustache(); mel, rx = POILS[p.get('poil', 'brun')]; gris = p.get('gris', 0); pc = np.array([.34, .3, .3]) * (1 - gris) + np.array([.75, .72, .72]) * gris if True else 0
    omb = (mb + mm).clip(0, 1) * (.42 if b_ != 'rasee' else .3) * (1 - .6 * gris) * (1 - .4 * (mel < .5)); col = mix(omb, base * np.array([.5, .47, .5])); col = mix(m_cheveux(p.get('cheveux', 'court'), p.get('recul', 0)) * .6 * (1 - .7 * gris), base * np.array([.42, .38, .38])); col *= (1 + g.normal(0, .02, (len(P), 1)))
    at = me.attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[col, np.ones(len(P))].reshape(-1).astype(np.float32)); b0 = me.attributes.new('b0', 'FLOAT_VECTOR', 'POINT'); b0.data.foreach_set('vector', B0.reshape(-1).astype(np.float32)); me.materials.append(m_peau(a)); o = bpy.data.objects.new('tete', me); bpy.context.scene.collection.objects.link(o); s_ = o.modifiers.new('u', 'SUBSURF'); s_.levels = s_.render_levels = 1 if leg else 2
    dg = bpy.context.evaluated_depsgraph_get(); fin = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); vieux = o.data; o.data = fin; bpy.data.meshes.remove(vieux); lier(o, M); n_ = len(fin.vertices); lire_ = lambda q, a: (lambda z: (q.foreach_get(a, z), z.reshape(-1, 3))[1])(np.empty(n_ * 3, np.float32))
    VV, NN, HB = lire_(fin.vertices, 'co'), lire_(fin.vertices, 'normal'), lire_(fin.attributes['b0'].data, 'vector'); VV = VV + NN * rides(HB, max(0, a - .08), g)[:, None]; fin.vertices.foreach_set('co', VV.reshape(-1)); rog = HB[:, 1] < (0 if leg else 5.8); bas = np.where(rog)[0]; VV[bas] = VV[bas] * np.array([.55, .55, 1]) + np.array([0, .06, 0]); fin.vertices.foreach_set('co', VV.reshape(-1).astype(np.float32))
    E = A(placer_yeux(W) - O); me = bpy.data.meshes.new('yeux'); me.from_pydata([tuple(q) for q in E], [], YF); uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', np.array([YUV[i] for q in YFU for i in q], np.float32).reshape(-1)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(m_oeil(p.get('yeux', 'brun'))); oe = bpy.data.objects.new('yeux', me); bpy.context.scene.collection.objects.link(oe); lier(oe, M)
    cf = p.get('coiffe'); Pc = None
    if cf and cf.startswith('voile'): lier(voile(P, N, etoffe(cf[6:] or '#efe9dc', None, 50)), M)
    if cf in ('cale', 'camail'): lier(cale(P, N, etoffe('#ece6d8', '#d6cebc', 60)) if cf == 'cale' else maille(P, N, etoffe('#a4acbc', '#3a404e', 40, .9, .4, .8)), M)
    if not poils: return o
    arb = cKDTree(VV); NV = (VV, NN); arb2, NV2 = arb, NV
    if VET.get('pts') is not None: NV2 = (np.r_[VV, VET['pts']], np.r_[NN, VET['nor']]); arb2 = cKDTree(NV2[0])
    def pousser(w, n, L, dirf, nt=0, touffes=.6, boucle=0, k=9, r=.011, po=.35, ec=.02, gr=None, cou=0, hab=0):
        if w.max() < .05: return
        if leg: n, r, nt = int(n * .3), r * 1.9, int(nt * .55)
        R, no, d, b = semer(P, N, w, n, g); L_ = (L(b) if callable(L) else np.full(n, L)) * (.35 + .65 * d) * g.uniform(.72, 1.12, n); C = meches(R, no, dirf, L_, arb2 if hab else arb, NV2 if hab else NV, g, k, touffes, nt, boucle, po, ec, cou); t = g.random(n) < (gris if gr is None else gr)
        for sel, (me_, ro) in ((~t, (mel, rx)), (t, POILS['blanc'] if gris > .5 else POILS['gris'])):
            if sel.sum() > 3: lier(courbes(C[sel], r, .002, m_poil(me_, ro)), M)
    c = p.get('cheveux', 'court'); w = m_cheveux(c, p.get('recul', 0)); couronne = np.array([0, .25, 1.25])
    def dh(Q, u, no):
        r = Q - couronne * 1.0; r[:, 2] = 0; r /= (np.linalg.norm(r, axis=1)[:, None] + .15); av = pas(-Q[:, 1], .2, .9)[:, None]
        if c == 'long': sx = np.sign(Q[:, :1] + 1e-3); co_ = pas(abs(Q[:, 0]), .45, .85)[:, None]; return nrm_(np.c_[sx * (1.3 * (1 - co_) + .05), .75 * (1 - co_) + .25 * u, -.25 - 1.5 * co_ - .5 * u] + no * .12)
        return nrm_(r * (1 - .6 * u) + np.array([0, 0, -.6 - 1.1 * u]) + av * np.array([.55, -.1, .35]) * (1 - u) + no * .16 * (1 - u))
    nrm_ = lambda v: v / (np.linalg.norm(v, axis=1)[:, None] + 1e-9)
    if cf in ('turban', 'casque', 'bonnet'): w = w * (Y < 7.72)
    if cf == 'cale': w = w * (Y < interp(Z, [.45, .75, .95, 1.2, 1.42], [6.95, 7.12, 7.6, 8.0, 8.1]))
    if c != 'aucun' and cf != 'camail':
        Lh = {'ras': .16, 'court': .42, 'tonsure': .36, 'chauve': .32, 'long': 1.25, 'boucle': .55}[c]; pousser(w, 11000 if c != 'long' else 13000, Lh, dh, nt=520 if c != 'long' else 300, touffes=.62 if c != 'ras' else .25, boucle=9 if c == 'boucle' else 2, k=9 if c != 'long' else 14, r=.0125, po=.45, ec=.035, cou=.95)
    if not p.get('seulpoil'): pousser(m_sourcils(), 130 if p.get('femme') else 620, lambda b: np.full(len(b), (.055 if p.get('femme') else .095) + .05 * a), lambda Q, u, no: nrm_(np.stack([np.sign(Q[:, 0]) * 1.3, 0 * Q[:, 0], .3 - .5 * u - .5 * pas(abs(Q[:, 0]), .25, .45)], 1)), k=5, r=.0062, po=.85, ec=.006, gr=gris * .7, cou=1)
    if b_ != 'rasee':
        L, nt, to, bo = {'naissante': (.09, 0, 0, 0), 'courte': (.24, 420, .4, 3), 'pleine': (.55, 320, .62, 5), 'longue': (1.05, 230, .72, 6), 'fourchue': (1.15, 200, .75, 5), 'pointue': (.85, 220, .7, 3), 'collier': (.5, 320, .6, 5)}[b_]
        w = mb * (doux(-Y, -6.62, -6.45) + .0 if b_ == 'collier' else 1); av = lambda b: .55 + .9 * doux(b[:, 2], .9, 1.5) * doux(-b[:, 1], -6.7, -6.3) if b_ not in ('courte', 'naissante') else np.ones(len(b))
        def db(Q, u, no):
            v = np.array([0, -.35 * (1 - u), -1.0]) + no * (.55 * (1 - u)); 
            if b_ == 'fourchue': v = v + np.stack([np.sign(Q[:, 0] + 1e-3) * .55 * u, 0 * u * Q[:, 0], 0 * Q[:, 0]], 1)
            if b_ in ('pointue', 'longue'): v = v + np.stack([-Q[:, 0] * (1.5 if b_ == 'pointue' else .55) * u, 0 * Q[:, 0], 0 * Q[:, 0]], 1)
            return nrm_(v)
        pousser(w, 12000 if L > .3 else 9000, lambda b: L * av(b), db, nt=nt, touffes=to, boucle=bo, k=6 if L < .2 else 12, r=.0115, po=.4, ec=.03, hab=1)
        if b_ != 'collier': pousser(mm, 2600, lambda b: np.full(len(b), min(.33, .1 + L * .4)), lambda Q, u, no: nrm_(np.stack([np.sign(Q[:, 0] + 1e-3) * (.35 + 1.1 * pas(abs(Q[:, 0]), 0, .2)), -.5 * (1 - u) + 0 * Q[:, 0], -.75 - .5 * u + 0 * Q[:, 0]], 1)), nt=120, touffes=.5, k=8, r=.011, po=.6, ec=.03)
    return o
def rides(B, a, g):
    x, y, z = B[:, 0], B[:, 1], B[:, 2]; ax = abs(x); d = np.zeros(len(B)); s = lambda q, l: np.exp(-(q / l) ** 2); av = z > 1.0
    for k, yc in enumerate((7.69, 7.77, 7.855, 7.93)): d -= .02 * s(y - (yc - .07 * (x / .45) ** 2 + .012 * np.sin(x * 9 + k * 2)), .014) * doux(-ax, -.46, -.3) * av * min(1, a * (1.7 - .25 * k))
    d -= .02 * s(ax - .055 - .03 * (y - 7.4), .013) * doux(y, 7.38, 7.45) * doux(-y, -7.64, -7.54) * av * min(1, a * 1.6)
    u, v = ax - .47, y - 7.27; ra = np.hypot(u, v); th = np.arctan2(v, u)
    for q in (-.62, -.2, .22, .62): d -= .013 * s((th - q) * ra, .011) * doux(ra, .035, .07) * doux(-ra, -.24, -.14) * (u > 0) * a
    d -= .014 * s(np.hypot((ax - .31) / 1.35, y - 7.27) - .155, .016) * (y < 7.22) * av * a
    n = np.clip((6.95 - y) / .42, 0, 1); d -= .032 * s(ax - (.17 + .16 * n ** .8), .024) * doux(y, 6.5, 6.6) * doux(-y, -6.99, -6.9) * (z > 1.1) * (.25 + a); return d.astype(np.float32)
VET = {}
def base_habit():
    """une carrure moyenne : tous les habits sont coupés dessus"""
    f = {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': 1}; W = mh(f); P = W[IDX]; O = np.array([0, W[YREF[:, 0].astype(int), 1].mean(), W[YREF[:, 0].astype(int), 2].mean() - 1.0]); P = A(P - O); return P, normales(P)
def coquille(P, N, garde, dec, m, ep=.03, nom='tissu', sub=2):
    """décolle de la peau un morceau de surface et en fait une étoffe"""
    F = [q for q in FQ if garde[list(q)].all()]; ids = np.unique(np.concatenate([np.array(q) for q in F])); rm = -np.ones(len(P), int); rm[ids] = np.arange(len(ids)); Q = (P + N * (dec if np.isscalar(dec) else dec[:, None]))[ids]
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(q) for q in Q], [], [tuple(rm[i] for i in q) for q in F]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(m); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('l', 'SMOOTH'); s.iterations = 3; s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = ep; s.offset = 1; s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = sub; return o
def nappe(f, nu, nv, m, ep=.03, nom='nappe', sub=1):
    """surface donnée par f(u, v) → point"""
    v = [tuple(f(i / (nu - 1), j / (nv - 1))) for i in range(nu) for j in range(nv)]; q = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)]; me = bpy.data.meshes.new(nom); me.from_pydata(v, [], q); me.polygons.foreach_set('use_smooth', [True] * len(q)); me.materials.append(m); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = ep; s.offset = 0; s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = sub; return o
def etoffe(c, c2=None, ech=60, bump=.35, rug=.95, met=0):
    k = ('etoffe', c, c2, ech, met)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('etoffe'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = met; b.inputs['Sheen Weight'].default_value = .25 if not met else 0
    w = nt.nodes.new('ShaderNodeTexVoronoi' if met else 'ShaderNodeTexNoise'); w.inputs['Scale'].default_value = ech; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = hexa(c); mx.inputs[7].default_value = hexa(c2 or c); nt.links.new(w.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; nt.links.new(w.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); MATS[k] = m; return m
COL = lambda u, v, r=0: None
def habit(genre='croix', tunique='#8b6b4e', etoffes=None, or_=0):
    """tunique, manteau agrafé et capuchon rabattu : même coupe pour tous, seule l'étoffe change"""
    P, N = base_habit(); L = []; rng = np.random.default_rng(5); th = np.arctan2(P[:, 0], -P[:, 1])  # 0 devant
    E = {'seculier': (etoffe(tunique, None, 45), etoffe('#5f6880', '#4d566e', 40), etoffe('#d8cfbb', '#c4b9a0', 50)), 'regle': (etoffe('#e9e8e2', '#d6d5d0', 45), etoffe('#f3f2ee', '#dedfe2', 40), etoffe('#8d95a6', '#2b303c', 34, .9, .42, .75)), 'chapelain': (etoffe('#3a3532', '#2d2927', 45), etoffe('#40403c', '#31312f', 40), etoffe('#4a4744', '#3a3735', 50)), 'prison': (etoffe('#8d7f6c', '#6d604f', 18, .6), etoffe('#746a5c', '#584f43', 14, .7), etoffe('#8d7f6c', '#6d604f', 18, .6))}; E['croix'] = E['regle']; tu, ma, co = etoffes or E[genre]
    L.append(coquille(P, N, (B0[:, 1] < 6.02), .06, tu, nom='tunique')); vis = lambda a, h: .035 * math.sin(a * 11 + h * 1.6) * h + .02 * math.sin(a * 23 + 1.3)
    def mant(u, v):  # u autour des épaules, v du col vers le bas
        a = math.radians(26 + 308 * u); s = v ** .8; rx, ry = .56 + 1.28 * s ** .75, .5 + .62 * s ** .8; z = -1.34 - .1 * s - 1.55 * max(0, s - .28) ** 1.35; bord = math.exp(-((u if u < .5 else 1 - u) / .035) ** 2); q = 1 + vis(a, .3 + s) * (.5 + s); return (rx * q * math.sin(a), -ry * q * math.cos(a) * (1.02 if abs(a - math.pi) > 1.57 else 1.0) + .13, z + .03 * bord)
    L.append(nappe(mant, 90, 22, ma, .045, 'manteau'))
    def cap(u, v):  # le capuchon rabattu : un bourrelet de plis
        a = 2 * math.pi * u; f = math.pi * (1.15 * v - .1); r = .165 * (1 + .12 * math.sin(a * 5 + 1)); R = .535 + .02 * math.cos(a); av = math.cos(a); return ((R + r * math.sin(f) * (1.35 if av < 0 else 1.0)) * math.sin(a) * 1.02, -(R * .93 + r * math.sin(f) * (1.6 if av < -.2 else 1)) * math.cos(a) + .13, -1.3 + .2 * -av * 1.0 * (1 if av < 0 else .85) + r * 1.25 * math.cos(f) + .018 * math.sin(a * 9 + v * 6))
    L.append(nappe(cap, 72, 14, co, .03, 'capuchon'))
    from modele import boule, tube, C, boite
    for g in (1, -1): L.append(boule((g * .4, -.72, -1.58), (.075, .035, .075), C['or_'](), seg=16))
    L.append(tube([(.4, -.74, -1.58), (.2, -.8, -1.64), (0, -.82, -1.66), (-.2, -.8, -1.64), (-.4, -.74, -1.58)], .022, etoffe('#b03036') if genre in ('croix', 'regle') and not etoffes else etoffe('#7a5a3a'), 8))
    VET['obj'] = L; dg = bpy.context.evaluated_depsgraph_get(); pts, nor = [], []
    for o in L[:3]:
        m = o.evaluated_get(dg).to_mesh(); q = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', q); n = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('normal', n); q, n = q.reshape(-1, 3), n.reshape(-1, 3); s = np.einsum('ij,ij->i', n, q * np.array([1, 1, 0]) + 1e-6) > 0; pts.append(q[s]); nor.append(n[s])
    VET['pts'], VET['nor'] = np.concatenate(pts), np.concatenate(nor)
    if genre in ('croix', 'chapelain') and not etoffes:  # la croix rouge, cousue sur l'épaule gauche
        from mathutils.bvhtree import BVHTree
        mo = L[1].evaluated_get(dg).to_mesh(); bv = BVHTree.FromPolygons([v.co[:] for v in mo.vertices], [p.vertices[:] for p in mo.polygons]); rg = etoffe('#c3122b', '#a00d22', 50); R = .2; v, q = [], []
        for bras in range(4):
            for i in range(7):
                for j in range(5): l = R * i / 6; w = (.045 + .075 * (i / 6) ** 1.6) * (j / 2 - 1); x, z = [(l, w), (w, l), (-l, w), (w, -l)][bras]; loc, no, _, _ = bv.ray_cast(Vector((.8 + x, -3, -1.5 + z)), Vector((0, 1, 0))); v.append(tuple((loc + no * .028) if loc else (.8 + x, -.7, -1.5 + z)))
            b = bras * 35; q += [(b + i * 5 + j, b + i * 5 + j + 1, b + (i + 1) * 5 + j + 1, b + (i + 1) * 5 + j) for i in range(6) for j in range(4)]
        me = bpy.data.meshes.new('croix'); me.from_pydata(v, [], q); me.materials.append(rg); o = bpy.data.objects.new('croix', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02; s.offset = 0; L.append(o)
    return L
def nettoyer():
    for o in OB:
        d = o.data; bpy.data.objects.remove(o)
        (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.hair_curves).remove(d)
    OB.clear()
def studio(res=256, samples=56, ech=3.55, cz=-.2):
    sc = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = res; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .15; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.55, .65, .9, 1); b.inputs[1].default_value = .3
    cam = bpy.data.cameras.new('c'); cam.type = 'PERSP'; cam.lens = 85; cam.sensor_width = 36; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; d = ech * 85 / 36; co.location = (0, -d, cz); co.rotation_euler = (math.radians(90), 0, 0)
    def aire(pos, f, col, t): l = bpy.data.lights.new('a', 'AREA'); l.energy = f; l.color = col; l.size = t; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = pos; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(pos) - Vector((0, 0, 0))).to_track_quat('Z', 'Y')
    aire((-5.2, -4.2, 4.0), 480, (1, .88, .74), 1.5); aire((5, -3.6, .4), 60, (.58, .72, 1), 4); aire((3.8, 4.2, 3.0), 700, (.78, .86, 1), 1.4); return sc

# ---------- coiffes ----------
def turban(c1, c2, joyau=False, haut=1.0):
    from modele import tube, tour, lisser, boule, C
    L = []; m = etoffe(c1, None, 24, .5); g = np.random.default_rng(3); cy = -.25; L.append(tour(lisser([(.62, .8, .86), (.95, .74, .8), (1.22, .52, .56), (1.42, .2, .22), (1.46, .01, .01)]), etoffe(c2, None, 30), 40, dec=None)); L[-1].location = (0, cy, 0)
    for i in range(9):
        q = i / 8; z0 = .5 + .6 * q ** .9 * haut; R = 1.04 + .16 * math.sin(math.pi * (.2 + .84 * q)) - .1 * q; tilt = .16 * math.cos(i * 2.4) + (.1 if i % 2 else -.08); ph = i * 1.7
        for k in range(3): o = (k - 1) * .07; L.append(tube([((R + .05 * math.sin(3 * a + ph) * .4 + .04 * abs(k - 1) * -1) * .97 * math.cos(a), cy + (R + .02 * math.sin(2 * a + ph)) * 1.02 * math.sin(a), z0 + o + tilt * math.sin(a + ph) * .8 + .012 * math.sin(7 * a + k)) for a in np.linspace(0, 2 * math.pi, 49)], .075, m, 10, bouts=False))
    if joyau: L.append(boule((0, -1.5, .86), (.1, .07, .13), C['rouge'](), seg=14)); L.append(tube([(.13 * math.cos(a), -1.49, .86 + .17 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 21)], .022, C['or_'](), 8, bouts=False))
    return L
def casque_bu(c2, dore=True):
    from modele import tube, tour, lisser, boule, C
    m = C['or_']() if dore else C['fer'](); L = [tour(lisser([(.52, .97, 1.08), (.72, .97, 1.07), (1.0, .82, .9), (1.32, .42, .46), (1.55, .1, .1), (1.72, .015, .015)]), C['fer'](), 48), tour([(.5, 1.0, 1.11), (.66, 1.0, 1.1)], m, 48), tour(lisser([(.5, .99, 1.1), (.1, 1.02, 1.12), (-.5, 1.06, 1.14), (-1.05, 1.22, 1.24)]), etoffe('#9aa2b2', '#343a48', 34, .9, .42, .75), 60, -42, 222, epais=.03)]
    for i in range(8): a = i * math.pi / 4 + .39; L.append(tube([(.98 * math.cos(a), 1.08 * math.sin(a), .64), (.83 * math.cos(a), .91 * math.sin(a), 1.0), (.43 * math.cos(a), .47 * math.sin(a), 1.32)], .022, m, 8))
    L.append(tube([(1.02 * math.cos(a), 1.13 * math.sin(a), .5 + .02 * math.sin(5 * a)) for a in np.linspace(0, 2 * math.pi, 41)], .05, etoffe(c2), 10, bouts=False))
    for o in L: o.location = (0, -.25, 0)
    return L
def bonnet(c1, c2):  # la toque bordée de fourrure des émirs turcs
    from modele import tour, lisser
    L = [tour(lisser([(.6, .93, 1.02), (.95, .9, .98), (1.3, .6, .66), (1.62, .12, .13), (1.66, .01, .01)]), etoffe(c1, None, 26, .4), 40)]; g = np.random.default_rng(7); n = 9000; a, b = g.uniform(0, 2 * math.pi, n), g.uniform(0, 2 * math.pi, n); R, rr = 1.0, .15; no = np.stack([np.cos(b) * np.cos(a), np.cos(b) * np.sin(a), np.sin(b)], 1); P = np.stack([(R * .95 + rr * np.cos(b)) * np.cos(a), (R * 1.05 + rr * np.cos(b)) * np.sin(a), .62 + rr * 1.15 * np.sin(b)], 1); u = np.linspace(0, 1, 5)[None, :, None]; Cc = P[:, None] + (no * .16 + g.normal(0, .05, (n, 3)) + np.array([0, 0, -.05]))[:, None] * u
    from modele import tube; L.append(tube([(R * .95 * math.cos(q), R * 1.05 * math.sin(q), .62) for q in np.linspace(0, 2 * math.pi, 41)], rr, etoffe('#4a3020'), 10, bouts=False)); L.append(courbes(Cc, .016, .003, m_poil(.75, .5)))
    for o in L: o.location = (0, -.25, 0)
    return L
def cale(P, N, m, dec=.05):  # coiffe de lin nouée sous le menton
    yh = interp(Z, [-.6, .15, .45, .75, .95, 1.2, 1.42], [6.95, 7.0, 6.9, 7.1, 7.55, 7.95, 8.05]); return coquille(P, N, (Y > yh) & (Y > 6.7), dec, m, .03, 'cale')
def maille(P, N, m):  # le camail relevé : seul l'ovale du visage reste nu
    ov = (abs(X) / .66) ** 2 + ((Y - 7.18) / np.where(Y > 7.18, .82, .78)) ** 2; vis = (ov < 1) & (Z > .55); o = coquille(P, N, ~vis & (Y > 5.75), .07 - .05 * pas(LES['oreilles'], .05, .4), m, .05, 'camail'); o.modifiers['l'].iterations = 14; return o
if __name__ == '__main__':
    import time; sc = studio(); L = []; import modele; modele.M[:] = [Matrix.Identity(4)]
    habit(sys.argv[2] if len(sys.argv) > 2 else 'croix')
    T = [dict(age=.1, barbe='courte', poil='brun', cheveux='court', yeux='brun'), dict(age=.45, barbe='pleine', poil='chatain', gris=.25, cheveux='court', yeux='bleu', recul=.3, teint='rose'), dict(age=.9, barbe='longue', poil='gris', gris=.92, cheveux='chauve', yeux='gris', teint='rose'), dict(age=.35, barbe='pointue', poil='noir', cheveux='long', teint='mat', yeux='brun')]
    for i, q in enumerate(T[:int(sys.argv[1]) if len(sys.argv) > 1 else 9]):
        t = time.time(); tete(q, Matrix.Rotation(math.radians(-16 + 10 * i), 4, 'Z')); t1 = time.time(); sc.render.filepath = f'/tmp/spr/v{i}.png'; bpy.ops.render.render(write_still=True); nettoyer(); print(i, round(t1 - t, 1), round(time.time() - t1, 1), flush=True)

def voile(P, N, m, dec=.1):  # le voile et la guimpe : l'ovale du visage reste nu
    ov = (abs(X) / .68) ** 2 + ((Y - 7.2) / np.where(Y > 7.2, .86, .74)) ** 2; vis = (ov < 1) & (Z > .5); o = coquille(P, N, ~vis & (Y > 5.8), dec - .06 * pas(LES['oreilles'], .05, .4), m, .04, 'voile'); o.modifiers['l'].iterations = 22; return o
