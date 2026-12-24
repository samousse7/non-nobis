"""Prépare la version sans connexion : polices sur place, liste des fichiers et empreintes. python fabrique.py depot [node_modules/@fontsource]
Après une retouche dans le dépôt : python3 atelier/enligne/fabrique.py ."""
import sys, os, re, json, hashlib, shutil
D = os.path.abspath(sys.argv[1]); F = sys.argv[2] if len(sys.argv) > 2 else None; ICI = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{D}/polices', exist_ok=True); css = []
for fam, d, var in () if not F else (('Grenze', 'grenze', ('400-normal', '400-italic', '500-normal', '600-normal', '700-normal')), ('Grenze Gotisch', 'grenze-gotisch', ('400-normal', '500-normal', '600-normal'))):
    for v in var:
        w, s = v.split('-')
        for sous, u in (('latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'), ('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')):
            n = f'{d}-{sous}-{v}.woff2'; shutil.copy(f'{F}/{d}/files/{n}', f'{D}/polices/{n}'); css.append(f"@font-face{{font-family:'{fam}';font-style:{s};font-weight:{w};font-display:swap;src:url({n}) format('woff2');unicode-range:{u}}}")
if F: open(f'{D}/polices/polices.css', 'w').write('\n'.join(css) + '\n'); shutil.copy(f'{F}/grenze/LICENSE', f'{D}/polices/LICENSE.txt')
shutil.copy(f'{ICI}/horsligne.js', f'{D}/js/horsligne.js')
p = f'{D}/index.html'; t = open(p).read()
if 'horsligne.js' not in t:
    t, n = re.subn(r'<link[^>]*fonts\.googleapis[^>]*>', '<link rel="stylesheet" href="polices/polices.css">', t); assert n == 1; a = '<script type="module" src="js/interface.js"></script>'; assert t.count(a) == 1; t = t.replace(a, '<script type="module" src="js/horsligne.js"></script>\n' + a); open(p, 'w').write(t)
L = {}
for r, ds, fs in os.walk(D):
    ds[:] = sorted(d for d in ds if d not in ('.git', 'atelier'))
    for f in sorted(fs):
        q = os.path.relpath(os.path.join(r, f), D).replace(os.sep, '/')
        if q in ('sw.js', 'README.md', 'package.json', '.nojekyll', 'polices/LICENSE.txt'): continue
        b = open(os.path.join(D, q), 'rb').read(); L[q] = [hashlib.sha256(b).hexdigest()[:16], len(b)]
coeur = [q for q in L if q.startswith(('js/', 'css/', 'data/', 'polices/')) or q in ('index.html', 'app.webmanifest', 'img/icone.png')]; mo = round(sum(v[1] for v in L.values()) / 1e6)
s = open(f'{ICI}/sw.modele.js').read().replace('/*FICHIERS*/{}', json.dumps(L, separators=(',', ':'))).replace('/*COEUR*/[]', json.dumps(coeur, separators=(',', ':'))).replace('/*MO*/0', str(mo)); open(f'{D}/sw.js', 'w').write(s); print(f'{len(L)} fichiers, {mo} Mo, dont {len(coeur)} tout de suite ({sum(L[q][1] for q in coeur) / 1e6:.1f} Mo)')
