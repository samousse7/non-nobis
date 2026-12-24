// Déléguer la routine : chaque officier emploie, à la fin de la saison, les ordres que le Maître n'a pas donnés.
// Il ne s'occupe que de son domaine. Sièges, prêts, alliances, élections et grandes scènes restent au joueur.
import * as M from "./moteur.js";
import { PRIVILEGES, DOCTRINES, OFFICES, deVille, laVille, aVille, enProv } from "./donnees.js";
import { siecle } from "./siecle.js";

export const DOMAINES = {
  marechal: { n: "Le maréchal", d: "Secourt les maisons menacées, recrute des sergents, équilibre les garnisons.", k: "G" },
  tresorier: { n: "Le commandeur de la terre", d: "Fait passer l'or et les hommes en Orient, et garde la réserve que vous fixez.", k: "A" },
  precepteur: { n: "Le précepteur de France", d: "Quête, fonde et agrandit les maisons d'Occident, plaide à Rome.", k: "D" },
  senechal: { n: "Le sénéchal", d: "Fonde et agrandit en Orient, entretient l'amitié des rois.", k: "D" },
};
export const RESERVES = [[30, "Mince"], [80, "Prudente"], [180, "Large"]];
export const actif = S => !!S.delegue && Object.keys(DOMAINES).some(k => S.delegue[k]);
export const reserve = S => S.delegue?.reserve ?? 80;
export function tout(S, oui) { S.delegue = oui ? { marechal: 1, tresorier: 1, precepteur: 1, senechal: 1, pourvoir: 1, reserve: S.delegue?.reserve ?? 80 } : null; }
export function regler(S, k) { S.delegue ||= { reserve: 80 }; S.delegue[k] = S.delegue[k] ? 0 : 1; if (!actif(S) && !S.delegue.pourvoir) S.delegue = null; }
const nomP = i => M.PROV[i].ville || M.PROV[i].nom;

