// L'argent prêté aux princes : une arme, puis un danger. Et le dossier de tout ce qu'on reprochera au Temple.
import * as M from "./moteur.js";
import { ROYAUMES, LATINS } from "./donnees.js";

const borne = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
export const CREANCIERS = ["roi", "champagne", "blois", "flandre", "angleterre", "anjou", "aquitaine", "bourgogne", "toulouse", "barcelone", "empire", ...LATINS];
export const GAGES = {
  parole: { n: "Sur sa parole", d: "Il apprécie. Le risque est grand.", k: 1.3, rel: .1, sur: 0 },
  chateau: { n: "Contre un château", d: "S'il ne paie pas, une maison devient vôtre.", k: 1.2, rel: .05, sur: .14 },
  joyaux: { n: "Contre ses joyaux", d: "S'il ne paie pas, vous gardez les deux tiers de la somme.", k: 1.12, rel: 0, sur: .2 },
};
export const ROIS = ["roi", "angleterre", "empire"]; // ceux qui peuvent un jour se retourner contre l'Ordre
export const du = (S, r) => S.dettes.filter(d => !r || d.r === r).reduce((a, d) => a + d.n, 0);
export const richesse = (S, r) => 60 + Object.keys(S.prov).filter(i => S.prov[i].r === r).reduce((a, i) => a + M.PROV[i].w, 0) * 11;
export const emprise = (S, r) => borne(du(S, r) / Math.min(700, richesse(S, r)) * 100);
export const envie = (S, r) => S.envie?.[r] || 0;
export const risque = (S, r, g = "parole") => borne(.42 - (S.rel[r] || 0) / 260 - S.prestige / 420 - GAGES[g].sur + emprise(S, r) / 320, .06, .7);
export const plafond = (S, r) => { const k = M.bloc(r) === "occident" ? "oc" : "or"; return Math.floor(Math.min(S.or[k], richesse(S, r) * 1.1 - du(S, r), 400) / 10) * 10; };
export function devoir(S, r, n, gage = "parole", saisons = 8) { S.dettes.push({ id: S.nd = (S.nd || 0) + 1, r, n: Math.round(n), fin: S.tour + saisons, gage }); }

// ---------- le dossier ----------
export const ACCUS = {
  secret: { n: "Des chapitres à huis clos", p: 7, d: "On ne sait pas ce qui s'y dit, donc on l'invente." },
  coffres: { n: "Des coffres fermés aux rois", p: 8, d: "Un roi a demandé à voir vos comptes. Vous avez refusé." },
  usure: { n: "De l'argent prêté à intérêt", p: 4, d: "L'Église l'interdit aux marchands. Que dire de moines ?" },
  infideles: { n: "Des amitiés chez l'infidèle", p: 6, d: "Trêves, ententes, hôtes musulmans. Certains appellent cela trahison." },
  parjure: { n: "Une trêve violée", p: 8, d: "Un serment rompu, même envers un ennemi, reste un parjure." },
  orgueil: { n: "Des villes gardées pour soi", p: 7, d: "Le vœu de pauvreté s'accommode mal d'une principauté." },
  avarice: { n: "Un marchand ruiné", p: 5, d: "Il avait confié ses économies au Temple." },
  reliques: { n: "Une fausse relique", p: 4, d: "Du bois de caisse, adoré par des pèlerins." },
  nasr: { n: "Un homme vendu à ses bourreaux", p: 9, d: "Il apprenait ses prières en latin." },
  breche: { n: "La brèche gardée pour le butin", p: 8, d: "Guillaume de Tyr l'écrit, d'autres le recopieront." },
  envoye: { n: "Un envoyé assassiné", p: 9, d: "Il avait un sauf-conduit du roi." },
  mourants: { n: "Des legs arrachés aux mourants", p: 5, d: "La famille l'a su trop tard." },
  abandon: { n: "Un roi laissé seul", p: 6, d: "L'ost l'attendait. Le Temple n'est pas venu." },
  privileges: { n: "Des privilèges sans limite", p: 6, d: "Les évêques n'ont rien oublié du concile." },
  sang: { n: "Des prisonniers mis à mort", p: 5, d: "Même vos amis ont détourné les yeux." },
  couronne: { n: "Un roi fait par l'Ordre", p: 8, d: "Une clef tournée dans un coffre, et une couronne a changé de tête." },
  hattin: { n: "Un royaume perdu par orgueil", p: 12, d: "On vous avait conseillé de rester près de l'eau." },
};
export function accuser(S, k, n = 1) { S.dossier ||= {}; const d = S.dossier[k] ||= { n: 0, t: S.tour }; d.n = Math.min(4, d.n + n); d.t = S.tour; M.ouvrirCodex(S, "dossier"); }
export const poidsAccus = (S, k) => { const d = S.dossier?.[k]; return d ? ACCUS[k].p * (1 + (d.n - 1) * .3) * (1 - Math.min(.5, (S.tour - d.t) / 130)) : 0; }; // avec le temps, on oublie un peu
export const soupcon = S => borne(Object.keys(S.dossier || {}).reduce((a, k) => a + poidsAccus(S, k), 0));
export const VERDICT = s => s < 15 ? "Presque rien. Vos ennemis devraient tout inventer." : s < 35 ? "Des murmures. Un roi pressé n'en ferait pas un procès." : s < 60 ? "Un vrai dossier. Il ne manque qu'un roi ruiné et un pape docile." : "Accablant. En 1307, il suffirait de le lire à voix haute.";

