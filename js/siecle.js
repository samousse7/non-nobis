// Le siècle d'Acre, 1188 à 1306 : les longues trêves, la carte qui change, les lignées. Règles pures, sans affichage.
import * as M from "./moteur.js";
import * as Riv from "./rivaux.js";
import { T, ETAPE2, FIN_TOUR, ROYAUMES, HOSTILES, HISTORIQUES, FONDATEURS, PRIVILEGES, ROUTE } from "./donnees.js";
import { ouvrirCodex } from "./moteur.js";
import { EVENEMENTS, CHRONIQUE } from "./evenements.js";

// ---------- les trêves : on y laisse passer les années ----------
export const PLAGES = [
  { id: "t1", de: T(1193, 1), a: T(1217, 2), n: "Les années d'Acre", txt: "Saladin est mort, ses fils et son frère se disputent l'héritage. Pour la première fois depuis longtemps, personne n'a envie de se battre. On signe pour trois ans, puis pour cinq, puis pour six." },
  { id: "t2", de: T(1221, 3), a: T(1228, 1), n: "Après Damiette", txt: "Huit ans de trêve ont été jurés dans la boue du Nil. Les pèlerins reviennent, les marchands aussi. Tout le monde attend un empereur qui promet de venir chaque année." },
  { id: "t3", de: T(1229, 2), a: T(1239, 1), n: "La trêve de l'empereur", txt: "Dix ans, cinq mois et quarante jours. Frédéric II a signé pour tout le royaume et s'en est allé. On vit à côté de l'ennemi, on lui achète son sucre et ses chevaux." },
  { id: "t4", de: T(1245, 1), a: T(1248, 1), n: "Compter les morts", txt: "Les ordres n'ont plus de quoi garnir leurs murs. Le sultan a mieux à faire à Damas. Chacun reprend son souffle, et en France un roi malade vient de prendre la croix." },
  { id: "t5", de: T(1254, 2), a: T(1256, 0), n: "Le roi est reparti", txt: "Louis IX a laissé cent chevaliers, des murs neufs et une trêve. Pour une fois, le danger ne vient pas du dehors." },
  { id: "t6", de: T(1261, 0), a: T(1264, 3), n: "Baybars s'installe", txt: "Il lui faut des routes, une flotte, des pigeons voyageurs et un calife à montrer. Tant qu'il bâtit, il signe tout ce qu'on lui tend. Ne vous y trompez pas." },
  { id: "t7", de: T(1272, 2), a: T(1284, 3), n: "Dix ans, dix mois et dix jours", txt: "Le prince Édouard a arraché une trêve à Baybars avant de rembarquer. Le royaume ne tient plus que sur une bande de côte, mais elle est riche, bruyante, et elle se dispute." },
  { id: "t8", de: T(1292, 3), a: T(1299, 2), n: "Chypre", txt: "Il n'y a plus rien à défendre sur l'autre rive. On compte les reliques, on répare les galères, on écrit aux rois. Ils répondent de moins en moins vite." },
  { id: "t9", de: T(1303, 0), a: FIN_TOUR, n: "Le temps des lettres", txt: "La dernière île est perdue. Le Maître écrit des mémoires sur la prochaine croisade. À Paris, d'autres hommes écrivent des mémoires sur l'Ordre." },
];
export const CONS3 = {
  batir: { n: "Bâtir", d: "Chaque année, une maison s'ouvre ou s'agrandit, si le trésor suit." },
  recruter: { n: "Recruter", d: "Moitié plus de chevaliers et de sergents." },
  amasser: { n: "Amasser", d: "Revenus d'Occident +20 %. On vous trouvera un peu plus riches." },
  negocier: { n: "Tisser des amitiés", d: "La faveur du pape et l'amitié des princes montent doucement." },
};
export const siecle = S => S.tour >= ETAPE2 && !S.proces;
export const plage = S => siecle(S) ? PLAGES.find(p => S.tour >= p.de && S.tour < p.a && S.flags.rompue !== p.id) || null : null;
export const calme = S => !!plage(S);
export const consigne = S => plage(S) && S.annees?.id === plage(S).id ? S.annees.cons : null;
export const facteurRec = S => consigne(S) === "recruter" ? 1.5 : 1, facteurOc = S => consigne(S) === "amasser" ? 1.2 : 1;
export function rompre(S) { // qui rompt la longue trêve réveille tout le monde
  const p = plage(S); if (!p) return; S.flags.rompue = p.id; S.flags.sainte = Math.min(p.a, S.tour + 32); for (const r of Riv.presentsR(S)) { delete S.rel["treve_" + r]; S.force[r] *= 1.15; Riv.retenir(S, r, -16, "Vous avez rompu la longue trêve", true); } M.noter(S, "La longue trêve est rompue. De Damas au Caire, on prêche la guerre.", "mauvais");
}
export const sainte = S => siecle(S) && S.flags.sainte > S.tour;
// Acre, Tyr et les grands châteaux de la côte découragent les armées ordinaires
export const attrait = (S, i) => !siecle(S) ? 1 : (i === "acr" || i === "tyr" ? .14 : 1) * (S.prov[i].maison?.niv >= 3 ? .35 : 1);
// la vie renchérit, les donateurs se lassent
export const cherte = S => siecle(S) ? 1 + Math.max(0, M.annee(S) - 1195) * .0042 : 1, dons3 = S => siecle(S) ? .92 - Math.min(.27, (M.annee(S) - 1188) * .0026) : 1;

