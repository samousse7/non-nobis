// Le reste de l'Europe : quatre provinces de l'Ordre, chacune avec un maître qui agit seul et un intérêt différent.
// Le joueur choisit l'homme et la consigne. Il ne bâtit pas maison par maison.
import * as M from "./moteur.js";
import { ROYAUMES, T, enProv, aVille, laVille, deVille } from "./donnees.js";

const borne = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
export const REGIONS = {
  angleterre: { n: "Angleterre", titre: "Maître d'Angleterre", en: "en Angleterre", r: "angleterre", tot: T(1128), cout: 45, rel: -5, k: "A", p: ["lon", "win", "exe", "mer", "nrw", "yor", "dur"], sp: { id: "special", n: "Vendre la laine", d: "Les revenus doublent presque. Le roi compte les sacs, et son envie monte." }, atout: "La laine des Cotswolds et un roi qui a toujours besoin d'argent." },
  iberie: { n: "Espagne et Portugal", titre: "Maître en Espagne", en: "en Espagne", r: "barcelone", tot: T(1130), cout: 50, rel: 0, k: "G", p: ["bar", "ara", "sar2", "nav", "cas", "leo", "galc", "por", "tol", "ler", "vlc", "lis", "alg", "mur", "bad", "cor2", "sev", "gre", "baL"], sp: { id: "special", n: "Tenir la frontière", d: "Le maître se bat. Quand la frontière cède, une ville change de main et reçoit un château du Temple." }, atout: "Une seconde guerre, à deux semaines de cheval de Barcelone." },
  italie: { n: "Italie", titre: "Maître en Italie", en: "en Italie", r: "pape", tot: T(1131), cout: 60, rel: 0, k: "D", p: ["gen", "pie", "lom", "ven", "vro", "rom", "tos", "pis", "spo", "rme", "cap", "pou", "cal", "sic"], sp: { id: "special", n: "Armer des nefs", d: "Les passages ne coûtent plus d'ordre et le risque de naufrage tombe de moitié." }, atout: "Des ports, des banquiers et Rome à portée de voix." },
  empire: { n: "Pays d'Empire", titre: "Maître en Allemagne", en: "dans l'Empire", r: "empire", tot: T(1134), cout: 55, rel: -5, k: "D", p: ["bra", "hol", "lie", "col", "wes", "bruc", "brm", "thu", "mis", "fra", "may", "sou", "als", "bav", "aut", "boh", "jur", "zur"], sp: { id: "special", n: "Lever des hommes", d: "Beaucoup de chevaliers et de sergents, peu d'or." }, atout: "Des familles nombreuses et des cadets sans terre." },
};
export const REGDE = {}; for (const k in REGIONS) for (const p of REGIONS[k].p) REGDE[p] = k;
export const CONSIGNES = { queter: { n: "Quêter", d: "Envoie presque tout l'or au trésor d'Occident." }, batir: { n: "Bâtir", d: "Garde l'or et fonde des maisons, une par une." } };
export const estEu = i => !!REGDE[i];
export const ouverte = (S, k) => !!S.regions?.[k];
export const maisonsR = (S, k) => REGIONS[k].p.filter(i => S.prov[i]?.maison);
export const maitreR = (S, k) => { const f = S.freres[S.regions?.[k]?.m]; return f && M.valide(S, f) && !(f.route > S.tour) ? f : null; };
const MAURES = ["almoravides"]; const chretien = r => !MAURES.includes(r) && r !== "temple";
export const nbOuvertes = S => Object.keys(S.regions || {}).length;
export function blocage(S, k) { const R = REGIONS[k]; if (!S.priv.regle) return "Il faut d'abord une Règle, obtenue à Rome."; if (S.tour < R.tot) return `Trop tôt : personne n'y connaît l'Ordre avant ${M.annee(S, R.tot)}.`; if (R.r === "pape" ? S.faveur < 25 : (S.rel[R.r] || 0) < R.rel) return R.r === "pape" ? "Il faut 25 de faveur à Rome." : `Relation insuffisante avec ${M.souverain(S, R.r)} : ${Math.round(S.rel[R.r] || 0)} sur ${R.rel}.`; if (!M.repOccident(S)) return "Il faut le Maître ou un précepteur en Occident."; return null; }