export const FAVEURS = {
  terres: { n: "Des terres et des exemptions", d: "Accueil en hausse dans toutes ses provinces", part: .4, min: 40 },
  hommes: { n: "Des chevaliers de sa maison", d: "Recrues immédiates en Occident", part: .35, min: 50 },
  croix: { n: "Qu'il vienne lui-même en Orient", d: "Son ost renforce toutes vos batailles pendant deux ans", part: 1, min: 180 },
  rome: { n: "Qu'il parle pour nous à Rome", d: "Faveur du pape", part: .3, min: 40 },
};
const paie = S => { S.ordres--; };
export const ACTIONS_D = {
  preter(S, r, n, g) {
    if (S.ordres < 1) return M.non("Plus d'ordre cette saison."); if (!S.priv.regle) return M.non("L'Ordre n'est pas encore assez établi pour prêter aux princes."); const oc = M.bloc(r) === "occident", k = oc ? "oc" : "or"; if (!(oc ? M.repOccident(S) : M.repOrient(S))) return M.non("Personne sur place pour signer."); n = Math.min(+n, plafond(S, r)); if (n < 20) return M.non("La somme est trop faible.");
    paie(S); S.or[k] -= n; const G = GAGES[g]; devoir(S, r, n * G.k, g); M.appliquer(S, { rel: { [r]: Math.round(4 + n * G.rel) } }); if (S.dettes.length > 3 || n > 200) accuser(S, "usure"); M.noter(S, `Prêt de ${n} besants à ${M.souverain(S, r) || ROYAUMES[r].nom}.`); M.ouvrirCodex(S, "banque"); return M.oui(`${M.souverain(S, r) || ROYAUMES[r].nom} devra ${Math.round(n * G.k)} besants dans deux ans.`);
  },
  faveurRoi(S, r, quoi) { // on efface une part de la dette contre un service
    const F = FAVEURS[quoi], D = du(S, r); if (S.ordres < 1) return M.non("Plus d'ordre cette saison."); if (D < F.min) return M.non(`Il faut qu'il doive au moins ${F.min} besants.`); paie(S); const x = D * F.part; let q = x; for (const d of S.dettes.filter(d => d.r === r).sort((a, b) => a.fin - b.fin)) { const p = Math.min(d.n, q); d.n = Math.round(d.n - p); q -= p; } S.dettes = S.dettes.filter(d => d.n > 1); S.envie[r] = borne(envie(S, r) - x / 12); const nom = M.souverain(S, r) || ROYAUMES[r].nom;
    if (quoi === "terres") { const v = Math.round(6 + x / 14); for (const i in S.prov) if (S.prov[i].r === r) S.prov[i].lien = Math.min(70, (S.prov[i].lien || 0) + v); M.noter(S, `${nom} accorde terres et exemptions à l'Ordre.`, "bon"); return M.oui(`Accueil +${v} dans toutes ses provinces.`); }
    if (quoi === "hommes") { const c = Math.max(1, Math.round(x / 16)), s = Math.round(x / 7); S.reserve.ch += c; S.reserve.se += s; return M.oui(`${c} chevaliers et ${s} sergents prennent la route des ports.`); }
    if (quoi === "rome") { const v = Math.max(2, Math.round(x / 14)); M.appliquer(S, { faveur: v }); return M.oui(`Ses évêques plaident pour nous.`); }
    const f = Math.round(16 + x / 11); S.croise = { r, f, fin: S.tour + 8, nom }; M.appliquer(S, { prestige: 8, faveur: 5 }); M.noter(S, `${nom} prend la croix et débarque en Orient.`, "bon"); S.file.push({ type: "rapport", titre: `${nom} prend la croix`, img: "nef", ton: "bon", txt: `Il n'avait plus de quoi payer. Il vient donc en personne, avec ses vassaux et ses bannières.\n\nPendant deux ans, son ost ajoute ${f} à la force de chacune de vos batailles et de vos sièges.` }); return M.oui("Il a juré sur la croix.");
  },
  justifier(S) { const k = Object.keys(S.dossier || {}).sort((a, b) => poidsAccus(S, b) - poidsAccus(S, a))[0]; if (!k) return M.non("On ne vous reproche rien."); if (S.ordres < 1) return M.non("Plus d'ordre cette saison."); const c = 30, kk = S.or.oc >= c ? "oc" : S.or.or >= c ? "or" : null; if (!kk) return M.non(`Il faut ${c} besants.`); if (S.justif && S.tour - S.justif < 6) return M.non("Rome vient de vous entendre. Laissez passer un an et demi."); paie(S); S.justif = S.tour; S.or[kk] -= c; const p = M.officier(S, "procureur"), ok = M.rnd(S) < .35 + (p ? M.val(p, "D") * .05 : 0) + S.faveur / 300; if (!ok) return M.oui("On vous a écouté poliment. Rien n'a bougé."); const d = S.dossier[k]; d.n--; if (d.n <= 0) delete S.dossier[k]; return M.oui(`On parlera moins de ceci : ${ACCUS[k].n.toLowerCase()}.`); },
};
export function majDettes(S) {
  S.envie ||= {}; const caisse = S.or.oc; for (const r of CREANCIERS) { if (LATINS.includes(r) || !Object.values(S.prov).some(p => p.r === r)) { delete S.envie[r]; continue; } const n = Object.keys(S.prov).filter(i => S.prov[i].r === r && S.prov[i].maison).length, e = emprise(S, r); const x = e / 45 + Math.max(0, n - 3) * .07 + Math.max(0, caisse - 350) / 900 - .75 - Math.max(0, S.rel[r] || 0) / 110 + (S.priv.omne ? .15 : 0); S.envie[r] = borne(envie(S, r) + x); if (S.envie[r] < .05) delete S.envie[r]; else if (S.envie[r] > 25) S.rel[r] = M.borneR(S.rel[r] - S.envie[r] / 160); }
  if (S.croise && S.tour >= S.croise.fin) { M.noter(S, `${S.croise.nom} reprend la mer.`); delete S.croise; } S.faveur = Math.max(0, S.faveur - soupcon(S) / 700);
  const c = Object.keys(S.envie).filter(r => S.envie[r] >= 42).sort((a, b) => S.envie[b] - S.envie[a])[0]; if (c && !S.file.some(x => x.type === "evt" || x.type === "election")) { if (S.envie[c] >= 78 && S.tour - (S.flags.saisie || -99) > 16) { S.flags.saisie = S.tour; M.declencher(S, "saisie", { r: c }); } else if (S.tour - (S.flags["compter_" + c] || -99) > 14) { S.flags["compter_" + c] = S.tour; M.declencher(S, "compter", { r: c }); } }
}