// ---------- la route des pèlerins : Jérusalem tant qu'on la tient, puis la côte ----------
const COTE = ["acr", "ces", "jaf", "tyr", "sid"];
export const route = S => siecle(S) && !M.ami(S.prov.jer.r) ? COTE : ROUTE;
export const terreSainte = S => [...ROUTE, "tyr", "sid", "bey", "tri", "tor", "ant", "lat", "cra", "ama"].some(i => M.ami(S.prov[i].r));

// ---------- qui règne ----------
const T3 = { // les adversaires, d'année en année
  ayyoub: [[1193.2, "al-Aziz"], [1200.1, "al-Adil"], [1218.7, "al-Kamil"], [1238.2, "le jeune al-Adil"], [1240.4, "as-Salih Ayyub"], [1249.95, "Touran Chah"], [1250.4, "Aybak"], [1259.9, "Qutuz"], [1260.8, "Baybars"], [1277.5, "Baraka Khan"], [1279.9, "Qalawun"], [1290.9, "al-Ashraf Khalil"], [1294, "an-Nasir Muhammad"]],
  damas: [[1193.2, "al-Afdal"], [1196.6, "al-Mu'azzam"], [1227.9, "an-Nasir Dawud"], [1229.5, "al-Ashraf Musa"], [1237.7, "as-Salih Ismaïl"]],
  alep: [[1193.2, "az-Zahir Ghazi"], [1216.8, "al-Aziz d'Alep"], [1236.9, "an-Nasir Yusuf"]],
  mossoul: [[1193.2, "Arslan Chah"], [1211.9, "Badr ad-Din Loulou"], [1258.1, "Hülegü"], [1265.1, "Abaqa"], [1284.7, "Arghoun"], [1295.8, "Ghazan"], [1304.5, "Öljaïtu"]],
};
export function attendu3(S, r) { const d = M.dateDec(S); if (d < 1193.2 || !T3[r]) return null; let n = null; for (const [a, x] of T3[r]) if (d >= a) n = x; return n; }
const S3 = {
  roi: [[1223.5, "Louis VIII"], [1226.9, "Louis IX"], [1270.6, "Philippe le Hardi"], [1285.8, "Philippe le Bel"]], champagne: [[1197.7, "Thibaut III"], [1201.4, "Blanche de Navarre"], [1222.4, "Thibaut le Chansonnier"], [1253.5, "Thibaut V"], [1270.9, "Henri III"]], blois: [[1191, "Louis de Blois"], [1205.3, "Thibaut VI"], [1218.3, "Marguerite de Blois"], [1241, "Jean de Châtillon"]],
  flandre: [[1191.4, "Baudouin VIII"], [1194.9, "Baudouin IX"], [1205.3, "Jeanne de Flandre"], [1244.9, "Marguerite de Flandre"], [1278.9, "Gui de Dampierre"]], angleterre: [[1189.5, "Richard Cœur de Lion"], [1199.3, "Jean sans Terre"], [1216.8, "Henri III"], [1272.9, "Édouard Ier"]], bretagne: [[1187, "Constance de Bretagne"], [1213, "Pierre Mauclerc"], [1237.9, "Jean le Roux"], [1286.8, "Jean II"]],
  bourgogne: [[1192.7, "Eudes III"], [1218.5, "Hugues IV"], [1272.8, "Robert II"]], toulouse: [[1194.9, "Raymond VI"], [1222.6, "Raymond VII"], [1249.7, "Alphonse de Poitiers"]], barcelone: [[1196.3, "Pierre II d'Aragon"], [1213.7, "Jacques le Conquérant"], [1276.6, "Pierre III"], [1285.9, "Alphonse III"], [1291.5, "Jacques II"]],
  empire: [[1190.5, "Henri VI"], [1198.2, "Philippe de Souabe"], [1208.5, "Otton IV"], [1215.5, "Frédéric II"], [1250.95, "Conrad IV"], [1254.4, "Guillaume de Hollande"], [1257.1, "Richard de Cornouailles"], [1273.8, "Rodolphe de Habsbourg"], [1292.4, "Adolphe de Nassau"], [1298.6, "Albert de Habsbourg"]],
  jerusalem: [[1192.3, "Henri de Champagne"], [1197.8, "Aimery de Lusignan"], [1205.4, "Jean d'Ibelin"], [1210.7, "Jean de Brienne"], [1225.9, "Frédéric II"], [1229.4, "Balian de Sidon"], [1243.5, "Balian de Beyrouth"], [1247.9, "Jean d'Arsur"], [1259.4, "Geoffroy de Sergines"], [1269.8, "Hugues de Lusignan"], [1285.6, "Henri II de Lusignan"]],
  tripoli: [[1187.8, "Bohémond IV"], [1233.2, "Bohémond V"], [1252.1, "Bohémond VI"], [1275.3, "Bohémond VII"], [1287.9, "Lucie de Tripoli"]], antioche: [[1201.3, "Bohémond IV"], [1233.2, "Bohémond V"], [1252.1, "Bohémond VI"]], armenie: [[1226.5, "Héthoum Ier"], [1270.8, "Léon III"], [1289.2, "Héthoum II"]],
  byzance: [[1195.3, "Alexis III"], [1204.4, "Théodore Lascaris"], [1221.9, "Jean Vatatzès"], [1259, "Michel Paléologue"], [1282.9, "Andronic II"]], leon: [[1188.1, "Alphonse VIII et Alphonse IX"], [1217.5, "Ferdinand III"], [1252.5, "Alphonse le Sage"], [1284.3, "Sanche IV"], [1295.4, "Ferdinand IV"]], portugal: [[1211.3, "Alphonse II"], [1223.3, "Sanche II"], [1248.1, "Alphonse III"], [1279.2, "Denis Ier"]], normands: [[1189.9, "Tancrède"], [1194.97, "Henri VI"], [1198.4, "Frédéric II"], [1250.95, "Manfred"], [1266.2, "Charles d'Anjou"], [1285.1, "Charles II d'Anjou"]],
  pape: [[1187.97, "Clément III"], [1191.3, "Célestin III"], [1198.1, "Innocent III"], [1216.6, "Honorius III"], [1227.3, "Grégoire IX"], [1243.5, "Innocent IV"], [1254.95, "Alexandre IV"], [1261.7, "Urbain IV"], [1265.1, "Clément IV"], [1271.8, "Grégoire X"], [1277.9, "Nicolas III"], [1281.2, "Martin IV"], [1285.3, "Honorius IV"], [1288.2, "Nicolas IV"], [1294.97, "Boniface VIII"], [1303.8, "Benoît XI"], [1305.5, "Clément V"]],
};
for (const r in S3) (ROYAUMES[r].s ||= []).push(...S3[r]);
export function nomR(S, r) {
  const d = M.dateDec(S); if (d < 1188) return null; if (r === "ayyoub") return d >= 1250.4 ? "Sultanat mamelouk" : d >= 1193.2 ? "Sultanat d'Égypte" : null; if (d < 1193.2) return null;
  return { damas: "Royaume de Damas", alep: "Royaume d'Alep", mossoul: d >= 1258.1 ? "Empire mongol" : null, armenie: d >= 1198 ? "Royaume d'Arménie" : null, byzance: d >= 1204.4 && d < 1261.6 ? "Empire de Nicée" : null, angleterre: d >= 1204.5 ? "Royaume d'Angleterre" : null, roi: d >= 1204.5 ? "Royaume de France" : null, barcelone: "Couronne d'Aragon", almoravides: d >= 1248 ? "Émirat de Grenade" : null, leon: d >= 1230 ? "Royaume de Castille" : null, normands: d >= 1282.3 ? "Royaume de Naples" : null }[r] || null;
}
// la force de chacun au fil du siècle
export function poids3(S, r) { if (!siecle(S)) return 1; const d = M.dateDec(S); if (r === "ayyoub") return d < 1193.2 ? 1.1 : d < 1238 ? 1 : d < 1250 ? 1.15 : d < 1260.8 ? 1.05 : d < 1277.5 ? 1.65 : d < 1280 ? 1.25 : d < 1294 ? 1.65 : 1.3; if (r === "mossoul") return d >= 1258 ? 1.6 : 1; if (r === "jerusalem" || r === "tripoli") return d < 1250 ? 1 : .9; return 1; }
export function essor3(an) { return an < 1193 ? 1.83 : an < 1238 ? 1.98 : an < 1260 ? 2.15 : 2.4 + (an - 1260) * .012; }