function pourvoir(S, dire) { // les charges vacantes vont au plus capable, sauf si le Maître a nommé quelqu'un
  if (S.tour < 2) return; const L = M.vivants(S).filter(f => M.valide(S, f) && f.id !== S.maitre && !M.posteDe(S, f.id)); if (!S.offices.precepteur && M.saison(S) === 3) return;
  for (const [o, k] of [["precepteur", "D"], ["marechal", "G"], ["tresorier", "A"], ["senechal", "D"], ["procureur", "D"]]) { if (S.offices[o] || !L.length) continue; const f = L.sort((a, b) => M.val(b, k) - M.val(a, k)).shift(); if (M.nommer(S, o, f.id)?.ok) dire("chapitre", `${f.nom} devient ${OFFICES[o].n.charAt(0).toLowerCase() + OFFICES[o].n.slice(1)}.`); }
  for (const k in S.regions) if (!S.regions[k].m && L.length) { const f = L.shift(); if (M.ACTIONS.maitreRegion(S, k, f.id)?.ok) dire("chapitre", `${f.nom} prend la tête de la province.`); }
}
function secours(S, m, dire) { // de quoi faire basculer la menace, sans vider les autres maisons
  const R = M.rapport(S, m); if (m.secours || R.d >= R.a * 1.15) return false; const pr = {}; let s = 0; const besoin = R.a * 1.2 - R.d, L = M.maisons(S, M.estOr).filter(p => p !== m.cible && !S.menaces.some(x => x.cible === p)).sort((a, b) => S.prov[b].maison.ch - S.prov[a].maison.ch);
  for (const p of L) { if (s >= besoin) break; const h = S.prov[p].maison, ch = Math.floor(h.ch * .55), se = Math.floor(h.se * .55); if (!ch && !se) continue; pr[p] = [ch, se]; s += M.valeur(ch, se); } if (s < 2 || R.d + s < R.a * .8) return false; const r = M.ACTIONS.secourir(S, m.id, pr); if (r?.ok) dire("marechal", `Des renforts partent vers ${laVille(nomP(m.cible))}.`); return r?.ok;
}
const TACHES = {
  marechal(S, dire) {
    for (const d in DOCTRINES) if (S.xpGuerre >= DOCTRINES[d].c && !M.doc(S, d)) { const r = M.ACTIONS.doctrine(S, d, DOCTRINES); if (r?.ok) dire("marechal", `Nouvelle doctrine : ${DOCTRINES[d].n}.`); }
    const T = [...S.menaces].filter(m => S.prov[m.cible].maison || m.type === "campagne").sort((a, b) => b.force - a.force); for (const m of T) if (S.ordres > 0) secours(S, m, dire);
    const L = M.maisons(S, M.estOr).filter(i => S.prov[i].maison.niv > 0); if (L.length > 1) { const P = i => (S.prov[i].maison.niv + .6) * (1 + M.voisinsHostiles(S, i).length * .5), tot = L.reduce((a, i) => a + P(i), 0), H = M.hommesOrient(S); let x = null, y = null, dx = 0, dy = 0; for (const i of L) { const e = S.prov[i].maison.ch - H.ch * P(i) / tot; if (e > dx) { dx = e; x = i; } if (e < dy) { dy = e; y = i; } } const n = Math.floor(Math.min(dx, -dy)); if (x && y && n >= 5) { const r = M.ACTIONS.deplacer(S, x, y, n, Math.min(n, Math.floor(S.prov[x].maison.se * .3))); if (r?.ok) dire("marechal", `${n} chevaliers passent ${deVille(nomP(x))} ${aVille(nomP(y))}.`); } }
    const B = M.budget(S), h = M.hommesOrient(S); if (S.ordres > 1 && B.or > 3 && S.or.or > reserve(S) + 60 && h.se < h.ch * 2.2) { const i = M.plusGrande(S), r = i && M.ACTIONS.enroler(S, i); if (r?.ok) dire("marechal", r.msg); }
  },
  tresorier(S, dire) {
    if (M.saison(S) === 3 || !M.plusGrande(S)) return; const B = M.budget(S), manque = Math.max(0, reserve(S) + Math.max(0, -B.or) * 4 - S.or.or - S.convois.reduce((a, c) => a + c.or, 0)), peut = Math.max(0, S.or.oc - Math.min(40, reserve(S) * .4)), or = Math.round(Math.min(peut, manque * 1.25)); const soutien = B.or - S.reserve.ch * .35 > -4 || S.or.oc > 160, ch = soutien ? S.reserve.ch : 0, se = soutien ? S.reserve.se : 0; if (or < 25 && ch < 6) return; if (S.regulier && M.saison(S) === 3) return;
    const r = M.ACTIONS.passage(S, { or: Math.max(0, or), ch, se, dest: M.plusGrande(S) }); if (r?.ok) dire("tresorier", `Un convoi part avec ${Math.max(0, or)} besants${ch ? ` et ${ch} chevalier${ch > 1 ? "s" : ""}` : ""}.`);
  },
  precepteur(S, dire) {
    if (!M.repOccident(S)) return; const g = Math.min(40, reserve(S) * .4); let n = 0;
    const p = PRIVILEGES.find(p => !S.priv[p.id]); // la grâce elle-même reste au joueur : c'est une scène
    while (S.ordres > 0 && n++ < 3) {
      const oc = Object.keys(S.prov).filter(M.estOc), f = oc.filter(i => !S.prov[i].maison && M.accueil(S, i).v >= M.SEUIL[1] && S.or.oc >= M.coutMaison(i, 1, S) + g).sort((a, b) => M.PROV[b].w - M.PROV[a].w)[0]; if (f && M.ACTIONS.fonder(S, f)?.ok) { dire("precepteur", `Une maison est fondée ${aVille(nomP(f))}.`); continue; }
      const u = oc.filter(i => S.prov[i].maison && !S.prov[i].maison.chantier && S.prov[i].maison.niv < 3 && M.accueil(S, i).v >= M.SEUIL[S.prov[i].maison.niv + 1] && S.or.oc >= M.coutMaison(i, S.prov[i].maison.niv + 1, S) + g + 30).sort((a, b) => S.prov[a].maison.niv - S.prov[b].maison.niv || M.PROV[b].w - M.PROV[a].w)[0]; if (u && M.ACTIONS.agrandir(S, u)?.ok) { dire("precepteur", `On agrandit la maison ${deVille(nomP(u))}.`); continue; }
      if (p && S.faveur < p.f && S.flags.rome !== S.tour && S.or.oc >= 20 + g * .5 && S.ordres > 1) { const r = M.ACTIONS.rome(S); if (r?.ok) { dire("precepteur", r.msg); continue; } }
      const q = oc.filter(i => !S.prov[i].maison && S.prov[i].quete !== S.tour).sort((a, b) => M.accueil(S, b).v + M.PROV[b].w * 3 - M.accueil(S, a).v - M.PROV[a].w * 3)[0]; if (q) { const r = M.ACTIONS.quete(S, q); if (r?.ok) { dire("precepteur", r.msg); continue; } } break;
    }
  },
  senechal(S, dire) {
    const B = M.budget(S), sain = B.or + (S.regulier || S.delegue.tresorier ? B.oc * .6 : 0) > 4; if (S.ordres > 0 && sain) {
      const f = Object.keys(S.prov).filter(i => M.estOr(i) && M.ami(S.prov[i].r) && !S.prov[i].maison && !S.menaces.some(m => m.cible === i) && M.accueil(S, i).v >= M.SEUIL_OR[1] && S.or.or >= M.coutMaison(i, 1, S) + reserve(S)).sort((a, b) => M.PROV[b].w - M.PROV[a].w)[0]; if (f && M.hommesOrient(S).ch > 7 * M.maisons(S, M.estOr).length && M.ACTIONS.fonder(S, f)?.ok) { dire("senechal", `Une maison est fondée ${aVille(nomP(f))}.`); return; }
      const u = M.maisons(S, M.estOr).filter(i => !S.prov[i].maison.chantier && S.prov[i].maison.niv < 3 && M.accueil(S, i).v >= M.SEUIL_OR[S.prov[i].maison.niv + 1] && S.or.or >= M.coutMaison(i, S.prov[i].maison.niv + 1, S) + reserve(S)).sort((a, b) => S.prov[a].maison.niv - S.prov[b].maison.niv)[0]; if (u && M.ACTIONS.agrandir(S, u)?.ok) { dire("senechal", `Des travaux commencent ${aVille(nomP(u))}.`); return; }
    }
    if (S.ordres > 1 && S.or.or > reserve(S) + 30) for (const r of ["jerusalem", "tripoli", "antioche"]) if (Object.values(S.prov).some(p => p.r === r) && (S.rel[r] ?? 0) < 15) { const x = M.ACTIONS.negocier(S, r); if (x?.ok) { dire("senechal", x.msg); return; } }
  },
};
export function agir(S) { // appelé au tout début de la fin de saison
  if (!actif(S) || S.fini || S.proces) return; const L = [], dire = (o, txt) => L.push({ o, txt }); if (S.delegue.pourvoir) pourvoir(S, dire);
  for (const k of ["marechal", "tresorier", "precepteur", "senechal"]) if (S.delegue[k] && !S.file.length) { const f = k === "precepteur" ? M.repOccident(S) : M.officier(S, k) || (S.lieu === "or" && k !== "tresorier" ? M.maitre(S) : null); if (f) TACHES[k](S, dire); }
  if (L.length) S.compte = { t: S.tour, L: L.slice(0, 9) }; else if (S.compte && S.tour - S.compte.t > 3) delete S.compte;
}
export function vacants(S) { return Object.keys(DOMAINES).filter(k => S.delegue?.[k] && !(k === "precepteur" ? M.repOccident(S) : M.officier(S, k))); }
