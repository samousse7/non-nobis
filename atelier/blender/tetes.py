"""Rend les bustes : python tetes.py habits|noms|anon|proces|rivaux|essai [clés...] → img/v/*.webp (âges côte à côte)"""
import sys, os, time, json, cv2; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import visage as V, casting as K, modele; from visage import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..','..', 'img', 'v'); os.makedirs(OUT, exist_ok=True); RES = 256; modele.M[:] = [Matrix.Identity(4)]; T0 = time.time(); TMP = f'/tmp/spr/t{os.getpid()}.png'
def ecrire(nom, L, q=86): cv2.imwrite(f'{OUT}/{nom}.webp', np.hstack(L), [cv2.IMWRITE_WEBP_QUALITY, q]); print(nom, round(time.time() - T0), flush=True)
def rend(sc): sc.render.filepath = TMP; bpy.ops.render.render(write_still=True); return cv2.imread(TMP, -1)
def tourne(d, k=0): return Matrix.Rotation(math.radians(d['tourne']), 4, 'Z') @ Matrix.Rotation(math.radians(2 + k * 1.5), 4, 'X')
def vus(b):
    for o in VET['obj']: o.is_holdout = b
def frere(sc, d): tete(d, tourne(d)); im = rend(sc); nettoyer(); return im
quoi, cles = sys.argv[1], sys.argv[2:]
if quoi == 'habits':
    for g, t in (('sec0', '#8b6b4e'), ('sec1', '#5d6b7e'), ('sec2', '#67734f'), ('regle', ''), ('croix', ''), ('chapelain', ''), ('prison', '')):
        sc = studio(RES, 80); habit('seculier' if g[:3] == 'sec' else g, t or '#888888'); d = K.alea(3, dict(barbe='courte', coiffe=None)); tete(d, Matrix.Identity(4), False)
        for o in OB: o.visible_camera = False
        im = rend(sc); nettoyer(); ecrire('h_' + g, [im], 90)
elif quoi == 'rivaux':
    for k in cles or list(K.R) + K.GENERIQUES:
        L = []; d, (c, a, b, ma, jo) = K.rival(k)
        for ag, gr in (((.25, 0), (.8, .75)) if k in K.R else ((.4, .1),)):
            sc = studio(RES, 60, 3.95, -.02); habit(etoffes=(etoffe(b, None, 34, .5), etoffe(ma, None, 40), etoffe(a, None, 30, .5))); e = dict(d); e['age'] = ag; e['gris'] = max(gr, d['gris0'] if ag > .5 else 0); T = tourne(d); tete(e, T); co = turban(a, b, jo) if c == 'turban' else casque_bu(b) if c == 'casque' else bonnet(b, a)
            for o in co: o.matrix_world = T @ Matrix.Translation(o.location)
            L.append(rend(sc)); nettoyer(); 
        ecrire('r_' + k, L)
else:
    sc = studio(RES, 24 if quoi == 'essai' else 56); habit('croix'); vus(quoi != 'essai')
    if quoi == 'essai': ecrire('essai', [frere(sc, K.age(K.alea(int(c.split(':')[0])) if c.split(':')[0].isdigit() else K.alea(200 + list(K.H).index(c.split(':')[0]), K.H[c.split(':')[0]]), int(c.split(':')[1]))) for c in cles])
    if quoi == 'noms': [ecrire('n_' + k, [frere(sc, K.age(K.alea(200 + list(K.H).index(k), K.H[k]), a)) for a in range(3)]) for k in cles or K.H]
    if quoi == 'anon': [ecrire(f'a_{int(k)}', [frere(sc, K.age(K.alea(int(k)), a)) for a in range(3)]) for k in cles or range(K.N_ANON)]
    if quoi == 'proces':
        for k in cles or K.P_:
            ag, b = K.P_[k]; d = K.alea(250 + list(K.P_).index(k), b); d['age'] = ag; e = dict(d); e.update(age=min(1.05, ag + .2), gris=min(.97, d['gris'] + .35), gras=-.9, coiffe=None, barbe={'courte': 'pleine', 'naissante': 'courte', 'pointue': 'longue'}.get(d['barbe'], 'longue'), cheveux={'ras': 'court', 'tonsure': 'court', 'court': 'boucle'}.get(d['cheveux'], d['cheveux'])); ecrire('p_' + k, [frere(sc, d), frere(sc, e)])