// ---------- la carte change d'elle-même ----------
const passe = (S, de, a, ...l) => l.forEach(i => { if (S.prov[i] && (Array.isArray(de) ? de.includes(S.prov[i].r) : S.prov[i].r === de)) S.prov[i].r = a; });
export function partager(S) { // l'héritage de Saladin
  passe(S, "ayyoub", "damas", "dam", "hau", "baa", "gal", "nap", "hom", "jeri"); passe(S, "ayyoub", "alep", "ale", "ham", "maa", "har", "tur", "lat", "ede", "hrn", "raq"); S.force.ayyoub = Math.min(S.force.ayyoub, 66); S.force.damas = 50; S.force.alep = 54; delete S.flags.zengi; delete S.flags.damasNur; if (S.rivaux.saladin) S.rivaux.saladin.vif = false;
}
export function lointain3(S) {
  if (!siecle(S)) return; const d = (k, an, s, t) => { if (S.tour < T(an, s) || S.vus["m3_" + k]) return false; S.vus["m3_" + k] = S.tour; if (t) M.noter(S, t); return true; }, P = (de, a, ...l) => passe(S, de, a, ...l), vite = S.tour;
  if (d("norm", 1204, 2, "Philippe Auguste prend Rouen. La Normandie et l'Anjou reviennent au roi de France.")) { P("angleterre", "roi", "nor", "bno", "mai", "anj", "tou", "poi", "bre", "bbr"); S.rel.roi = M.borneR((S.rel.roi || 0) + 4); }
  if (d("cple", 1204, 1)) { P("byzance", "romanie", "cst", "thr", "the", "lar", "ath", "mod"); P("byzance", "venise", "cre"); }
  if (d("nicee", 1261, 2, "Michel Paléologue rentre dans Constantinople. L'Empire latin a vécu.")) P("romanie", "byzance", "cst", "thr", "the", "lar"); if (d("mori", 1267, 1)) P("romanie", "normands", "ath", "mod");
  if (d("maj", 1229, 3, "Jacques d'Aragon prend Majorque. Des Templiers y étaient.")) P("almoravides", "barcelone", "baL"); if (d("bad", 1230, 1)) P("almoravides", "leon", "bad", "tol"); if (d("cord", 1236, 1, "Ferdinand de Castille entre à Cordoue.")) P("almoravides", "leon", "cor2"); if (d("vlc", 1238, 2, "Valence se rend à Jacques d'Aragon.")) P("almoravides", "barcelone", "vlc"); if (d("mur", 1243, 1)) P("almoravides", "leon", "mur"); if (d("sev", 1248, 3, "Séville tombe. Il ne reste plus que Grenade.")) P("almoravides", "leon", "sev"); if (d("alg", 1249, 0)) P("almoravides", "portugal", "alg");
  if (d("midi", 1229, 1, "Le comte de Toulouse fait pénitence à Notre-Dame. Le Bas-Languedoc passe au roi.")) P(["toulouse"], "roi", "lan", "car"); if (d("tlse", 1271, 2, "Toulouse revient à la couronne de France.")) P("toulouse", "roi", "toul", "que", "car", "lan"); if (d("chp", 1285, 0, "La Champagne passe au roi de France par mariage.")) P("champagne", "roi", "cha", "rem");
  if (d("bloi", 1286, 0)) P("blois", "roi", "blo"); if (d("vepr", 1282, 0, "À Palerme, les cloches des vêpres sonnent le massacre des Français. La Sicile se donne à l'Aragon.")) P("normands", "barcelone", "sic");
  if (d("damegy", 1245, 2, "Le sultan d'Égypte prend Damas.")) P("damas", "ayyoub", "dam", "hau", "baa", "gal", "nap", "hom", "jeri"); if (d("yusuf", 1250, 1)) { P("ayyoub", "alep", "dam", "hau", "baa", "hom"); S.force.alep = Math.max(S.force.alep, 62); }
  if (d("bag", 1258, 0, "Les Mongols de Hülegü détruisent Bagdad. Le dernier calife est mort roulé dans un tapis.")) { P(["abbassides", "mossoul", "turcs"], "mossoul", "bag", "hil", "mos", "mar", "hrn", "azb", "ahl", "erz"); S.force.mossoul = 110; ouvrirCodex(S, "mongols"); }
  if (d("fin", 1291, 3)) { if (!terreSainte(S)) M.noter(S, "Il n'y a plus de terre franque en Orient, sauf Chypre.", "mauvais"); }
}
// ---------- chaque saison du siècle ----------
export function saison3(S) {
  if (!siecle(S)) return; const p = plage(S);
  if (p && S.flags.plage !== p.id) { S.flags.plage = p.id; for (const r of Riv.presentsR(S)) S.rel["treve_" + r] = Math.max(S.rel["treve_" + r] || 0, p.a); M.declencher(S, "treves", { p: p.id }); }
  if (p && S.cohesion < 62 && S.or.or >= 0) S.cohesion += .35; // la paix apaise
  const c = consigne(S); if (!c) return; S.annees.n = (S.annees.n || 0) + 1; S.annees.fait ||= {};
  if (c === "negocier") { S.faveur = Math.min(100, S.faveur + .32 * (1.2 - S.faveur / 110)); for (const r of ["roi", "angleterre", "champagne", "barcelone", "empire", "jerusalem", "tripoli", "antioche", "chypre", "leon"]) if ((S.rel[r] ?? 0) < 38) S.rel[r] = M.borneR((S.rel[r] || 0) + .22); for (const r in S.envie) S.envie[r] = Math.max(0, S.envie[r] - .5); }
  if (c === "amasser") for (const r of ["roi", "angleterre"]) S.envie[r] = Math.min(100, (S.envie[r] || 0) + .12);
  if (c === "batir" && M.saison(S) === 0) chantier(S);
}
function chantier(S) { // une maison par an : l'Orient d'abord, une fois sur deux
  const OR = M.maisons(S, M.estOr).filter(i => !S.prov[i].maison.chantier && S.prov[i].maison.niv < 3).sort((a, b) => S.prov[a].maison.niv - S.prov[b].maison.niv), k = i => Math.round(M.coutMaison(i, S.prov[i].maison ? S.prov[i].maison.niv + 1 : 1, S) * .75);
  if ((S.annees.n / 4 | 0) % 2 && OR.length && S.or.or > k(OR[0]) * 1.4) { S.or.or -= k(OR[0]); S.prov[OR[0]].maison.niv++; S.annees.fait.or = (S.annees.fait.or || 0) + 1; M.noter(S, `La maison ${M.PROV[OR[0]].ville ? "de " + M.PROV[OR[0]].ville : ""} est agrandie.`.replace(/de ([AEIOUÉ])/, "d'$1"), "bon"); return; }
  const L = Object.keys(S.prov).filter(i => M.estOc(i) && !S.prov[i].maison && M.accueil(S, i).v >= 30).sort((a, b) => M.PROV[b].w - M.PROV[a].w), U = M.maisons(S, M.estOc).filter(i => S.prov[i].maison.niv < 3 && !S.prov[i].maison.chantier).sort((a, b) => S.prov[a].maison.niv - S.prov[b].maison.niv || M.PROV[b].w - M.PROV[a].w), i = L[0] || U[0]; if (!i || S.or.oc < k(i) * 1.3) return;
  S.or.oc -= k(i); if (S.prov[i].maison) S.prov[i].maison.niv++; else S.prov[i].maison = { niv: 1, ch: 0, se: 0, cmd: null }; S.annees.fait.oc = (S.annees.fait.oc || 0) + 1;
}
export function lettreDeChange(S) { // au troisième âge, Paris couvre Acre par un jeu d'écritures ; les changeurs, eux, ont une limite
  if (!siecle(S) || S.or.or >= 0) return; const x = Math.min(Math.max(0, S.or.oc), 80, Math.ceil(-S.or.or / .88)); if (x > 0) { S.or.oc -= x; S.or.or += Math.round(x * .88); if (!(S.flags.lettre > S.tour)) { S.flags.lettre = S.tour + 12; M.noter(S, `Acre était à sec. Paris a couvert ${x} besants par lettre de change.`, ""); } } S.or.or = Math.max(S.or.or, -260);
}
export function intendance(S) { // pendant ces années, les commandeurs ajustent les garnisons à la bourse
  if (S.or.or >= 40) return; const x = Math.min(S.or.oc, 90); S.or.oc -= x; S.or.or += Math.round(x * .94); if (S.or.or >= 40) return; const L = M.maisons(S, M.estOr); let ch = 0, se = 0; for (const i of L) { const m = S.prov[i].maison, a = m.ch > 6 ? Math.ceil(m.ch * .06) : 0, b = m.se > 10 ? Math.ceil(m.se * .07) : 0; m.ch -= a; m.se -= b; ch += a; se += b; } S.reserve.ch += Math.round(ch * .5); if (S.or.or < 0) S.or.or = Math.max(S.or.or, -8); if (ch && !(S.annees.dit > S.tour)) { S.annees.dit = S.tour + 12; M.noter(S, "Faute d'argent, on renvoie des hommes chez eux.", "mauvais"); }
}
export function remplacer(S) { // pendant les années qui passent, le chapitre pourvoit lui-même les charges
  const L = M.vivants(S).filter(f => M.valide(S, f) && f.id !== S.maitre && !M.posteDe(S, f.id)); for (const [o, k] of [["marechal", "G"], ["tresorier", "A"], ["precepteur", "D"], ["senechal", "D"], ["procureur", "D"]]) { if (S.offices[o] && S.freres[S.offices[o]]?.vif) continue; const f = L.sort((a, b) => M.val(b, k) - M.val(a, k)).shift(); if (!f) return; S.offices[o] = f.id; f.lieu = o === "precepteur" || o === "procureur" ? "oc" : "or"; f.loy = Math.min(100, f.loy + 5); }
  for (const k in S.regions) if (!S.freres[S.regions[k].m]?.vif) { const f = L.shift(); if (f) { S.regions[k].m = f.id; f.lieu = "oc"; } }
}

