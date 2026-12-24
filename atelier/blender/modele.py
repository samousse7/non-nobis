"""Figurines de Non nobis, modélisées et rendues dans Blender (bpy). 1 unité = 1 case. Le personnage regarde +X."""
import bpy, math, numpy as np
from mathutils import Matrix, Vector, Quaternion
V = lambda *a: np.array(a if len(a) > 1 else a[0], float)
nrm = lambda v: v / (np.linalg.norm(v) + 1e-9)
MATS, OBJS = {}, []
def hexa(h): return tuple(((int(h[i:i+2], 16)/255) ** 2.2) for i in (1, 3, 5)) + (1,)
def mat(nom, col, metal=0, rug=.85, grain=0, ech=40, col2=None):
    k = (nom, col, col2)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexa(col); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rug
    if grain:
        t = nt.nodes.new('ShaderNodeTexVoronoi' if metal else 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech
        r = nt.nodes.new('ShaderNodeMix'); r.data_type = 'RGBA'; r.inputs[6].default_value = hexa(col); r.inputs[7].default_value = hexa(col2 or col)
        nt.links.new(t.outputs['Distance' if metal else 'Fac'], r.inputs[0]); nt.links.new(r.outputs[2], b.inputs['Base Color'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = grain; bp.inputs['Distance'].default_value = .02
        nt.links.new(t.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    MATS[k] = m; return m
C = dict(maille=lambda: mat('maille', '#aeb6c6', .55, .42, .55, 70, '#4e566a'), fer=lambda: mat('fer', '#d3d9e6', .75, .28), acier=lambda: mat('acier', '#eef2fa', .6, .22), or_=lambda: mat('or', '#e8b63c', .7, .35), bronze=lambda: mat('bronze', '#c58b45', .6, .4, .4, 46, '#7d4f22'),
         peau=lambda c='#e6b48a': mat('peau', c, 0, .7), noir=lambda: mat('noir', '#15131d', 0, .6), cuir=lambda c='#6d4424': mat('cuir', c, 0, .7), bois=lambda: mat('bois', '#8e5d32', 0, .7), rouge=lambda: mat('rouge', '#c3122b', 0, .75))
tissu = lambda c, c2=None: mat('tissu', c, 0, .92, .18, 22, c2 or c)

M = [Matrix.Identity(4)]           # pile de transformations
class pose_m:
    def __init__(s, m): s.m = m
    def __enter__(s): M.append(M[-1] @ s.m)
    def __exit__(s, *a): M.pop()
part = [0]
def objet(v, f, m, lisse=True, mats=None, idx=None, sub=0, epais=0):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f])
    for x in (mats or [m]): me.materials.append(x)
    if idx is not None: me.polygons.foreach_set('material_index', idx)
    me.polygons.foreach_set('use_smooth', [lisse] * len(me.polygons)); me.update()
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.matrix_world = M[-1]
    if epais: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = epais; s.offset = 0
    if sub: s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = sub
    part[0] += 1; h = (part[0] * .61803) % 1; g = (part[0] * .4142) % 1; o.color = (.15 + .85 * h, .15 + .85 * g, .15 + .85 * ((h * 7 + g * 3) % 1), 1); OBJS.append(o); return o
def tube(P, R, m, seg=16, plat=1, haut=None, bouts=True, **k):
    P = [V(p) for p in P]; n = len(P); R = [R] * n if np.isscalar(R) else R; T = [nrm(P[min(i+1, n-1)] - P[max(i-1, 0)]) for i in range(n)]
    u = V(haut) if haut is not None else (V(0, 0, 1) if abs(T[0][2]) < .9 else V(1, 0, 0)); v, f = [], []
    rows = []
    def anneau(c, t, r, u):
        a = nrm(np.cross(t, u)); b = np.cross(a, t); rows.append([c + r * (math.cos(q) * a + plat * math.sin(q) * b) for q in np.linspace(0, 2*math.pi, seg, endpoint=False)])
    if bouts:
        for q in (80, 55, 28): anneau(P[0] - T[0]*R[0]*math.sin(math.radians(q)), T[0], R[0]*math.cos(math.radians(q)), u)
    for i in range(n): anneau(P[i], T[i], R[i], u)
    if bouts:
        for q in (28, 55, 80): anneau(P[-1] + T[-1]*R[-1]*math.sin(math.radians(q)), T[-1], R[-1]*math.cos(math.radians(q)), u)
    for r in rows: v += r
    for i in range(len(rows)-1):
        for j in range(seg): a = i*seg+j; b = i*seg+(j+1) % seg; f.append((a, b, b+seg, a+seg))
    f.append(tuple(range(seg))[::-1]); f.append(tuple(range(len(v)-seg, len(v)))); return objet(v, f, m, **k)
def boule(c, r, m, rot=None, seg=24, garde=None, **k):
    r = (r, r, r) if np.isscalar(r) else r; v, f = [], []; n = seg // 2
    for i in range(n+1):
        a = math.pi * i / n
        for j in range(seg): b = 2*math.pi*j/seg; v.append((math.sin(a)*math.cos(b), math.sin(a)*math.sin(b), math.cos(a)))
    for i in range(n):
        for j in range(seg): q = (i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j); f.append(q)
    if garde: f = [q for q in f if garde(*np.mean([v[i] for i in q], 0))]
    Q = Matrix.Rotation(0, 3, 'X') if rot is None else rot; v = [tuple(V(Q @ Vector((p[0]*r[0], p[1]*r[1], p[2]*r[2]))) + V(c)) for p in v]; return objet(v, f, m, **k)
def tour(prof, m, seg=48, t0=0, t1=360, pli=None, dec=None, **k):  # profil [(z, rx, ry)]
    v, f = [], []; full = t1 - t0 >= 360; n = seg if full else seg+1; th = [math.radians(t0 + (t1-t0)*j/seg) for j in range(n)]
    P = prof
    for i, p in enumerate(P):
        for a in th: w = 1 + (pli(a, p[0], i/(len(P)-1)) if pli else 0); ox = dec(p[0]) if dec else 0; v.append((p[1]*w*math.cos(a)+ox, p[2]*w*math.sin(a), p[0]))
    for i in range(len(P)-1):
        for j in range(seg): a = i*n+j; b = i*n+(j+1) % n; f.append((a, b, b+n, a+n))
    return objet(v, f, m, **k)
def lisser(P, n=5):
    P = np.array(P, float); t = np.arange(len(P)); u = np.linspace(0, len(P)-1, (len(P)-1)*n+1); from numpy import interp
    out = []
    for x in u:
        i = min(int(x), len(P)-2); f = x-i; p0 = P[max(i-1, 0)]; p1 = P[i]; p2 = P[i+1]; p3 = P[min(i+2, len(P)-1)]; out.append(.5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f**3))
    return out
def boite(c, t, m, axe=(0, 0, 1), haut=(1, 0, 0)):  # t = (long selon axe, largeur, épaisseur)
    a = nrm(V(axe)); h = nrm(V(haut) - a*np.dot(V(haut), a)); b = np.cross(a, h); c = V(c); v = [c + a*t[0]/2*i + b*t[1]/2*j + h*t[2]/2*k for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    return objet(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, lisse=False)
def croix3d(c, L, e, m=None): m = m or C['rouge'](); c = V(c); boite(c, (L, e, .022), m, haut=(1, 0, 0)); [boite(c+V(0, g*(L/4+e/4), 0), ((L-e)/2, e, .022), m, axe=(0, 1, 0), haut=(1, 0, 0)) for g in (1, -1)]
def ik(a, b, l1, l2, pole):
    a, b = V(a), V(b); d = b - a; L = min(np.linalg.norm(d), (l1+l2)*.999); u = nrm(d); x = (l1*l1 - l2*l2 + L*L) / (2*L); h = math.sqrt(max(l1*l1 - x*x, 0)); p = nrm(V(pole) - u*np.dot(V(pole), u)); return a + u*x + p*h, a + u*L

# ---------- pièces d'équipement ----------
def epee(main, d, L=.72, courbe=0, garde=True):
    d = nrm(V(d)); p = V(main); lat = nrm(np.cross(d, V(0, 0, 1)) if abs(d[2]) < .95 else V(0, 1, 0)); nz = np.cross(lat, d)
    if courbe: tube(lisser([p+d*.07, p+d*L*.45+lat*0+nz*-.02, p+d*L*.8+nz*.06, p+d*L+nz*.15]), [.03]*6+[.034]*6+[.03, .02, .012, .006], C['acier'](), seg=8, plat=.3, haut=lat, bouts=False)
    else:
        w = nz if abs(d[2]) < .95 else V(1, 0, 0); v = []; 
        for x, r in ((.07, .036), (L*.82, .028), (L, .002)): v += [p+d*x+w*r, p+d*x+lat*.009, p+d*x-w*r, p+d*x-lat*.009]
        f = [(i*4+j, i*4+(j+1) % 4, (i+1)*4+(j+1) % 4, (i+1)*4+j) for i in range(2) for j in range(4)]; objet(v, f, C['acier'](), lisse=False)
        boite(p+d*.065, (.17, .028, .03), C['or_'](), axe=w, haut=lat)
    tube([p-d*.07, p+d*.06], .019, C['cuir'](), 8); boule(p-d*.09, .03, C['or_'](), seg=10)
def lance(main, d, L=1.7, av=.55, fanion=None):
    d = nrm(V(d)); p = V(main); a, b = p - d*L*(1-av), p + d*L*av; tube([a, b], .016, C['bois'](), 8); lat = nrm(np.cross(d, V(.3, 1, .2))); n = np.cross(lat, d); v = [b, b+d*.05+lat*.034, b+d*.05-lat*.034, b+d*.05+n*.012, b+d*.05-n*.012, b+d*.19]; objet(v, [(0, 1, 3), (0, 3, 2), (0, 2, 4), (0, 4, 1), (5, 3, 1), (5, 2, 3), (5, 4, 2), (5, 1, 4)], C['acier'](), lisse=False)
    if fanion:
        q = b - d*.02; e = V(-1, 0, 0) if abs(d[2]) > .6 else V(0, 0, -1); e = nrm(e - d*np.dot(e, d)); 
        for k, c in enumerate(fanion):
            v = []; f = []; 
            for i in range(8):
                x = i/7*.34; o = math.sin(i*1.1)*.022*(i/7); t0, t1 = .12*k, .12*(k+1); s = 1 - .35*i/7*(k == len(fanion)-1); v += [q-d*t0+e*x+np.cross(d, e)*o, q-d*(t0+(t1-t0)*s)+e*x+np.cross(d, e)*o]
                if i: f.append((2*i-2, 2*i-1, 2*i+1, 2*i))
            objet(v, f, tissu(c), epais=.008)
def ecu(c, face, haut, motif, l=.36, h=.62, rond=False):
    face, haut, c = nrm(V(face)), nrm(V(haut)), V(c); lat = np.cross(haut, face); N, K = 28, 44; v, f, idx = [], [], []
    def larg(t): return math.sqrt(max(0, 1-(2*t-1)**2)) if rond else (math.sin(min(1, t/.26)*math.pi/2)**.55 if t < .26 else max(0, 1-((t-.26)/.74)**2.1))
    H = l if rond else h
    for i in range(K+1):
        t = i/K; w = larg(t)*l/2
        for j in range(N+1): u = 2*j/N-1; bomb = (.05 if rond else .075)*(1-u*u*(1 if rond else 1)*(w/(l/2))**2) + (.05*(1-(2*t-1)**2) if rond else 0); v.append(c + haut*(H*(.42 if not rond else .5) - t*H) + lat*u*w + face*bomb)
    for i in range(K):
        for j in range(N): f.append((i*(N+1)+j, i*(N+1)+j+1, (i+1)*(N+1)+j+1, (i+1)*(N+1)+j)); t = (i+.5)/K; u = (2*(j+.5)/N-1)*larg(t); idx.append(motif(u, t))
    mats = [tissu('#fbfbf8', '#e6e8ee'), tissu('#1a1824', '#2a2836'), C['rouge'](), tissu('#2d8557', '#1f6a44'), C['or_'](), tissu('#7a4fae', '#5e3a90'), tissu('#a8324a', '#861f38'), C['cuir']('#8a5a30'), tissu('#2f55b5', '#213d8c')]
    objet(v, f, None, mats=mats, idx=idx, epais=.02); bord = [v[i*(N+1)] for i in range(0, K+1, 2)] + [v[i*(N+1)+N] for i in range(K, -1, -2)]; tube(bord+[bord[0]], .012, C['noir'](), 6, bouts=False); 
    if rond: boule(c+face*.1, .045, C['or_'](), seg=12)
beaucent = lambda u, t: 1 if t < .36 else 0
def croix(u, t): x, y = u*.5, (t-.4)*1.72*.5*1.0; r = math.hypot(x, y); return 2 if (abs(x) < .055+.22*max(0, abs(y)-.05) and abs(y) < .27) or (abs(y) < .055+.22*max(0, abs(x)-.05) and abs(x) < .27) else 0
def arc(main, d, tire=0, h=.62):
    p = V(main); d = nrm(V(d)); up = V(0, 0, 1); up = nrm(up - d*np.dot(up, d)); k = tire; P = [p+up*h*.5-d*(.06+.16*k)+d*0, p+up*h*.44-d*(.02+.08*k), p+up*h*.22+d*(.03-.02*k), p, p-up*h*.22+d*(.03-.02*k), p-up*h*.44-d*(.02+.08*k), p-up*h*.5-d*(.06+.16*k)]; L = lisser(P, 5); tube(L, [.009+.012*math.sin(math.pi*i/(len(L)-1)) for i in range(len(L))], C['cuir']('#7a3f1c'), 8)
    n = p-d*(.1+.36*k); tube([P[0], n, P[-1]], .004, tissu('#efe9d8'), 5)
    if k: tube([n, p+d*.16], .008, C['bois'](), 6); boule(p+d*.18, (.03, .012, .012), C['acier'](), seg=8)

# ---------- corps ----------
TETE = .205
def tete(c, peau='#e6b48a', barbe='#4a2f1c', long_=0, yeux=True, incl=0):
    with pose_m(Matrix.Translation(Vector(c)) @ Matrix.Rotation(incl, 4, 'Y')):
        boule((0, 0, 0), (TETE*.93, TETE*.88, TETE*1.02), C['peau'](peau)); boule((TETE*.93, 0, -.028), (.036, .03, .042), C['peau'](peau), seg=12)
        for s in (-1, 1):
            if yeux: boule((TETE*.86, s*.07, .022), (.018, .02, .031), C['noir'](), seg=10); boite((TETE*.9, s*.074, .068), (.062, .014, .02), tissu(barbe), axe=(0, 1, -.18*s))
        if barbe and barbe != 'non': boule((TETE*.42, 0, -.115-long_*.04), (TETE*.66, TETE*.78, .115+long_*.07), tissu(barbe), garde=lambda x, y, z: z < .42 or x < .1); boule((TETE*.86, 0, -.075), (.04, .075, .024), tissu(barbe), seg=12)
LAY = {}
VT = {}  # têtes modelées une fois, puis reposées d'image en image
ECH = .248
def tete2(c, v, incl=0):
    """la vraie tête, réduite à la taille d'une figurine. v : teint, poil, barbe, cheveux, gris, coiffe"""
    import visage as Vi
    k = repr(sorted(v.items(), key=str))
    if k not in VT:
        n = len(Vi.OB); Vi.VET.pop('pts', None); Vi.tete({'graine': 4, 'age': .3, 'leger': 1, **v}, Matrix.Identity(4)); VT[k] = Vi.OB[n:]; del Vi.OB[n:]
        if v.get('seulpoil'): [setattr(o, 'hide_render', True) or bpy.data.objects.remove(o) for o in VT[k] if not o.name.startswith('poils')]; VT[k] = [o for o in list(bpy.data.objects) if o.name.startswith('poils') and o not in [q for L in list(VT.values())[:-1] for q in L]]
        for j, o in enumerate(VT[k]): o.color = ((.9, .35, .2, 1), (.2, .9, .4, 1), (.35, .3, .95, 1))[0 if o.name.startswith(('tete',)) else 1 if o.name.startswith('yeux') else 2]
    T = M[-1] @ Matrix.Translation(Vector(c)) @ Matrix.Rotation(incl, 4, 'Y') @ Matrix.Translation(Vector((-.05, 0, -.045))) @ Matrix.Rotation(math.radians(90), 4, 'Z') @ Matrix.Diagonal(Vector((ECH, ECH * .92, ECH * .9, 1)))
    for o in VT[k]: o.hide_render = False; o.matrix_world = T
    return VT[k]
def casque(c, style, incl=0, coul=None):
    with pose_m(Matrix.Translation(Vector(c)) @ Matrix.Rotation(incl-(.08 if style in ('nasal', 'sergent', 'ghulam', 'emir', 'turc', 'chapel', 'calotte') else 0), 4, 'Y') @ Matrix.Translation(Vector((-.01, 0, .035 if style in ('nasal', 'sergent', 'ghulam', 'emir', 'turc', 'turban', 'chapel', 'calotte') else 0)))):
        R = TETE*1.09
        if style in ('nasal', 'sergent'):
            tour(lisser([(.055, R, R*.96), (.12, R*.97, R*.93), (.2, R*.76, R*.73), (.28, R*.4, R*.38), (.335, .012, .012)]), C['fer'](), 32); tour([(.04, R*1.04, R*1.0), (.085, R*1.045, R*1.005), (.09, R*1.0, R*.96)], C['or_']() if style == 'nasal' else C['cuir']('#5b5560'), 32); 
            if style == 'nasal': boite((R*1.2, 0, -.012), (.2, .036, .022), C['fer'](), axe=(-.3, 0, 1), haut=(1, 0, 0))
        if style == 'chapel':
            tour(lisser([(.05, R*1.0, R*.97), (.13, R*.98, R*.95), (.22, R*.78, R*.75), (.285, R*.4, R*.38), (.31, .012, .012)]), C['fer'](), 36); tour(lisser([(.075, R*.98, R*.95), (.05, R*1.2, R*1.17), (.0, R*1.46, R*1.42)]), C['fer'](), 44, epais=.016); tour([(.06, R*1.03, R*1.0), (.1, R*1.02, R*.99)], C['cuir']('#6a4a30'), 36); tube([V(R*1.46*math.cos(q), R*1.42*math.sin(q), .0) for q in np.linspace(0, 2*math.pi, 41)], .012, C['acier'](), 6, bouts=False)
        if style == 'calotte':
            tour(lisser([(.05, R, R*.97), (.13, R*.99, R*.95), (.22, R*.8, R*.77), (.29, R*.42, R*.4), (.315, .012, .012)]), C['fer'](), 36); [tube([V(R*1.015*math.cos(q)*f, R*.985*math.sin(q)*f, z) for f, z in ((1, .06), (.985, .14), (.8, .225), (.42, .295), (.02, .32))], .013, C['bronze'](), 6) for q in (0, math.pi/2, math.pi, -math.pi/2)]; tour([(.04, R*1.04, R*1.0), (.1, R*1.035, R*.995)], C['bronze'](), 36)
        if style == 'maille': boule((0, 0, .01), (R*1.03, R*1.01, R*1.08), C['maille'](), garde=lambda x, y, z: not (x > .52 and -.72 < z < .5))
        if style == 'heaume':  # le grand heaume à dessus plat, fente et croix de laiton
            tour([(-.235, R*1.02, R*.98), (-.2, R*1.09, R*1.05), (.05, R*1.13, R*1.09), (.2, R*1.05, R*1.01), (.265, R*.93, R*.89), (.275, .012, .012)], C['fer'](), 40); tour([(.028, R*1.15, R*1.11), (.05, R*1.15, R*1.11)], C['noir'](), 40, -56, 56); boite((R*1.15, 0, .0), (.42, .034, .03), C['or_'](), axe=(.04, 0, 1), haut=(1, 0, 0)); [tour([(z, R*1.155, R*1.115), (z+.022, R*1.155, R*1.115)], C['or_'](), 40, -60, 60) for z in (.008, .056)]
            [boule((R*1.1*math.cos(q), R*1.06*math.sin(q), -.12-.03*(i % 2)), .011, C['noir'](), seg=6) for i, q in enumerate((.25, .4, .55, -.25, -.4, -.55))]
        if style == 'bacinet':  # le bacinet pointu et sa barbière de mailles
            tour([(-.06, R*1.05, R*1.01), (.02, R*1.055, R*1.01), (.105, R*1.05, R*1.0)], C['fer'](), 40, 40, 320); tour(lisser([(.1, R*1.05, R*1.0), (.2, R*.86, R*.82), (.3, R*.42, R*.4), (.37, .012, .012)]), C['fer'](), 40); tour(lisser([(-.03, R*1.07, R*1.03), (-.16, R*1.12, R*1.1), (-.27, R*1.4, R*1.38)]), C['maille'](), 44, 38, 322, epais=.014); tour([(.09, R*1.07, R*1.02), (.115, R*1.05, R*1.0)], C['or_'](), 40)
        if style == 'mongol':  # calotte de fer à haute pointe, touffe de crin, bord de fourrure, couvre-nuque de cuir
            tour(lisser([(.06, R*1.0, R*.96), (.15, R*.95, R*.91), (.24, R*.58, R*.55), (.29, .05, .05), (.4, .014, .014)]), C['fer'](), 36); tube(lisser([(0, 0, .4), (-.03, 0, .46), (-.12, .01, .4), (-.15, .02, .3)]), [.02]*4+[.032]*6+[.026]*4+[.01]*2, tissu('#7e1d22'), 8); tour(lisser([(.05, R*1.05, R*1.01), (-.1, R*1.12, R*1.1), (-.22, R*1.3, R*1.26)]), C['cuir']('#6b3b24'), 40, 62, 298, epais=.02)
            [boule((R*1.05*math.cos(q), R*1.02*math.sin(q), .07+.008*math.sin(9*q)), (.052, .052, .04), tissu('#6d5138', '#3f2d1f'), seg=8) for q in np.linspace(0, 2*math.pi, 23)[:-1]]
        if style == 'bahri':  # casque cannelé des mamelouks du sultan, nasal et mailles
            tour(lisser([(.05, R*1.02, R*.98), (.15, R*.97, R*.93), (.25, R*.66, R*.63), (.33, R*.3, R*.28), (.41, .012, .012)]), C['acier'](), 60, pli=lambda a, z, t: .03*(1-t)*math.sin(a*14)); tour([(.04, R*1.07, R*1.03), (.09, R*1.07, R*1.03)], C['or_'](), 40); tour(lisser([(.05, R*1.06, R*1.02), (-.09, R*1.13, R*1.09), (-.24, R*1.32, R*1.28)]), C['maille'](), 44, 50, 310, epais=.015); boite((R*1.16, 0, 0), (.21, .03, .02), C['or_'](), axe=(-.22, 0, 1), haut=(1, 0, 0)); tube([(0, 0, .4), (0, 0, .5)], [.012, .004], C['or_'](), 6)
        if style == 'turban':
            boule((0, 0, .09), (R*.9, R*.9, R*.85), tissu(coul[1])); 
            for i in range(4): a = i*.9; tube([V(R*1.0*math.cos(t), R*.98*math.sin(t), .085+.035*i+.03*math.sin(t+a)) for t in np.linspace(0, 2*math.pi, 25)], .042-.004*i, tissu(coul[0], coul[0]), 10, bouts=False)
        if style == 'turc':
            tour(lisser([(.06, R, R*.96), (.16, R*.92, R*.88), (.27, R*.55, R*.52), (.37, .012, .012)]), tissu(coul[1]), 32); tube([V(R*1.03*math.cos(t), R*1.0*math.sin(t), .075+.012*math.sin(7*t)) for t in np.linspace(0, 2*math.pi, 33)], .05, tissu(coul[0]), 10, bouts=False)
        if style == 'ghulam':
            tour(lisser([(.05, R, R*.96), (.14, R*.96, R*.92), (.23, R*.62, R*.6), (.29, .06, .06), (.36, .012, .012)]), C['bronze'](), 32); tour(lisser([(.06, R*1.04, R*1.0), (-.08, R*1.1, R*1.06), (-.2, R*1.25, R*1.2)]), C['maille'](), 40, 48, 312, epais=.015); tour([(.04, R*1.05, R*1.01), (.08, R*1.05, R*1.01)], C['or_'](), 32)
        if style == 'emir':
            tour(lisser([(.05, R, R*.96), (.16, R*.93, R*.9), (.26, R*.55, R*.52), (.38, .012, .012)]), C['or_'](), 32); [tube([V(R*1.05*math.cos(t), R*1.02*math.sin(t), .07+.045*i+.025*math.sin(t+i)) for t in np.linspace(0, 2*math.pi, 25)], .04, tissu('#fbf7ea'), 10, bouts=False) for i in range(2)]; tube(lisser([(.05, 0, .36), (.0, .02, .5), (-.12, .03, .56)]), [.018]*3+[.022]*5+[.012]*3, C['rouge'](), 8)
        if style == 'voile':
            boule((-.01, 0, .02), (R*1.06, R*1.05, R*1.07), tissu(coul[0]), garde=lambda x, y, z: not (x > .5 and z < .55)); tour(lisser([(-.02, R*1.02, R*1.03), (-.14, R*1.08, R*1.12), (-.25, R*1.22, R*1.3), (-.33, R*1.4, R*1.46)]), tissu(coul[0]), 40, 44, 316, pli=lambda a, z, t: .04*t*math.sin(a*7), epais=.012)
        if style == 'keffieh':
            boule((-.01, 0, .02), (R*1.06, R*1.05, R*1.08), tissu(coul[0]), garde=lambda x, y, z: not (x > .5 and z < .5)); tour(lisser([(-.02, R*1.02, R*1.03), (-.14, R*1.12, R*1.15), (-.27, R*1.3, R*1.35)]), tissu(coul[0]), 40, 50, 310, pli=lambda a, z, t: .05*t*math.sin(a*9), epais=.012); tube([V(R*1.05*math.cos(t), R*1.04*math.sin(t), .1) for t in np.linspace(0, 2*math.pi, 25)], .02, C['noir'](), 8, bouts=False)
        if style == 'tonsure': tube([V(R*.9*math.cos(t), R*.9*math.sin(t), .07-.03*math.cos(t)) for t in np.linspace(0, 2*math.pi, 25)], .045, tissu(coul[0]), 10, bouts=False)
        if style == 'chapeau': tour(lisser([(.06, .34, .33), (.075, .22, .21), (.14, .19, .18), (.21, .1, .1), (.23, .01, .01)]), tissu('#7b5a38', '#5f4326'), 36, epais=.012)
        if style == 'couronne':
            boule((0, 0, .01), (R*1.03, R*1.01, R*1.08), C['maille'](), garde=lambda x, y, z: not (x > .52 and -.72 < z < .5)); tour([(.07, R*1.06, R*1.03), (.15, R*1.1, R*1.07)], C['or_'](), 40)
            for i in range(8): a = i*math.pi/4; boite((R*1.09*math.cos(a), R*1.06*math.sin(a), .19), (.11, .06 if i % 2 else .085, .02), C['or_'](), axe=(0, 0, 1), haut=(math.cos(a), math.sin(a), 0)); boule((R*1.1*math.cos(a), R*1.07*math.sin(a), .11), .02, C['rouge']() if i % 2 else tissu('#2f5fc0'), seg=10)
        if style == 'cale': boule((0, 0, .03), (R*1.0, R*.99, R*1.02), tissu(coul[0]), garde=lambda x, y, z: z > .1 or x < .1)
plis = lambda n, amp: (lambda a, z, t: amp*(1-t)*math.sin(a*n+z*3))
def perso(s, p):
    """s : style, p : pose (mains, pieds, inclinaison, arme)"""
    haut = Matrix.Translation(Vector((0, 0, .54+p.get('dz', 0)))) @ Matrix.Rotation(p.get('lean', 0), 4, 'Y') @ Matrix.Rotation(p.get('twist', 0), 4, 'Z') @ Matrix.Translation(Vector((0, 0, -.54)))
    T = lambda q: V(haut @ Vector(q)); jam, bot = s['jambes'], s.get('bottes', C['cuir']('#4b3020'))
    if not p.get('monte'):
        for sg, pied in ((1, p['pg']), (-1, p['pd'])):
            a = V(0, sg*.095, .54+p.get('dz', 0)); g, b = ik(a, pied, .27, .27, (1, .15*sg, .1)); tube(lisser([a, g, b], 4), [.086]*3+[.08]*3+[.066]*3, jam, 14); tube([b+V(0, 0, .13), b+V(0, 0, .0)], [.078, .068], bot, 14); boule(b+V(.055, sg*.012, -.025), (.12, .066, .05), bot, seg=16)
    else:
        for sg in (1, -1): a = V(0, sg*.1, .56); g = V(.2, sg*.27, .4); b = V(.1, sg*.29, .12); tube(lisser([a, g, b], 4), [.1]*3+[.088]*3+[.066]*3, jam, 14); boule(b+V(.05, 0, -.03), (.11, .055, .045), bot, seg=14)
    with pose_m(haut):
        bas = s.get('ourlet', .3); L = .02 if p.get('monte') else 0; J = 1 if p.get('monte') else p.get('jupe', 1.1)
        cap = s.get('cape') and not p.get('sanscape'); derr = lambda P: (lambda a, z, t: P(a, z, t) - (.24*max(0, -math.cos(a)-.15)*(1-t) if cap else 0) + (0 if p.get('monte') else .2*max(0, math.cos(a))**.7*max(0, min(1, (.56-z)/.12))))  # sous la cape, la jupe s'efface ; devant, elle couvre les genoux
        tour(lisser([(bas, (.255+L)*J, .245+L), (bas+.12, .232*J, .215), (.56, .205, .18), (.66, .185, .158), (.8, .205, .17), (.92, .195, .175), (1.0, .12, .12), (1.04, .085, .085)]), s['tunique'], pli=derr(plis(9, s.get('pl', .045))), epais=.012, dec=lambda z: (J-1.1)*.16*max(0, min(1, (.62-z)/.2)))
        if s.get('surcot'): tour(lisser([(s.get('ourlet2', .24), (.275+L)*J, .262+L), (.42, .245*J, .23), (.57, .213, .19), (.66, .195, .168), (.8, .214, .18), (.93, .2, .172), (1.0, .125, .125)]), s['surcot'], pli=derr(plis(11, .05)), epais=.012, dec=lambda z: (J-1.1)*.16*max(0, min(1, (.62-z)/.2)))
        if s.get('lames'):
            for i in range(6): z = .52+i*.07; r = .218-.012*i+.02*max(0, i-2); tour([(z, r+.018, r*.88+.018), (z+.075, r+.006, r*.88+.006)], s.get('lamec') or C['bronze'](), 40)
        if not s.get('surcot'): tour([(.6, .2, .173), (.655, .197, .17)], s.get('ceinture', C['cuir']()), 32)
        if s.get('camail', 0): tour(lisser([(.9, .235, .225), (.97, .19, .185), (1.04, .125, .125), (1.1, .12, .12)]), s['camail'], 36, epais=.01)
        if s.get('croix'): 
            croix3d((.222, 0, .81), .17, .05, C['noir']() if s.get('noire') else tissu('#fbfbf8') if s.get('blanche') else None)
            if s.get('christ'): croix3d((.236, 0, .81), .13, .017, tissu('#fbfbf8'))
    epD, epG = T((0, -.215, .93)), T((0, .215, .93)); mD, mG = V(p['md']), V(p['mg']); 
    for ep, mn, sg in ((epD, mD, -1), (epG, mG, 1)):
        c, h = ik(ep, mn, .235, .235, p.get('coude', (-.5, sg*.8, -.5))); tube(lisser([ep, c, h], 4), [.09]*2+[.078]*3+[.064]*4, s['manches'], 14); boule(h, .056, s.get('gants', C['peau'](s.get('peau', '#e6b48a'))), seg=14); boule(ep, .096, s['manches'], seg=16)
        if sg < 0: mD = h
        else: mG = h
    if s.get('cape') and not p.get('sanscape'):
        vole = p.get('vole', 0); fin = .16 if not p.get('monte') else .42
        with pose_m(haut): e_ = .028 if s.get('lames') else 0; tour(lisser([(fin, .33+vole*.12, .33), (.4, .29+vole*.06, .3), (.65, .24+e_, .265+e_), (.85, .225+e_, .262+e_), (.97, .165+e_, .2+e_), (1.03, .115, .13)]), s['cape'], 56, 62, 298, pli=lambda a, z, t: (.075*(1-t))*math.sin(a*8+1), dec=lambda z: -vole*.28*max(0, 1-z), epais=.014); boule((.105, 0, 1.0), .026, C['or_'](), seg=10)
        if s.get('croixcape'):
            with pose_m(haut):
                croix3d((-.268-vole*.13, 0, .62), .24, .065, C['noir']() if s.get('noire') else tissu('#fbfbf8') if s.get('blanche') else None)
                if s.get('christ'): croix3d((-.284-vole*.13, 0, .62), .19, .02, tissu('#fbfbf8'))
    ct = T((.012, 0, 1.21)); inc = p.get('lean', 0)*.3+p.get('nuque', 0)-.1
    if s.get('couches'):  # les frères : chaque pièce de la tête est rendue à part, le jeu les assemble
        LAY['ct'] = (M[-1] @ Vector(ct))[:]; LAY['peau'] = tete2(ct, dict(barbe='rasee', cheveux='aucun', poil='brun'), inc); n0 = len(OBJS)
        for k, b in dict(b1='courte', b2='pleine', b3='longue').items(): LAY[k] = tete2(ct, dict(barbe=b, cheveux='aucun', poil='blanc', seulpoil=1), inc)
        if s['couches'] == 'infi': LAY['poil'] = tete2(ct, dict(barbe='rasee', cheveux='tonsure', poil='blanc', seulpoil=1), inc)
        else:
            for k, c in dict(nasal=['maille', 'nasal'], chapel=['maille', 'chapel'], calotte=['maille', 'calotte'], camail=['maille']).items(): a = len(OBJS); [casque(ct, x, inc) for x in c]; LAY[k] = OBJS[a:]
        LAY['tout'] = OBJS[n0:]
    else: tete2(ct, s['vis'], inc) if s.get('vis') else tete(ct, s.get('peau', '#e6b48a'), s.get('barbe', '#4a2f1c'), s.get('bl', 0), incl=inc); 
    for c in ([] if s.get('couches') else s['coiffe']): casque(ct, c, inc, s.get('ct'))
    if s.get('adarga'):  # le bouclier de cuir à deux lobes des cavaliers de Grenade
        f = nrm(V(p.get('face', (.9, .45, 0)))); lat = nrm(np.cross(V(0, 0, 1), f)); [ecu(mG+f*(.05+.012*(g > 0))+lat*g*.082, f, (0, 0, 1), s['ecu'], rond=True, l=.36) for g in (-1, 1)]
    elif s.get('ecu'): f = V(p.get('face', (.9, .45, 0))); ecu(mG+nrm(f)*.05, f, p.get('eh', (0, 0, 1)), s['ecu'], rond=s.get('rond', False), l=.44 if s.get('rond') else .37)
    a = s.get('arme'); d = p['d']
    if a == 'epee': epee(mD, d)
    if a == 'sabre': epee(mD, d, .7, 1)
    if a == 'lance': lance(mD, d, s.get('ll', 1.55), p.get('av', .5), s.get('fanion'))
    if a == 'masse': dd = nrm(V(d)); tube([mD-dd*.1, mD+dd*.42], .017, C['bois'](), 8); boule(mD+dd*.46, .06, C['or_'](), seg=12); [boite(mD+dd*.46, (.13, .13, .014), C['acier'](), axe=dd, haut=np.cross(dd, V(math.cos(q), math.sin(q), .3))) for q in (0, 1.05, 2.1)]
    if a == 'arc': arc(mG, p.get('vise', (1, 0, .05)), p.get('tire', 0)); 
    if a == 'arc' or a == 'arbalete':
        with pose_m(haut): tube([(-.16, -.16, .95), (-.12, -.24, .55)], [.06, .05], C['cuir']('#7c4a26'), 12); [tube([(-.16+.02*i, -.16+.015*i, .95), (-.175+.02*i, -.14+.015*i, 1.09)], .012, tissu('#f1ead8'), 6) for i in range(-1, 2)]
    if a == 'arbalete': dd = nrm(V(p.get('vise', (1, 0, 0)))); b = (mD+mG)/2+V(0, 0, .05); tube([b-dd*.2, b+dd*.3], .028, C['bois'](), 8); L = lisser([b+dd*.2+V(0, .3, 0)-dd*.1, b+dd*.29+V(0, .14, 0), b+dd*.3, b+dd*.29-V(0, .14, 0), b+dd*.2-V(0, .3, 0)-dd*.1], 4); tube(L, .017, C['cuir']('#5a3a22'), 8); n = b-dd*(.02 if p.get('tire') else -.17)+V(0, 0, .02); tube([L[0], n, L[-1]], .005, tissu('#efe9d8'), 5); p.get('tire') and tube([n, b+dd*.36+V(0, 0, .02)], .011, C['acier'](), 6)
    if a == 'baton': tube([mD-V(0, 0, 1)*(mD[2]-.02), mD+V(*nrm(V(d)))*.62], .019, C['bois'](), 8); boule(mD+V(*nrm(V(d)))*.64, .035, C['bois'](), seg=10)
    if a == 'croixbois': dd = nrm(V(d)); tube([mD-dd*.62, mD+dd*.62], .018, C['bois'](), 8); boite(mD+dd*.52, (.24, .035, .035), C['or_'](), axe=(0, 1, 0)); boite(mD+dd*.54, (.26, .035, .035), C['or_'](), axe=dd)
    if s.get('besace'):
        with pose_m(haut): boule((.06, .235, .52), (.1, .06, .095), C['cuir']('#a5713d')); tube(lisser([(.05, .22, .6), (.13, .05, .85), (.02, -.17, 1.0), (-.12, -.05, .9), (-.08, .2, .62)]), .014, C['cuir'](), 6)
def cheval(robe, crin, harnais, ph=0, cabre=0, tapis=None):
    R, K = tissu(robe[0], robe[1]), tissu(crin); s = math.sin(ph); rot = Matrix.Translation(Vector((-.3, 0, .5))) @ Matrix.Rotation(-cabre, 4, 'Y') @ Matrix.Translation(Vector((.3, 0, -.5)))
    with pose_m(rot):
        tube(lisser([(-.5, 0, .69), (-.4, 0, .7), (-.15, 0, .68), (.12, 0, .68), (.33, 0, .72), (.42, 0, .76)], 4), [.13, .165, .19, .2, .205, .2, .198, .195, .193, .194, .196, .2, .203, .206, .208, .206, .2, .188, .17, .15, .13][:21], R, 22)
        tube(lisser([(.36, 0, .8), (.5, 0, .97), (.6, 0, 1.16), (.63, 0, 1.24)], 4), [.17, .162, .152, .14, .13, .12, .112, .105, .1, .096, .092, .088, .084], R, 18, plat=.8)
        tube(lisser([(.58, 0, 1.27), (.7, 0, 1.22), (.84, 0, 1.1), (.9, 0, 1.045)], 4), [.085, .1, .104, .102, .096, .088, .08, .073, .067, .064, .064, .062, .056], R, 16, plat=.8)
        for g in (1, -1): tube([(.57, g*.05, 1.33), (.565, g*.062, 1.43)], [.032, .008], R, 8); boule((.72, g*.082, 1.23), .018, C['noir'](), seg=8); boule((.92, g*.03, 1.05), .012, C['noir'](), seg=6)
        for i in range(9): t = i/8; q = V(.29, 0, .97)*(1-t)+V(.53, 0, 1.36)*t; tube([q+V(.02, 0, .01), q+V(-.07, .05*(-1)**i, -.09)], [.045, .012], K, 8)
        tube([(.6, 0, 1.36), (.68, 0, 1.3)], [.03, .014], K, 8); tube(lisser([(-.5, 0, .78), (-.62, 0, .72+.05*s), (-.68, .03*s, .5), (-.66, .05*s, .32)]), [.05]*5+[.07]*5+[.055]*3+[.03, .02, .01], K, 12)
        H = harnais; tube([V(.79, .083*math.cos(t), 1.14+.09*math.sin(t)) for t in np.linspace(0, 2*math.pi, 17)], .011, H, 6, bouts=False); tube([V(.66+.03*math.sin(t), .1*math.cos(t), 1.23+.1*math.sin(t)) for t in np.linspace(0, 2*math.pi, 17)], .011, H, 6, bouts=False); [tube(lisser([(.8, g*.085, 1.09), (.55, g*.16, .98), (.25, g*.08, .98)]), .009, H, 6) for g in (1, -1)]
        tube([V(.375+.03*math.cos(t), .21*math.cos(t), .76+.2*math.sin(t)) for t in np.linspace(math.pi, 2*math.pi, 17)], .017, H, 6, bouts=False)
        if tapis: tour(lisser([(-.24, .228, .33), (-.08, .226, .33), (.1, .222, .32), (.25, .212, .29)]), tapis, 30, 8, 172, epais=.014).matrix_world = M[-1] @ Matrix.Translation(Vector((-.02, 0, .67))) @ Matrix.Rotation(math.radians(90), 4, 'Y') @ Matrix.Rotation(math.radians(90), 4, 'Z')
        tour(lisser([(.86, .2, .15), (.9, .17, .15), (.93, .15, .14)]), C['cuir']('#5a341c'), 24, epais=.02); tube(lisser([(.15, -.1, .96), (.17, 0, 1.0), (.15, .1, .96)]), .025, C['cuir']('#5a341c'), 8); tube(lisser([(-.18, -.12, .97), (-.21, 0, 1.02), (-.18, .12, .97)]), .028, C['cuir']('#5a341c'), 8)
        for k, (x, g) in enumerate(((.3, 1), (.3, -1), (-.4, 1), (-.4, -1))):
            av = x > 0; f = math.sin(ph + (0 if k in (0, 3) else math.pi)); f2 = max(0, math.cos(ph + (0 if k in (0, 3) else math.pi))) * abs(math.copysign(1, 1)) * (1 if ph else 0); a = V(x, g*.105, .62); lev = cabre*1.6 if av else 0
            g1 = a + V(.16*f+(.02 if av else .06)+lev*.18, 0, -.27+lev*.1); b = g1 + V(.1*f-(.0 if av else .13)-.16*f2-lev*.14, 0, -.25+.1*f2+.02); c = b + V(.045+.02*f, 0, -.06)
            if not cabre and not ph: b[2] = .1; c[2] = .035
            tube(lisser([a, g1, b, c], 4), [.115, .1, .085, .07, .06, .054, .05, .047, .045, .044, .046, .05, .054], R, 14); boule(c+V(.018, 0, -.004), (.062, .05, .042), C['noir'](), seg=12)

# ---------- scène ----------
def scene(res, unite, samples=24):
    sc = bpy.context.scene; VT.clear()
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = res; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = False; sc.render.threads_mode = 'AUTO'
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .7, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = res/unite; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((1, 1, 0)).normalized()*math.cos(math.radians(30)) + Vector((0, 0, math.sin(math.radians(30)))); return sc, co, d
def cadrer(co, d, res, unite, pied=.2):  # l'origine du sol se place à (centre, pied*res) depuis le bas
    up = Vector((-d.x*math.tan(math.radians(30))/1, -d.y*math.tan(math.radians(30)), math.cos(math.radians(30)))); q = d.to_track_quat('Z', 'Y'); up = q @ Vector((0, 1, 0)); c = up * ((.5-pied)*res/unite); co.location = c + d*12; co.rotation_mode = 'QUATERNION'; co.rotation_quaternion = q
def soleil(ang, f, col, dirv):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = f; l.angle = math.radians(ang); l.color = col; o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(dirv).to_track_quat('Z', 'Y')
IDM = None
def mat_id():
    global IDM
    if IDM: return IDM
    m = bpy.data.materials.new('id'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); i = nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(i.outputs['Color'], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); IDM = m; return m
def rendre(sc, chemin, samples):
    vl = sc.view_layers[0]; vl.material_override = None; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.render.filepath = chemin + '.png'; bpy.ops.render.render(write_still=True)
    vl.material_override = mat_id(); sc.cycles.samples = 1; sc.cycles.use_denoising = False; r = sc.render.resolution_percentage; sc.render.resolution_percentage = 150; fw = sc.cycles.pixel_filter_type; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = .01; sc.render.filepath = chemin + '_id.png'; bpy.ops.render.render(write_still=True); sc.render.resolution_percentage = r; sc.cycles.pixel_filter_type = fw; sc.cycles.filter_width = 1.5; vl.material_override = None
def vider():
    for L in VT.values():
        for o in L: o.hide_render = True
    for o in OBJS: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    OBJS.clear(); part[0] = 0