export const revenuBrut = (S, k) => maisonsR(S, k).reduce((a, i) => a + M.PROV[i].w * [0, .95, 1.7, 2.5][S.prov[i].maison.niv], 0) * (.5 + S.prestige / 130);
export function revenuRegion(S, k) { // ce que la province envoie au trésor d'Occident chaque saison
  const g = S.regions?.[k]; if (!g || g.gel > S.tour) return 0; const f = maitreR(S, k); let v = revenuBrut(S, k) * (f ? 1 + (M.val(f, "A") - 3) * .05 : .5) * (f && f.loy < 35 ? .5 : 1); if (g.cons === "special") v *= { angleterre: 1.75, iberie: .3, italie: .55, empire: .3 }[k]; return v * (g.cons === "batir" ? .15 : .75);
}
export const italieArmee = S => S.regions?.italie?.cons === "special" && !!maitreR(S, "italie") && maisonsR(S, "italie").length > 0;
export function coutR(S, k) { return Math.round(26 + maisonsR(S, k).length * 13); }
const PORTE = { angleterre: "lon", iberie: "bar", italie: "gen", empire: "lie" };
function prochaine(S, k) { const L = REGIONS[k].p.filter(i => S.prov[i] && !S.prov[i].maison && chretien(S.prov[i].r)); return L.sort((a, b) => note(S, b) - note(S, a))[0] || null; }
const note = (S, i) => M.PROV[i].w + (M.PROV[i].vois.some(v => S.prov[v]?.maison) ? 3 : 0) + (i === PORTE[REGDE[i]] ? 4 : 0);

export const ACTIONS_P = {
  ouvrirRegion(S, k, id) {
    const R = REGIONS[k], b = blocage(S, k); if (b) return M.non(b); if (S.ordres < 1) return M.non("Plus d'ordre cette saison."); if (S.or.oc < R.cout) return M.non(`Il faut ${R.cout} besants en Occident.`); const f = S.freres[id]; if (!f) return M.non("Choisissez un frère."); S.ordres--; S.or.oc -= R.cout;
    (S.regions ||= {})[k] = { t: S.tour, m: null, cons: "batir", or: 10, front: 0 }; const i = PORTE[k]; if (S.prov[i] && chretien(S.prov[i].r)) S.prov[i].maison = { niv: 1, ch: 0, se: 0, cmd: null }; envoyer(S, k, id); M.appliquer(S, { prestige: 3 }); M.noter(S, `L'Ordre s'installe ${R.en}. ${f.nom} en est le premier maître.`, "bon"); M.ouvrirCodex(S, "maitresprov"); return M.oui(`${f.nom} part s'installer ${aVille(M.PROV[i].ville)}.`);
  },
  maitreRegion(S, k, id) { if (!S.regions?.[k]) return M.non("Province fermée."); if (id && S.freres[id]?.id === S.maitre) return M.non("Le Maître a déjà sa charge."); const a = S.freres[S.regions[k].m]; if (a && a.id !== id) a.loy = borne(a.loy - 10); if (!id) { S.regions[k].m = null; return M.oui("Charge vacante. La province vit au ralenti."); } envoyer(S, k, id); return M.oui(`${S.freres[id].nom} prend la charge.`); },
  consigne(S, k, c) { S.regions[k].cons = c; return M.oui(c === "special" ? REGIONS[k].sp.n + "." : CONSIGNES[c].n + "."); },
};
function envoyer(S, k, id) { M.libererPoste(S, id); const f = S.freres[id]; S.regions[k].m = id; f.loy = borne(f.loy + 6); f.route = S.tour + 1; f.lieu = "oc"; }