// ---------- commencer au printemps 1188 ----------
export function depart1188(S) {
  S.tour = ETAPE2; S.etape = 2; const R = (r, ...l) => l.forEach(i => { S.prov[i].r = r; }); for (const i in S.prov) if (M.estOr(i) && !["chy", "cil"].includes(i)) S.prov[i].r = "ayyoub"; R("mossoul", "mos", "mar", "hrn"); R("ayyoub", "cyr", "hau2"); R("almoravides", "bjy", "mah", "trp"); R("jerusalem", "tyr"); R("tripoli", "tri", "cra"); R("temple", "tor"); R("antioche", "ant", "lat", "ama"); R("portugal", "por", "lis"); R("barcelone", "ler", "ara", "sar2"); R("blois", "blo"); R("rum", "seb", "cap2", "mel", "anc"); R("angleterre", "anj", "mai", "tou", "poi", "sai", "lim", "per", "guy", "gas");
  S.flags = { plantagenet: T(1154, 3), saladin: T(1169, 0), hattin: "perdu", damasNur: 140, croisade: 108, regleStricte: 1, age3: 1 }; S.faits = { regle: 39, omne: 80, milites: 99, militia: 104, croix: 112, prise_tyr: 21, maitre2: 69, perte_edesse: 103, prise_ascalon: T(1153, 1), perte_jerusalem: T(1187, 2), perte_acre: T(1187, 1), maisonOc: 38 }; for (const p of PRIVILEGES) S.priv[p.id] = true;
  for (const [k, a, b, c] of [["payns", 0, T(1136, 1), "s'est éteint de vieillesse"], ["craon", T(1136, 1), T(1149, 0), "est mort à Jérusalem"], ["barres", T(1149, 0), T(1152, 0), "a quitté l'Ordre pour Clairvaux"], ["tramelay", T(1152, 0), T(1153, 1), "est mort dans la brèche d'Ascalon"], ["montbard", T(1153, 2), T(1156, 0), "s'est éteint de vieillesse"], ["blanquefort", T(1156, 1), T(1169, 0), "est mort à Jérusalem"], ["milly", T(1169, 1), T(1171, 0), "a rendu sa charge"], ["stamand", T(1171, 1), T(1179, 3), "est mort en captivité à Damas"], ["torroja", T(1180, 0), T(1184, 2), "est mort en ambassade à Vérone"]]) { const f = M.creerFrere(S, HISTORIQUES[k] || FONDATEURS[0], true); f.vif = false; f.mort = b; f.cause = c; f.entree = 0; S.regnes.push({ f: f.id, t: a, fin: b }); }
  const m = M.creerFrere(S, HISTORIQUES.ridefort, true); S.maitre = m.id; m.loy = 100; m.xp = 180; S.regnes.push({ f: m.id, t: T(1185, 0) }); const te = M.creerFrere(S, HISTORIQUES.terric, true), he = M.creerFrere(S, HISTORIQUES.herail, true); te.loy = 90; he.lieu = "oc"; S.arrives = { herail: 1, terric: 1 };
  const L = Array.from({ length: 9 }, () => M.frereHasard(S)), pr = (k, oc) => { const f = L.sort((a, b) => M.val(b, k) - M.val(a, k)).shift(); f[k] = Math.max(f[k], 7); f.xp += 30; f.loy = 66; if (oc) f.lieu = "oc"; return f.id; };
  S.offices = { senechal: te.id, marechal: pr("G"), tresorier: pr("A"), precepteur: pr("D", 1), procureur: pr("D", 1) }; const H = (i, niv, ch = 0, se = 0) => { S.prov[i].maison = { niv, ch, se, cmd: null }; if (M.estOc(i)) S.prov[i].lien = 28; };
  H("tyr", 1, 16, 34); H("tor", 3, 34, 60); H("tri", 1, 10, 20); H("ant", 1, 10, 18); H("ama", 2, 10, 22); for (const [i, n] of [["cha", 3], ["idf", 3], ["pic", 2], ["fla", 2], ["art", 1], ["nor", 2], ["bno", 1], ["anj", 1], ["poi", 2], ["sai", 2], ["bou", 2], ["lan", 2], ["pro", 2], ["rou", 2], ["toul", 1], ["com", 1], ["lor", 1], ["auv", 1], ["lim", 1], ["rem", 1], ["val", 1]]) H(i, n);
  for (const [i, n] of [["lon", 3], ["mer", 1], ["yor", 2], ["win", 1], ["bar", 2], ["ara", 3], ["por", 2], ["ler", 3], ["cas", 1], ["leo", 1], ["lis", 1], ["gen", 1], ["pie", 1], ["lom", 1], ["rme", 1], ["pou", 1], ["lie", 1], ["bra", 1], ["als", 1]]) if (S.prov[i]) H(i, n);
  S.regions = { angleterre: { t: T(1128, 1), m: pr("A", 1), cons: "queter", or: 30, front: 0 }, iberie: { t: T(1131, 0), m: he.id, cons: "special", or: 30, front: 0 }, italie: { t: T(1160, 0), m: null, cons: "queter", or: 20, front: 0 }, empire: { t: T(1165, 0), m: null, cons: "queter", or: 10, front: 0 } };
  Object.assign(S, { prestige: 46, faveur: 58, cohesion: 52, or: { or: 380, oc: 460 }, reserve: { ch: 14, se: 26 }, rentes: { or: 0, oc: 18 }, xpGuerre: 8, doctrines: { c1: 1, p1: 1, t1: 1, c2: 1 }, codex: {} }); Object.assign(S.rel, { roi: 18, champagne: 26, flandre: 18, angleterre: 14, barcelone: 28, toulouse: 10, jerusalem: 6, tripoli: 12, antioche: 14, leon: 12, portugal: 20, empire: 4 });
  S.force.ayyoub = 96; S.force.jerusalem = 34; S.force.tripoli = 40; S.force.antioche = 46; S.dossier = { hattin: { n: 1, t: T(1187, 1) }, couronne: { n: 1, t: T(1186, 2) } }; for (const i in S.prov) if (M.estOr(i) && M.ami(S.prov[i].r)) S.prov[i].inf = 44;
  for (const [t, x] of [[0, "Hugues de Payns et huit compagnons jurent de garder les routes."], [39, "Le concile de Troyes donne sa Règle à l'Ordre."], [80, "Omne datum optimum : l'Ordre ne dépend plus que du pape."], [T(1153, 1), "Ascalon est prise."], [T(1177, 2), "Le roi lépreux et le Temple battent Saladin à Montgisard."], [T(1187, 1), "Désastre de Hattin."], [T(1187, 2), "Jérusalem se rend à Saladin."]]) S.journal.push({ t, txt: x, ton: "" }); for (const k of ["paques", "temple", "troyes", "omne", "ascalon", "montgisard", "guy", "cresson", "hattin", "saladin"]) S.codex[k] = S.tour;
  for (const k of CHRONIQUE) if (!EVENEMENTS[k].siecle) S.vus[k] = 1; for (const k of ["partage", "fouilles", "m_por", "m_ara", "m_lis", "m_ler", "m_blo", "m_rum", "m_mel"]) S.vus[k] = 1; S.desseinsChoix = ["acre", "cote", "provinces"]; S.ordres = M.ordresMax(S); Riv.majRivaux(S); S.regulier = { dest: "tyr" }; M.declencher(S, "reprise88"); return S;
}
