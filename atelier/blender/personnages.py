"""Les personnages des récits (cathares, La Rochelle, l'ouest, le Razès) : python personnages.py [clés] → img/v/q_*.webp"""
import sys, os, time, cv2; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import visage as V, casting as K, modele; from visage import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..','..', 'img', 'v'); modele.M[:] = [Matrix.Identity(4)]; TMP = f'/tmp/spr/q{os.getpid()}.png'; T0 = time.time()
NOIR = ('#24222b', '#1c1a22', '#2a2831'); BLANC = ('#e6e2d6', '#dcd7c8', '#e6e2d6'); PRECH = ('#e9e5da', '#26242c', '#26242c'); MINEUR = ('#7a7266', '#6a6257', '#7a7266')
# clé : (vêtement : tunique, manteau, capuchon), traits
Q = {
 'montfort': (('#9a2432', '#5b6070', '#8d95a6'), dict(age=.5, barbe='courte', poil='brun', gris=.2, cheveux='court', coiffe='camail', yeux='gris', teint='rose', formes={'chin/chin-width-incr': .7, 'eyebrows/eyebrows-angle-down': .7})),
 'amaury': (BLANC, dict(age=.75, barbe='rasee', gris=.7, cheveux='tonsure', yeux='gris', gras=-.5, formes={'nose/nose-hump-incr': .9})),
 'dominique': (PRECH, dict(age=.4, barbe='courte', poil='clair', cheveux='tonsure', yeux='bleu', gras=-.4)),
 'raimond': (('#a32636', '#6b1f3a', '#d8a53c'), dict(age=.78, barbe='pleine', gris=.75, cheveux='court', yeux='brun', teint='hale', gras=.4)),
 'trencavel': (('#4c6fb0', '#2f3f6a', '#d8d2c0'), dict(age=.05, barbe='naissante', poil='brun', cheveux='long', yeux='brun', teint='hale')),
 'esclarmonde': (NOIR, dict(femme=1, age=.62, barbe='rasee', poil='gris', gris=.6, cheveux='aucun', coiffe='voile:#efe9dc', yeux='gris')),
 'guilhabert': (NOIR, dict(age=.92, barbe='longue', gris=.95, cheveux='chauve', yeux='bleu', gras=-.7)),
 'marty': (NOIR, dict(age=.65, barbe='pleine', poil='brun', gris=.55, cheveux='court', yeux='brun', teint='hale', gras=-.4)),
 'mirepoix': (('#7c3b2a', '#4a4038', '#8d95a6'), dict(age=.4, barbe='pointue', poil='noir', cheveux='court', coiffe='camail', yeux='brun', teint='hale')),
 'fenouillet': (('#e9e8e2', '#f3f2ee', '#8d95a6'), dict(age=1.0, barbe='longue', gris=.95, cheveux='court', yeux='noisette', teint='hale', gras=-.8)),
 'guiraude': (('#2f6a4c', '#8a3a2c', '#d9c9a4'), dict(femme=1, age=.35, barbe='rasee', poil='brun', cheveux='aucun', coiffe='voile:#e8dcc0', yeux='brun', teint='hale')),
 'autier': (('#5d5243', '#4b5a48', '#6a4a36'), dict(age=.95, barbe='courte', gris=.9, cheveux='court', recul=.4, yeux='bleu', teint='rose')),
 'ablis': (PRECH, dict(age=.6, barbe='rasee', poil='noir', gris=.4, cheveux='tonsure', yeux='gris', gras=-.8, formes={'head/head-rectangular': .8, 'nose/nose-scale-vert-incr': .5})),
 'delicieux': (MINEUR, dict(age=.55, barbe='pleine', poil='roux', gris=.3, cheveux='tonsure', yeux='vert', teint='rose', gras=.3)),
 'nourrice': (('#7b6a58', '#5e5148', '#8a7a64'), dict(femme=1, age=1.05, barbe='rasee', gris=.95, cheveux='aucun', coiffe='voile:#c9b897', yeux='brun', teint='hale')),
 'berger': (('#a08a64', '#6d5a40', '#8b6b4e'), dict(age=.12, barbe='naissante', poil='chatain', cheveux='boucle', yeux='noisette', teint='mat')),
 'notaire': (('#4a3d5c', '#38304a', '#6b5a86'), dict(age=.6, barbe='rasee', gris=.4, poil='brun', cheveux='court', coiffe='cale', yeux='brun', gras=.6)),
 'voisins': (('#b3872e', '#6b4a28', '#d9c9a4'), dict(age=.45, barbe='courte', poil='blond', cheveux='court', yeux='bleu', teint='rose')),
 'cure': (('#3a3532', '#40403c', '#4a4744'), dict(age=.7, barbe='rasee', gris=.7, cheveux='tonsure', yeux='brun', teint='rose', gras=.7)),
 'pilote': (('#3f5b74', '#54504a', '#7a5a3a'), dict(age=.62, barbe='pleine', poil='roux', gris=.3, cheveux='court', yeux='bleu', teint='hale')),
 'norrois': (('#6b7a86', '#7a6a55', '#9a8a70'), dict(age=.5, barbe='longue', poil='blond', cheveux='long', yeux='bleu', teint='rose')),
 'maire': (('#6e2a3a', '#3c3440', '#a07a3a'), dict(age=.58, barbe='courte', poil='brun', gris=.35, cheveux='court', yeux='noisette', gras=.5)),
 'moine': (('#8a8070', '#6f675a', '#8a8070'), dict(age=.88, barbe='longue', poil='gris', gris=.9, cheveux='tonsure', yeux='vert', teint='rose', gras=-.5)),
 'denis': (('#2f5a86', '#7a2232', '#d8b45c'), dict(age=.6, barbe='pleine', poil='chatain', gris=.35, cheveux='long', yeux='bleu', teint='hale', formes={'head/head-oval': .5})),
 'jean22': (('#efe9dc', '#a3202e', '#f1ead6'), dict(age=1.05, barbe='rasee', gris=.95, cheveux='tonsure', yeux='brun', teint='clair', gras=-.8, formes={'nose/nose-hump-incr': .8})),
 'afonso': (('#8c2430', '#31415f', '#c9a24c'), dict(age=.55, barbe='fourchue', poil='brun', gris=.3, cheveux='long', yeux='brun', teint='hale', formes={'eyebrows/eyebrows-angle-down': .8})),
 'henri': (NOIR, dict(age=.52, barbe='courte', poil='noir', gris=.2, cheveux='court', yeux='gris', teint='hale', gras=-.7, formes={'head/head-rectangular': .7, 'eyebrows/eyebrows-angle-down': .5})),
 'fernando': (('#4a4038', '#5b4a3a', '#6a5a48'), dict(age=.25, barbe='naissante', poil='chatain', cheveux='court', yeux='noisette', teint='clair', gras=-.9)),
 'duarte': (('#2c4a3c', '#3a2f28', '#c9a24c'), dict(age=.42, barbe='courte', poil='brun', cheveux='court', yeux='brun', teint='clair', gras=.1)),
 'adahu': (('#e9e0c8', '#2d4166', '#e9e0c8'), dict(age=.5, barbe='courte', poil='noir', gris=.15, cheveux='aucun', coiffe='voile:#2b3b62', yeux='brun', teint='brun', sang={'caucasian': .6, 'african': .4, 'asian': 0}, gras=-.4)),
 'matelot': (('#7d4b3a', '#4e4a50', '#5b6a78'), dict(age=.35, barbe='courte', poil='noir', cheveux='court', yeux='brun', teint='mat', formes={'nose/nose-hump-incr': 1.0})),
}
if __name__ == '__main__':
    for i, k in enumerate(Q):
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        et, tr = Q[k]; sc = studio(256, 60); habit(etoffes=(etoffe(et[0], None, 40, .5), etoffe(et[1], None, 40), etoffe(et[2], None, 34, .5))); d = K.alea(400 + i, dict(coiffe=None, recul=.05)); d['formes'].update(tr.get('formes', {})); d.update({q: v for q, v in tr.items() if q != 'formes'}); T = Matrix.Rotation(math.radians(d['tourne']), 4, 'Z') @ Matrix.Rotation(math.radians(3), 4, 'X'); tete(d, T); sc.render.filepath = TMP; bpy.ops.render.render(write_still=True); cv2.imwrite(f'{OUT}/q_{k}.webp', cv2.imread(TMP, -1), [cv2.IMWRITE_WEBP_QUALITY, 86]); nettoyer(); print(k, round(time.time() - T0), flush=True)