function resistance(S) { const a = M.annee(S); return a < 1147 ? 5.5 : a < 1157 ? 5 : a < 1172 ? 8 : a < 1213 ? 10.5 : a < 1249 ? 8 : 13; } // l'arrivée des Almohades durcit la frontière
export function pousseeR(S) { const g = S.regions?.iberie, f = maitreR(S, "iberie"); if (!g) return 0; return g.cons === "special" ? (f ? M.val(f, "G") * .85 + M.niveau(f) * .35 : 1) + maisonsR(S, "iberie").length * .75 + (g.renfort || 0) - resistance(S) : (f ? M.val(f, "G") * .3 : 0) + maisonsR(S, "iberie").length * .2 - resistance(S) * .62; }
function frontiere(S, g) {
  g.front = borne((g.front || 0) + pousseeR(S) * M.entre(S, .6, 1.4), -100, 100); if (g.renfort) g.renfort = Math.max(0, g.renfort - 1);
  if (g.front >= 100) { const L = REGIONS.iberie.p.filter(i => MAURES.includes(S.prov[i]?.r) && M.PROV[i].vois.some(v => S.prov[v] && chretien(S.prov[v].r) && REGDE[v] === "iberie")); g.front = 25; if (!L.length) return; const f = maitreR(S, "iberie"); if (f && !S.vite && S.pref !== "aucune" && !S.attente.length) { S.front = M.tire(S, L); M.declencher(S, "frontiere", { p: S.front }); } else prendreFront(S, M.tire(S, L)); }
  else if (g.front <= -100) { g.front = -30; const L = maisonsR(S, "iberie").filter(i => M.PROV[i].vois.some(v => MAURES.includes(S.prov[v]?.r))); if (!L.length) return; const p = M.tire(S, L); if (S.prov[p].maison.niv > 1) { S.prov[p].maison.niv--; M.noter(S, `La frontière d'Espagne recule. Le château ${deVille(M.PROV[p].ville)} est entamé.`, "mauvais"); } else { S.prov[p].maison = null; M.noter(S, `La maison ${deVille(M.PROV[p].ville)} est perdue face aux Almohades.`, "mauvais"); } M.appliquer(S, { prestige: -2 }); }
}
export function prendreFront(S, p) { const v = M.PROV[p].vois.map(x => S.prov[x]?.r).find(r => r && chretien(r) && ROYAUMES[r] && r !== "hammadides") || "leon"; S.prov[p].r = v; S.prov[p].maison = { niv: 2, ch: 0, se: 0, cmd: null }; M.appliquer(S, { prestige: 6, faveur: 4, oc: 30, rel: { [v]: 12 } }); M.noter(S, `${M.PROV[p].ville} est prise avec l'aide du Temple.`, "bon"); if (!S.vite) S.file.push({ type: "rapport", titre: `${M.PROV[p].ville} change de mains`, img: "tour", ton: "bon", txt: `${M.souverain(S, v) || ROYAUMES[v].nom} entre dans la ville. Les frères y reçoivent un château et la garde de la frontière.` }); }

export function majRegions(S) {
  for (const k in S.regions || {}) {
    const g = S.regions[k], R = REGIONS[k], f = maitreR(S, k), an = M.annee(S); if (g.m && !S.freres[g.m]?.vif) g.m = null; if (g.gel > S.tour) continue; const brut = revenuBrut(S, k) * (f ? 1 + (M.val(f, "A") - 3) * .05 : .5), mul = g.cons === "special" ? { angleterre: 1.75, iberie: .3, italie: .55, empire: .3 }[k] : 1; g.or += brut * mul * (g.cons === "batir" ? .85 : .25) * (f && f.loy < 35 ? .5 : 1) * .8;
    if (f && g.or >= coutR(S, k) && M.saison(S) !== 3) { const p = prochaine(S, k), up = maisonsR(S, k).filter(i => S.prov[i].maison.niv < 3); if (p && (g.cons === "batir" || g.or > coutR(S, k) * 1.6)) { g.or -= coutR(S, k); S.prov[p].maison = { niv: 1, ch: 0, se: 0, cmd: null }; M.noter(S, `${f.nom} fonde une maison ${enProv(M.PROV[p])}.`, "bon"); } else if (!p && up.length && g.cons === "batir" && g.or > coutR(S, k) * 1.5) { const u = M.tire(S, up); g.or -= coutR(S, k) * 1.5; S.prov[u].maison.niv++; M.noter(S, `${f.nom} agrandit la maison ${deVille(M.PROV[u].ville)}.`, "bon"); } }
    g.or = Math.min(g.or, 400); const n = maisonsR(S, k).length;
    if (k === "iberie") frontiere(S, g); if (f && g.cons === "special") { if (k === "angleterre") { S.envie.angleterre = borne((S.envie.angleterre || 0) + .7); S.rel.flandre = M.borneR((S.rel.flandre || 0) + .15); } if (k === "empire") { S.frac.ch += n * .11 * (1 + M.val(f, "D") * .05) * (S.prestige / 50); S.frac.se += n * .26 * (S.prestige / 50); if (S.flags.schisme && an < 1177) S.faveur = Math.max(0, S.faveur - .22); } if (k === "iberie") S.frac.ch += n * .03; if (k === "italie") S.faveur = Math.min(100, S.faveur + n * .035); }
    if (f && f.loy < 34 && S.tour - (g.fronde || -99) > 16 && M.rnd(S) < .22 && !S.file.some(x => x.type === "evt")) { g.fronde = S.tour; M.declencher(S, "chezlui", { k, f: f.id }); }
  }
}
