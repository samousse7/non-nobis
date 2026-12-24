"""Écrit js/visages-donnees.js : les traits de chaque visage, pour les retrouver sur le champ de bataille. python3 fiches.py"""
import os, json, casting as K
def fiche(L):  # teint, poil, coiffe, puis par âge : barbe et gris
    d = L[0]; return [d['teint'], d['poil'], d['coiffe'] or 0, [[e['barbe'], round(float(e['gris']), 2)] for e in L]]
A = [fiche([K.age(K.alea(i), a) for a in range(3)]) for i in range(K.N_ANON)]; F = {f'a_{i}': x for i, x in enumerate(A)}
for i, k in enumerate(K.H): F['n_' + k] = fiche([K.age(K.alea(200 + i, K.H[k]), a) for a in range(3)])
for i, k in enumerate(K.P_):
    ag, b = K.P_[k]; d = K.alea(250 + i, b); e = dict(d); e['gris'] = min(.97, d['gris'] + .35); d['gris'] = d['gris']; e['barbe'] = {'courte': 'pleine', 'naissante': 'courte', 'pointue': 'longue'}.get(d['barbe'], 'longue'); e['coiffe'] = None; F['p_' + k] = fiche([d, e])
txt = '// Les traits de chaque visage : teint, poil, coiffe, puis barbe et gris à chaque âge. Écrit par blender/fiches.py.\nexport const TRAITSV = ' + json.dumps(F, separators=(',', ':'), ensure_ascii=False) + ';\nexport const NANON = ' + str(K.N_ANON) + ';\nexport const PRINCES = ' + json.dumps(list(K.R) , separators=(',', ':')) + ';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..','..', 'js', 'visages-donnees.js'), 'w').write(txt); print(len(txt), F['n_payns'], F['p_molay'], F['a_3'])
