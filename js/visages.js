// Qui a quelle tête : les bustes tirés de Blender, à l'âge du moment. Les traits sont inventés, les noms ne le sont pas tous.
import { HISTORIQUES, FONDATEURS } from "./donnees.js";
import { TRAITSV, NANON, PRINCES } from "./visages-donnees.js";
const FOND = ["payns", "saintomer", "montdidier", "archambaud", "montbard", "bisol", "roland", "gondemare", "godefroy"]; let parNom = null;
function noms() { if (parNom) return parNom; const N = {}; FONDATEURS.forEach((d, i) => { N[d[0]] = "n_" + FOND[i]; }); for (const k in HISTORIQUES) { const c = k.startsWith("p_") ? k : "n_" + k; if (TRAITSV[c]) N[HISTORIQUES[k][0]] = c; } return parNom = N; }
const melange = n => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; return (Math.imul(n, 0xc2b2ae35) ^ n >>> 16) >>> 0; };
// un visage libre, si possible, parmi les frères vivants ; n'use pas le hasard de la partie
export function attribuer(S, f) {
  const d = f.nom === "Jacques de Molay" && !S.proces ? "n_molay" : noms()[f.nom]; if (d && (f.hist || f.cle)) return f.vis = d; const pris = new Set(Object.values(S.freres).filter(g => g !== f && g.vif && g.vis).map(g => g.vis)), i0 = melange(f.seed) % NANON; for (let i = 0; i < NANON; i++) { const c = "a_" + (i0 + i * 5) % NANON; if (!pris.has(c)) return f.vis = c; } return f.vis = "a_" + i0;
}
export const visage = (S, f) => f.vis && TRAITSV[f.vis] ? f.vis : attribuer(S, f);
export function colonne(S, f) { const v = visage(S, f); if (v.startsWith("p_")) return ["pris", "mort"].includes(S.proces?.F[f.id]?.etat) ? 1 : 0; const an = 1119 + (f.vif ? S.tour : f.mort || 0) / 4 - f.ne; return an < 36 ? 0 : an < 54 ? 1 : 2; }
export function habit(S, f) { if (S.proces?.F[f.id]?.etat === "pris") return "prison"; if (f.cle === "provins" || f.cle === "bologne") return "chapelain"; if (S.priv.christ) return "christ"; return S.priv.croix || S.proces || f.vis?.startsWith("p_") ? "croix" : S.priv.regle ? "regle" : "sec" + f.seed % 3; }
export function prince(S, R) { const an = 1119 + S.tour / 4 - R.ne; if (PRINCES.includes(R.id)) return ["r_" + R.id, an > 54 ? 1 : 0, 2]; const ro = String(R.id).split(":")[1] || R.r; return [`r_${["fatimides", "damas", "alep", "mossoul", "ayyoub"].includes(ro) ? ro : "damas"}_${ro === "fatimides" && R.v?.[0] !== "casque" ? "turban" : R.v?.[0] || "turban"}_${melange(R.seed) % 2}`, 0, 1]; }

// ---------- sur le champ de bataille ----------
const PEAU = { clair: "#ffffff", rose: "#fff1ea", hale: "#efd6c2", mat: "#dbbda8" }, POIL = { noir: [51, 43, 43], brun: [107, 74, 51], chatain: [158, 112, 71], clair: [204, 158, 102], blond: [242, 199, 128], roux: [217, 107, 51], gris: [191, 189, 189] };
const BARBE = { naissante: "b1", courte: "b1", pleine: "b2", collier: "b2", longue: "b3", fourchue: "b3", pointue: "b2" }, CASQUES = ["nasal", "calotte", "nasal", "chapel"];
// l'allure d'un combattant : teint, casque, barbe, couleur du poil
export function allure(S, f, u) {
  let v, c; if (f) { v = visage(S, f); c = colonne(S, f); } else { v = "a_" + melange((u?.id ? String(u.id).split("").reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7) : 3) + 11) % NANON; c = 1; }
  const [teint, poil, coiffe, ages] = TRAITSV[v], [b, g] = ages[Math.min(c, ages.length - 1)], p = POIL[poil] || POIL.brun, q = p.map((x, i) => Math.round(x + ([232, 230, 228][i] - x) * Math.min(1, g * 1.02)));
  return { cle: v + c, peau: PEAU[teint] || "#ffffff", casque: coiffe === "camail" ? "camail" : CASQUES[melange(v.split("").reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 5)) % 4], barbe: BARBE[b] || null, poil: `rgb(${q})` };
}
