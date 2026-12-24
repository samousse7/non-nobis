"""L'icône de l'écran d'accueil : python icone.py → img/icone.png"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import visage as V, casting as K, modele, cv2, numpy as np; from visage import *
modele.M[:] = [Matrix.Identity(4)]; R = 512; sc = studio(R, 90); habit('croix'); d = K.age(K.alea(200 + list(K.H).index('payns'), K.H['payns']), 1); tete(d, Matrix.Rotation(math.radians(d['tourne']), 4, 'Z') @ Matrix.Rotation(math.radians(3), 4, 'X')); sc.render.filepath = '/tmp/spr/icone.png'; bpy.ops.render.render(write_still=True); im = cv2.imread('/tmp/spr/icone.png', -1).astype(np.float32)
f = np.zeros((R * 2, R * 2, 3), np.uint8); f[:] = (110, 47, 21); n = (22, 13, 15); c = R; P = [(c + int(1.6 * R * np.cos(a)), c + int(1.6 * R * np.sin(a))) for a in np.linspace(0, 2 * np.pi, 13) + np.pi / 12]
for i, k in enumerate(((160, 72, 36), (134, 58, 23), (87, 207, 242), (134, 58, 23)) * 3): cv2.fillPoly(f, [np.array([(c, c - 60), P[i], P[i + 1]])], k, cv2.LINE_AA)
for q in P[:-1]: cv2.line(f, (c, c - 60), q, n, 12, cv2.LINE_AA)
f = cv2.resize(f, (R, R), interpolation=cv2.INTER_AREA).astype(np.float32); a = im[..., 3:] / 255; cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..','..', 'img', 'icone.png'), (im[..., :3] * a + f * (1 - a)).clip(0, 255).astype(np.uint8))
