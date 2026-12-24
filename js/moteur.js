// Moteur du jeu : règles pures, sans affichage. Tout l'état tient dans un objet JSON (S).
import { ROYAUMES, LATINS, HOSTILES, ROUTE, INSECURITE0, LIENS0, TRAITS, FONDATEURS, HISTORIQUES, ARRIVEES, PRENOMS, TERRES, OFFICES, PRIVILEGES, DESSEINS, SAISONS, DEBUT, FIN_TOUR, ETAPE, ETAPE2, T, enProv, deVille, aVille, laVille } from "./donnees.js";
import { EVENEMENTS, CHRONIQUE, saison2 } from "./evenements.js";
import { jouable, contexte } from "./guerre.js";
import * as Riv from "./rivaux.js";
import { attribuer, visage } from "./visages.js";
import * as Det from "./dettes.js";
import * as Pro from "./provinces.js";
import { appliquerP, caisse as caisseP } from "./proces.js";
import * as Sie from "./siecle.js";
import * as Del from "./delegation.js";
import * as His from "./histoires.js";
export { accuser } from "./dettes.js";

export let CARTE = null, PROV = {};
export function charger(carte) { CARTE = carte; PROV = {}; for (const p of carte.provinces) PROV[p.id] = p; }

const borne = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
export const annee = (S, t = S.tour) => DEBUT + Math.floor(t / 4);
export const saison = (S, t = S.tour) => ((t % 4) + 4) % 4;
export const dateDec = (S, t = S.tour) => DEBUT + .2 + t / 4;
export const dateTxt = (S, t0 = S.tour, t = Math.min(t0, S.fini?.cause === "terme" ? FIN_TOUR - 1 : 1e9)) => S.proces && t0 === S.tour ? S.proces.quand : `${SAISONS[saison(S, t)]} ${annee(S, t)}`;

// hasard reproductible
export function rnd(S) { let a = S.rng = (S.rng + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const entre = (S, a, b) => a + (b - a) * rnd(S);
export const entier = (S, a, b) => Math.floor(entre(S, a, b + 1));
export const tire = (S, l) => l[Math.floor(rnd(S) * l.length)];
function tirePoids(S, l) { let s = 0; for (const [, w] of l) s += w; let r = rnd(S) * s; for (const [x, w] of l) if ((r -= w) <= 0) return x; return l.length ? l[l.length - 1][0] : null; }
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const arrondiHasard = (S, x) => Math.floor(x) + (rnd(S) < x - Math.floor(x) ? 1 : 0);

export const borneR = x => borne(x, -100, 100);
export const estOr = id => PROV[id].o.includes("e");
export const estOc = id => PROV[id].o.includes("o");
export const estEu = Pro.estEu; // provinces lointaines, menées par un maître de province
export const ouvert = id => estOr(id) || estOc(id);
export const port = id => PROV[id].o.includes("p");
export const bloc = r => ROYAUMES[r]?.bloc;
export const ami = r => ["latin", "temple", "armenien"].includes(bloc(r));

export function souverain(S, r) {
  if (r === "temple") return S.freres[S.maitre]?.nom || "";
  if (S.souverains?.[r]) return S.souverains[r];
  if (HOSTILES.includes(r) && S.tetes?.[r] && S.rivaux?.[S.tetes[r].id]) return S.rivaux[S.tetes[r].id].n;
  if (r === "alep" && S.flags.zengi) return S.flags.nur ? "Nur ad-Din" : "Zengi";
  const l = ROYAUMES[r]?.s; if (!l) return ""; let n = l[0][1]; const d = dateDec(S); for (const [a, x] of l) if (d >= a) n = x; return n;
}
export function nomRoyaume(S, r) {
  if (S.noms?.[r]) return S.noms[r];
  const n3 = Sie.nomR(S, r); if (n3) return n3; const d = dateDec(S), h = HOSTILES.includes(r) && S.tetes?.[r]?.id; if (r === "alep" && h === "zengi") return "États de Zengi"; if (r === "alep" && h === "nur") return S.flags.damasNur ? "Syrie de Nur ad-Din" : "Émirat de Nur ad-Din"; if (r === "angleterre" && S.flags.plantagenet) return "Empire Plantagenêt"; if (r === "almoravides" && d >= 1147.3) return "Almohades"; if (r === "barcelone" && d >= 1137.6) return "Barcelone et Aragon"; if (r === "normands" && d >= 1130.9) return "Royaume de Sicile"; if (r === "ayyoub" && h !== "saladin" && h) return "Sultanat d'Égypte"; return ROYAUMES[r]?.nom || r;
}

// ---------- frères ----------
export function creerFrere(S, d, hist = false) {
  const [nom, terre, ne, G, A, D, P, traits] = d; const id = "f" + (S.nf = (S.nf || 0) + 1);
  const f = S.freres[id] = { id, nom, terre, ne, G, A, D, P, traits, loy: 60 + entier(S, -8, 14), hist, vif: true, seed: entier(S, 1, 99999), entree: S.tour, lieu: "or" };
  if (traits.includes("loyal")) f.loy += 18; f.xp = (G >= 8 ? 60 : G >= 6 ? 26 : 6) + Math.round(Math.max(0, annee(S) - 1132) * (G >= 8 ? 1.7 : G >= 6 ? 1.2 : .8)); equiper(f); attribuer(S, f); return f;
}
export function equiper(f) { f.xp ??= f.G >= 8 ? 60 : f.G >= 6 ? 26 : 6; f.arme ||= f.P + (f.traits.includes("pieux") ? 2 : 0) >= 8 && f.G <= 5 ? "soin" : f.traits.includes("hardi") || f.traits.includes("veteran") && f.G >= 6 ? "lance" : "ecu"; f.mem ||= []; return f; }
const PALIERS = [0, 20, 50, 95, 155, 230, 320, 430, 560];
export const niveau = f => { let n = 1; for (let i = 0; i < PALIERS.length; i++) if ((f.xp || 0) >= PALIERS[i]) n = i + 1; return n; };
export const palier = f => { const n = niveau(f); return [PALIERS[n - 1], PALIERS[n] ?? null]; };
export function memoire(S, f, txt) { f.mem ||= []; f.mem.push({ t: S.tour, txt }); if (f.mem.length > 7) f.mem.shift(); }
export const valide = (S, f) => f.vif && !f.captif && !(f.blesse > S.tour);
export function migrer(S) { S.doctrines ||= {}; S.xpGuerre ??= 0; S.attente ||= []; S.pref ||= "grandes"; for (const id in S.freres) { equiper(S.freres[id]); visage(S, S.freres[id]); } for (const s of S.sieges) s.mode ||= "assaut";
  S.rivaux ||= {}; S.tetes ||= {}; S.sait ||= {}; S.fils ||= []; S.secrets ||= []; S.envie ||= {}; S.dossier ||= {}; S.regions ||= {}; S.prisonniers ||= []; S.ententes ||= []; for (const r of HOSTILES) S.force[r] ??= ROYAUMES[r].f; for (const r in ROYAUMES) { S.rel[r] ??= ROYAUMES[r].rel ?? 0; if (ROYAUMES[r].f) S.force[r] ??= ROYAUMES[r].f; } for (const d of S.dettes) { d.id ??= S.nd = (S.nd || 0) + 1; d.gage ||= "parole"; }
  if (S.proces) return S; if (S.fini?.cause === "terme" && S.tour < FIN_TOUR) { delete S.fini; if (S.tour >= ETAPE2 && !(S.etape >= 2)) { S.etape = 2; S.file.push({ type: "etape", n: 2 }); } } if (!S.fini) Riv.majRivaux(S); return S; }
export function frereHasard(S, terre) {
  const oc = Object.keys(TERRES), avec = oc.filter(i => S.prov[i]?.maison); terre ||= tire(S, avec.length && rnd(S) < .75 ? avec : oc);
  const pris = new Set(Object.values(S.freres).map(f => f.nom)); let nom, n = 0;
  do { nom = tire(S, PRENOMS) + " de " + tire(S, TERRES[terre]); } while (pris.has(nom) && n++ < 30);
  nom = nom.replace(/ de ([AEIOUÉÈ])/, " d'$1").replace(" de Le ", " du ").replace(" de Les ", " des ");
  const T = Object.keys(TRAITS), t1 = tire(S, T); let t2; do t2 = tire(S, T); while (t2 === t1 || TRAITS[t1].contre === t2);
  const v = () => Math.round(entre(S, 1.5, 5) + entre(S, .5, 3));
  return creerFrere(S, [nom, terre, annee(S) - entier(S, 21, 38), v(), v(), v(), v(), [t1, t2]]);
}
export function val(f, k) { let x = f[k]; for (const t of f.traits) x += TRAITS[t]?.[k] || 0; return borne(x, 0, 12); }
export const age = (S, f) => annee(S) - f.ne;
export const vivants = S => Object.values(S.freres).filter(f => f.vif);
export function opinion(S, a, b) { // ce que a pense de b
  if (a.id === b.id) return 0; let o = 5; const why = [];
  for (const t of a.traits) { if (b.traits.includes(t) && t !== "ambitieux" && t !== "orgueilleux") { o += 14; why.push("même tempérament : " + TRAITS[t].n.toLowerCase()); } const c = TRAITS[t].contre; if (c && b.traits.includes(c)) { o -= 24; why.push(`${TRAITS[t].n.toLowerCase()} contre ${TRAITS[c].n.toLowerCase()}`); } }
  if (PROV[a.terre] && PROV[b.terre]) { if (a.terre === b.terre) { o += 12; why.push("même pays"); } else if (PROV[a.terre].r === PROV[b.terre].r) { o += 6; } }
  if (b.traits.includes("orgueilleux")) o -= 8; if (b.traits.includes("humble")) o += 6; if (a.traits.includes("ambitieux")) o -= 8;
  const l = S.liens?.[a.id + b.id] || 0; o += l; if (l >= 12) why.unshift("liens du combat et du cloître"); if (l <= -12) why.unshift("vieille rancune"); return { v: borne(Math.round(o), -100, 100), why };
}
export const op = (S, a, b) => a && b && a.id !== b.id ? opinion(S, a, b).v : 0;
export function lier(S, a, b, x) { S.liens ||= {}; S.liens[a + b] = (S.liens[a + b] || 0) + x; S.liens[b + a] = (S.liens[b + a] || 0) + x; }
export function posteDe(S, id) {
  if (S.maitre === id) return { t: "maitre", n: "Maître de l'Ordre" };
  for (const o in OFFICES) if (S.offices[o] === id) return { t: o, n: OFFICES[o].n };
  for (const p in S.prov) if (S.prov[p].maison?.cmd === id) return { t: "cmd", n: "Commandeur, " + PROV[p].nom, p };
  for (const k in S.regions || {}) if (S.regions[k].m === id) return { t: "reg", n: Pro.REGIONS[k].titre, k };
  return null;
}
export function libererPoste(S, id) { for (const o in OFFICES) if (S.offices[o] === id) S.offices[o] = null; for (const p in S.prov) if (S.prov[p].maison?.cmd === id) S.prov[p].maison.cmd = null; for (const k in S.regions || {}) if (S.regions[k].m === id) S.regions[k].m = null; }
export function nommer(S, office, id) {
  if (id && id === S.maitre) return non("Le Maître a déjà sa charge.");
  const f = S.freres[id]; const oc = office === "precepteur" || office === "procureur";
  if (f && oc && f.lieu !== "oc") { if (saison(S) === 3) return non("La mer est fermée en hiver. Il partira au printemps."); }
  if (id) libererPoste(S, id); const av = S.freres[S.offices[office]]; if (av && av.id !== id) av.loy = borne(av.loy - 8);
  S.offices[office] = id || null;
  if (f) { f.loy = borne(f.loy + 6); if (oc && f.lieu !== "oc") { f.lieu = "oc"; f.route = S.tour + 1; } else if (!oc && f.lieu === "oc") { f.lieu = "or"; f.route = S.tour + 1; } }
  return oui(f ? `${f.nom} devient ${OFFICES[office].n.charAt(0).toLowerCase() + OFFICES[office].n.slice(1)}.` : "Charge vacante.");
}
export function nommerCmd(S, pid, id) {
  if (id && id === S.maitre) return non("Le Maître a déjà sa charge.");
  if (id) libererPoste(S, id); S.prov[pid].maison.cmd = id || null; const f = S.freres[id];
  if (f) { f.loy = borne(f.loy + 4); const l = estOr(pid) ? "or" : "oc"; if (f.lieu !== l) { f.lieu = l; f.route = S.tour + 1; } }
  return oui(f ? `${f.nom} commande ${enProv(PROV[pid])}.` : "Maison sans commandeur nommé.");
}
const enPoste = (S, id) => { const f = S.freres[id]; return f && valide(S, f) && !(f.route > S.tour) ? f : null; };
export const officier = (S, o) => enPoste(S, S.offices[o]);
export const maitre = S => S.freres[S.maitre];
export const presents = S => vivants(S).filter(f => valide(S, f) && f.lieu === "or" && !(f.route > S.tour) && !(f.id === S.maitre && (S.lieu !== "or" || S.voyage > S.tour)));
export function repOccident(S) { if (S.lieu === "oc" && !(S.voyage > S.tour)) return maitre(S); return officier(S, "precepteur"); }
export function repOrient(S) { if (S.lieu === "or" && !(S.voyage > S.tour)) return maitre(S); return officier(S, "senechal") || officier(S, "marechal"); }
export function chefGuerre(S) { const l = [officier(S, "marechal"), S.lieu === "or" && !(S.voyage > S.tour) && valide(S, maitre(S)) ? maitre(S) : null].filter(Boolean); return l.sort((a, b) => val(b, "G") - val(a, "G"))[0] || null; }

// ---------- comptes ----------
export const maisons = (S, f) => Object.keys(S.prov).filter(i => S.prov[i].maison && (!f || f(i)));
export function hommes(S) { let ch = S.reserve.ch, se = S.reserve.se; for (const i in S.prov) { const m = S.prov[i].maison; if (m) { ch += m.ch; se += m.se; } } for (const c of S.convois) { ch += c.ch; se += c.se; } for (const m of S.menaces) if (m.secours) { ch += m.secours.ch; se += m.secours.se; } for (const s of S.sieges) { ch += s.ch; se += s.se; } for (const a of S.attente || []) { const x = a.quoi === "siege" ? a.x : a.x?.secours; if (x) { ch += x.ch; se += x.se; } } return { ch, se }; }
export function hommesOrient(S) { const h = hommes(S); return { ch: h.ch - S.reserve.ch - S.convois.reduce((a, c) => a + c.ch, 0), se: h.se - S.reserve.se - S.convois.reduce((a, c) => a + c.se, 0) }; }
const K_OC = [0, 1.15, 2.4, 4.2], K_OR = [0, .55, 1.0, 1.6], ENTR = [0, .8, 4.5, 12];
export function revenuMaison(S, i) {
  const m = S.prov[i].maison; if (!m || m.chantier && m.niv === 0) return 0; const p = PROV[i], c = enPoste(S, m.cmd), t = officier(S, "tresorier");
  let k = (c ? 1 + (val(c, "A") - 3) * .05 : .95) * (t ? 1 + val(t, "A") * .015 : 1);
  if (estOc(i)) return p.w * K_OC[m.niv] * (.5 + S.prestige / 120) * k * (S.priv.omne ? 1.25 : 1) * (S.priv.militia ? 1.12 : 1) * (S.flags.confreres ? 1.12 : 1);
  return p.w * K_OR[m.niv] * (1.1 - (S.prov[i].inf ?? 40) / 110) * k * (S.prov[i].rav > 0 ? .4 : 1);
}
export function budget(S) {
  let oc = 0, or = 0, fort = 0; for (const i of maisons(S)) if (estOc(i)) oc += revenuMaison(S, i); else if (estOr(i)) { or += revenuMaison(S, i); fort += ENTR[S.prov[i].maison.niv] * (1 + Math.min(S.tour, 300) / 260); }
  let terres = 0; for (const i in S.prov) if (S.prov[i].r === "temple") terres += PROV[i].w * 1.6;
  const h = hommesOrient(S), dons = 5 + S.prestige * .14, rentes = S.rentes.or || 0, solde = (h.ch * .7 * (1 + h.ch / 240) + h.se * .2 * (1 + h.se / 600)) * Sie.cherte(S);
  const reg = Object.keys(S.regions || {}).map(k => [Pro.REGIONS[k].n, Pro.revenuRegion(S, k)]), regT = reg.reduce((a, x) => a + x[1], 0); const occ = S.rentes.oc || 0, conv = Math.max(0, S.reserve.ch - 10) * .25;
  const brut = oc + regT, usage = brut > 260 ? 260 * Math.pow(brut / 260, .68) - brut : 0; // passé un certain point, une part reste sur place
  const f3 = Sie.facteurOc(S) * Sie.dons3(S); return { oc: (oc + regT + usage) * f3 + occ - conv, or: or + dons + terres + rentes - solde - fort, det: { oc: [["Commanderies d'Occident", oc], ...reg, ["Rentes et dons annuels", occ], ["Recrues en attente", -conv], ["Gardé sur place par les maisons", usage], ...(f3 !== 1 ? [[f3 > 1 ? "Consigne : amasser" : "Les dons se font plus rares", (oc + regT + usage) * (f3 - 1)]] : [])], or: [["Aumônes des pèlerins", dons], ["Maisons d'Orient", or], ["Terres du Temple", terres], ["Rentes", rentes], ["Entretien des hommes", -solde], ["Entretien des forteresses", -fort]] } };
}
export function recrutement(S) {
  let n = 0; for (const i of maisons(S, estOc)) if (S.prov[i].maison.niv) n += [0, 1, 1.7, 2.5][S.prov[i].maison.niv];
  const r = repOccident(S), k = (S.prestige / 45) * (r ? 1 + val(r, "D") * .04 : .6) * (S.priv.regle ? 1.4 : .6) * (S.priv.croix ? 1.3 : 1) * (S.flags.regleStricte ? .85 : 1) * Sie.facteurRec(S);
  const base = r && !n ? .15 : 0; n = Math.pow(n, .82); return { ch: (n * .085 + base) * k, se: (n * .19 + base) * k };
}
export const ordresMax = S => 3 + (S.priv.regle ? 1 : 0) + (S.priv.omne ? 1 : 0);
export function securite(S) { let s = 0, n = 0; if (Sie.siecle(S) && !Sie.terreSainte(S)) return 30; for (const i of Sie.route(S)) { if (ami(S.prov[i].r)) s += 100 - S.prov[i].inf; n++; } return s / n; }
export function accueil(S, i) {
  const r = S.prov[i].r, L = []; const add = (n, v) => { if (Math.abs(v) >= .5) L.push([n, Math.round(v)]); };
  if (r === "temple") return { v: 100, det: [["Terre du Temple", 100]] };
  add("Réputation de l'Ordre", S.prestige * (estOc(i) ? .35 : .3)); add("Relation avec " + (souverain(S, r) || ROYAUMES[r].nom), (S.rel[r] || 0) * .5);
  add(estOc(i) ? "Attaches et quêtes" : "Services rendus", S.prov[i].lien || 0); if (estOc(i) && PROV[i].vois.some(v => S.prov[v]?.maison)) add("Maison voisine", 5); if (S.priv.regle) add("Ordre reconnu", 8); if (estOc(i)) add("Ce qu'on murmure", -Det.soupcon(S) * .1);
  return { v: borne(L.reduce((a, x) => a + x[1], 0)), det: L };
}
export const SEUIL = [0, 34, 48, 62], SEUIL_OR = [0, 12, 28, 42];
export function coutMaison(i, niv, S) { const n = S && niv === 1 ? maisons(S, estOc(i) ? estOc : estOr).length : 0; return Math.round(coutBase(i, niv) * (S ? Sie.cherte(S) : 1) * (1 + Math.max(0, n - 1) * (estOc(i) ? .11 : .15))); }
function coutBase(i, niv) { const w = PROV[i].w; return estOc(i) ? [0, 16 + 7 * w, 50 + 14 * w, 140 + 28 * w][niv] : [0, 28 + 8 * w, 100 + 16 * w, 280 + 30 * w][niv]; }
export const DUREE = [0, 1, 3, 5];
export const NOMS_NIV = { oc: ["", "Commanderie", "Grande commanderie", "Maison provinciale"], or: ["", "Maison fortifiée", "Tour", "Château"] };

// ---------- forces ----------
export const valeur = (ch, se) => ch + se * .3;
const FORT = [1, 1.15, 1.45, 2];
export function forceRoy(S, r) { return S.force[r] ?? 40; }
export function defenseLocale(S, i) { const r = S.prov[i].r, w = PROV[i].w; const b = r === "temple" ? 5 + 2.5 * w : (6 + 4.5 * w) * forceRoy(S, r) / 60; return b * (S.prov[i].rav > 0 ? .7 : 1); }
export function ost(S, r) { return r === "temple" || S.flags["captif_" + r] ? 0 : forceRoy(S, r) * .3; }
export const doc = (S, d) => S.doctrines?.[d] ? 1 : 0;
export function bonusChef(S, f) { return (f ? .85 + val(f, "G") * .04 + (niveau(f) - 1) * .02 : .85) * (1 + doc(S, "c1") * .08 + doc(S, "c3") * .1 + doc(S, "t3") * .06) * (S.flags.regleGuerre ? 1.1 : 1) * (S.priv.croix ? 1.1 : 1); }
export function rapport(S, m, plus) { // défense contre attaque, avec ou sans renfort envisagé
  const p = S.prov[m.cible], h = p.maison, c = h && enPoste(S, h.cmd) || chefGuerre(S); let L = [["Milice locale", defenseLocale(S, m.cible)]];
  if (m.type === "campagne") { L.push(["Barons et prince", ost(S, p.r)]); if (GRANDS_MURS[m.cible]) L.push(["Remparts de la ville", GRANDS_MURS[m.cible] * (1 + Math.max(0, annee(S) - 1140) * .012)]); }
  if (h) L.push(["Garnison du Temple", (valeur(h.ch, h.se) * bonusChef(S, c) * FORT[h.niv] + [0, 3, 9, 22][h.niv]) * (1 + doc(S, "t1") * .1 + doc(S, "p1") * .15)]);
  const s = plus || m.secours; if (s && (s.ch || s.se)) L.push(["Secours du Temple", masse(valeur(s.ch, s.se)) * bonusChef(S, chefGuerre(S))]);
  if (S.croise && (h || m.type === "campagne")) L.push(["Ost de " + S.croise.nom, S.croise.f]); const E = Riv.allieEntente(S, m); if (E) L.push(["Cavaliers de " + Riv.tete(S, E.r).n, forceRoy(S, E.r) * .24]); if (m.allie) L.push(["Renfort de " + (souverain(S, m.allie.r) || "nos alliés"), m.allie.f]); L = L.filter(x => x[1] > .4); return { d: L.reduce((a, x) => a + x[1], 0), a: m.force, det: L };
}
const GRANDS_MURS = { ant: 22, tyr: 20, jer: 12, acr: 14, tri: 14, asc: 12, tor: 8, cra: 8, sid: 6, bey: 6 };
export function verdict(q) { return q > 1.45 ? "Très favorable" : q > 1.1 ? "Favorable" : q > .85 ? "Incertain" : q > .6 ? "Défavorable" : "Désespéré"; }
// face à un grand prince, c'est toute son armée qui vient au secours d'une ville
export const secoursVille = (S, r) => HOSTILES.includes(r) ? forceRoy(S, r) * (grandChef(S, r) ? .85 : .16) : 0;
export function defenseSiege(S, i) { const r = S.prov[i].r, w = PROV[i].w; const nil = { cai: 2.6, ale2: 2.3, dmt: 2.1 }[i] || 1; /* le désert, les canaux, la crue et une foule immense */ return secoursVille(S, r) + nil * (Sie.siecle(S) ? 1.3 : 1) * (10 + 10 * w) * forceRoy(S, r) / 60 * essor(S) * (port(i) ? 1.45 : 1.25) * (S.prov[i].rav > 0 ? .75 : 1) * (1 - doc(S, "p3") * .18) * (1 - .65 * Math.min(1, S.sieges.find(s => s.cible === i)?.usure || S.attente?.find(a => a.quoi === "siege" && a.x.cible === i)?.x.usure || 0)); }
// l'ennemi s'organise avec le temps, et d'autant plus que les Latins avancent
export function essor(S) { const n = Object.keys(S.prov).filter(i => estOr(i) && ami(S.prov[i].r)).length; const an = annee(S); return (an >= 1188 && !S.proces ? Sie.essor3(an) : 1 + (an - 1119) * .012) + Math.max(0, n - 27) * .085 + hommesOrient(S).ch / 300; }
export function aideRoi(S, i) { // prince latin voisin prêt à venir
  let b = null; for (const v of [i, ...PROV[i].vois]) { const r = S.prov[v]?.r; if (LATINS.includes(r) && (S.rel[r] || 0) >= 30 && !S.flags["captif_" + r]) { const x = forceRoy(S, r) * .4; if (!b || x > b.f) b = { r, f: x }; } } return b;
}

// ---------- partie ----------
export function nouvelle(graine = Math.floor(Math.random() * 1e9), an = 1119) {
  const S = { v: 1, graine, rng: graine | 0, tour: 0, or: { or: 55, oc: 0 }, reserve: { ch: 0, se: 0 }, prestige: 7, faveur: 3, cohesion: 72, prov: {}, rel: {}, force: {}, freres: {}, maitre: null, lieu: "or", voyage: 0, offices: { senechal: null, marechal: null, tresorier: null, precepteur: null, procureur: null }, convois: [], menaces: [], sieges: [], flags: {}, vus: {}, priv: {}, faits: {}, codex: {}, journal: [], file: [], rentes: { or: 0, oc: 0 }, dettes: [], ordres: 3, doctrines: {}, xpGuerre: 0, attente: [], pref: "grandes", desseins: [], rivaux: {}, tetes: {}, sait: {}, envie: {}, dossier: {}, regions: {}, prisonniers: [], ententes: [], fini: null, regnes: [], stats: { batailles: 0, victoires: 0, pelerins: 0 }, frac: { ch: 0, se: 0 } };
  for (const p of CARTE.provinces) S.prov[p.id] = { r: p.r }; for (const i in S.prov) if (estOr(i)) { S.prov[i].inf = INSECURITE0[i] ?? 50; S.prov[i].rav = 0; }
  for (const i in LIENS0) S.prov[i].lien = LIENS0[i];
  for (const r in ROYAUMES) { S.rel[r] = ROYAUMES[r].rel ?? 0; if (ROYAUMES[r].f) S.force[r] = ROYAUMES[r].f; }
  if (an >= 1188) return Sie.depart1188(S); if (an >= 1152) return depart1152(S);
  for (const d of FONDATEURS) { const f = creerFrere(S, d, true); if (!S.maitre) { S.maitre = f.id; f.loy = 100; } }
  S.prov.jer.maison = { niv: 1, ch: 9, se: 12, cmd: null }; S.regnes.push({ f: S.maitre, t: 0 });
  const ids = Object.keys(S.freres); S.offices.marechal = ids[1]; S.offices.tresorier = ids[2];
  S.desseinsChoix = ["route", "cinq", "tyr"]; S.ordres = ordresMax(S);
  Riv.majRivaux(S); declencher(S, "ouverture"); return S;
}
function depart1152(S) { // la situation du printemps 1152, telle que l'histoire l'a laissée
  S.tour = ETAPE; S.etape = 1; const R = (r, ...l) => l.forEach(i => { S.prov[i].r = r; }); R("jerusalem", "tyr", "gaz"); R("alep", "ede", "tur", "har", "maa"); R("portugal", "por", "lis"); R("barcelone", "ler", "ara", "sar2"); S.flags = { zengi: 37, nur: 110, croisade: 108, regleStricte: 1 }; S.faits = { naplouse: 3, maisonOc: 38, regle: 39, omne: 80, milites: 99, militia: 104, croix: 112, prise_tyr: 21, maitre2: 69, perte_edesse: 103 }; for (const p of PRIVILEGES) S.priv[p.id] = true;
  for (const id of CHRONIQUE) if (!EVENEMENTS[id].suite) S.vus[id] = 1; for (const id of ["partage", "fouilles", "m_por", "m_ara", "m_lis", "m_ler"]) S.vus[id] = 1; for (const [h, a, b, c] of [["Hugues de Payns", 0, T(1136, 1), "s'est éteint de vieillesse"], ["craon", T(1136, 1), T(1149, 0), "est mort à Jérusalem"], ["barres", T(1149, 0), T(1152, 0), "a quitté l'Ordre pour Clairvaux"]]) { const f = creerFrere(S, HISTORIQUES[h] || FONDATEURS[0], true); f.vif = false; f.mort = b; f.cause = c; f.entree = 0; S.regnes.push({ f: f.id, t: a, fin: b }); }
  const m = creerFrere(S, HISTORIQUES.tramelay, true); S.maitre = m.id; m.loy = 100; m.xp = 130; S.regnes.push({ f: m.id, t: T(1152, 0) }); const s = creerFrere(S, HISTORIQUES.montbard, true), rov = creerFrere(S, HISTORIQUES.rovira, true), has = creerFrere(S, HISTORIQUES.hastings, true); has.lieu = rov.lieu = "oc"; S.arrives = { hastings: 1 }; const L = Array.from({ length: 8 }, () => frereHasard(S)); const pr = (k, oc) => { const f = L.sort((a, b) => val(b, k) - val(a, k)).shift(); f[k] = Math.max(f[k], 7); f.xp += 30; f.loy = 72; if (oc) f.lieu = "oc"; return f.id; };
  S.offices = { senechal: s.id, marechal: pr("G"), tresorier: pr("A"), precepteur: pr("D", 1), procureur: pr("D", 1) }; const M = (i, niv, ch = 0, se = 0) => { S.prov[i].maison = { niv, ch, se, cmd: null }; if (estOc(i)) S.prov[i].lien = 22; };
  M("jer", 2, 42, 66); M("gaz", 2, 26, 44); M("ama", 2, 18, 30); M("acr", 1, 12, 20); M("jaf", 1, 9, 18); for (const [i, n] of [["cha", 2], ["idf", 2], ["pic", 1], ["fla", 1], ["art", 1], ["nor", 1], ["anj", 1], ["poi", 1], ["sai", 1], ["bou", 2], ["lan", 2], ["pro", 2], ["rou", 2], ["toul", 1], ["com", 1]]) M(i, n); for (const [i, n] of [["lon", 2], ["mer", 1], ["yor", 1], ["bar", 2], ["ara", 2], ["por", 1], ["ler", 2]]) M(i, n);
  S.regions = { angleterre: { t: T(1128, 1), m: has.id, cons: "queter", or: 20, front: 0 }, iberie: { t: T(1131, 0), m: rov.id, cons: "special", or: 20, front: 15 } }; Object.assign(S, { prestige: 54, faveur: 58, cohesion: 66, or: { or: 430, oc: 340 }, reserve: { ch: 6, se: 14 }, rentes: { or: 6, oc: 14 }, xpGuerre: 8, doctrines: { c1: 1, p1: 1 }, codex: {} }); Object.assign(S.rel, { roi: 22, champagne: 24, flandre: 14, angleterre: 10, anjou: 10, barcelone: 26, toulouse: 8, jerusalem: 24, tripoli: 14, antioche: 12, leon: 8 }); S.force.edesse = 10; S.force.alep = 88; S.force.antioche = 48;
  for (const i in S.prov) if (estOr(i) && ami(S.prov[i].r)) S.prov[i].inf = Math.max(12, S.prov[i].inf - 26); for (const [t, x] of [[0, "Hugues de Payns et huit compagnons jurent de garder les routes."], [39, "Le concile de Troyes donne sa Règle à l'Ordre."], [80, "Omne datum optimum : l'Ordre ne dépend plus que du pape."], [103, "Édesse tombe aux mains de Zengi."], [117, "La deuxième croisade échoue devant Damas."]]) S.journal.push({ t, txt: x, ton: "" }); for (const k of ["paques", "temple", "troyes", "omne", "edesse", "croisade", "manteau", "gaza", "barres"]) S.codex[k] = S.tour;
  S.desseinsChoix = ["ascalon", "respect", "provinces"]; S.ordres = ordresMax(S); Riv.majRivaux(S); S.regulier = { dest: "acr" }; declencher(S, "reprise52"); return S;
}
export const oui = msg => ({ ok: true, msg }), non = msg => ({ ok: false, msg });
export function noter(S, txt, ton = "") { S.journal.push({ t: S.tour, txt, ton, ...(S.proces ? { q: S.proces.quand } : {}) }); if (S.journal.length > 420) S.journal.splice(0, 60); }
// ce que la chronique illustrée retiendra (js/chronique.js) : les grandes scènes et ce que l'on y a décidé, les villes, les batailles
export function annale(S, o) { if (S.demo || S.proces) return; const A = S.annales ||= []; A.push({ t: S.tour, ...o }); if (A.length > 340) { const i = A.findIndex(x => x.k === "v" ? !["jer", "acr", "asc", "ant"].includes(x.i) : x.k === "s" && !x.r); A.splice(i < 0 ? 0 : i, 1); } }
export function ouvrirCodex(S, id) { if (id && !S.codex[id]) S.codex[id] = S.tour || .1; }
export function appliquer(S, e) {
  if (!e) return; for (const k in e) { const v = e[k]; if (k === "proc") { appliquerP(S, v); continue; }
    if (k === "or") S.or.or += v; else if (k === "oc") S.or.oc += v; else if (k === "prestige" || k === "faveur" || k === "cohesion") S[k] = borne(S[k] + gainReel(S, k, v));
    else if (k === "ch" || k === "se") { const m = plusGrande(S); if (m) S.prov[m].maison[k] = Math.max(0, S.prov[m].maison[k] + v); } else if (k === "rch") S.reserve.ch = Math.max(0, S.reserve.ch + v); else if (k === "rse") S.reserve.se = Math.max(0, S.reserve.se + v);
    else if (k === "rel") for (const r in v) { if (HOSTILES.includes(r) && S.tetes) Riv.retenir(S, r, v[r], S.raison || (v[r] > 0 ? "Vos présents" : "Un affront")); else S.rel[r] = borneR((S.rel[r] || 0) + v[r]); } else if (k === "accuse") Det.accuser(S, v); else if (k === "envie") for (const r in v) S.envie[r] = borne((S.envie[r] || 0) + v[r]); else if (k === "lien") for (const p in v) S.prov[p].lien = (S.prov[p].lien || 0) + v[p];
    else if (k === "force") for (const r in v) S.force[r] = Math.max(10, (S.force[r] || 40) + v[r]); else if (k === "renteOr") S.rentes.or += v; else if (k === "renteOc") S.rentes.oc += v; else if (k === "route") for (const i of ROUTE) S.prov[i].inf = borne(S.prov[i].inf - v, 4, 96);
  }
}
// plus la réputation est haute, plus il est dur de l'augmenter encore
export function gainReel(S, k, v) { return v <= 0 || k === "cohesion" ? v : v * Math.max(.25, Math.min(1.1, 1.25 - S[k] / 95)); }
export function plusGrande(S) { let b = null, x = -1; for (const i of maisons(S, estOr)) { const m = S.prov[i].maison, v = valeur(m.ch, m.se); if (v > x) { x = v; b = i; } } return b; }

function payerOrdre(S, n = 1) { S.ordres -= n; }
const sansOrdre = (S, n = 1) => S.ordres < n ? non(n > 1 ? `Il faut ${n} ordres cette saison.` : "Plus d'ordre cette saison.") : null;

export const ACTIONS = {
  quete(S, i) {
    const e = sansOrdre(S); if (e) return e; const r = repOccident(S); if (!r) return non("Il faut le Maître ou un précepteur en Occident."); if (S.prov[i].quete === S.tour) return non("Déjà quêté ici cette saison.");
    payerOrdre(S); const d = val(r, "D"), rec = S.prov[i].quete && S.tour - S.prov[i].quete < 4 ? .5 : 1, g = Math.round((6 + PROV[i].w * 2.6) * (.55 + d * .08) * (.7 + S.prestige / 110) * (S.priv.milites ? 1.5 : 1) * rec * entre(S, .8, 1.2)), l = Math.round((6 + d * 1.1) * rec);
    S.prov[i].quete = S.tour; S.prov[i].lien = Math.min(60, (S.prov[i].lien || 0) + l); S.or.oc += g; appliquer(S, { rel: { [S.prov[i].r]: 2 } });
    return oui(`${r.nom} quête ${enProv(PROV[i])} : ${g} besants, accueil +${l}.`);
  },
  fonder(S, i) {
    const p = S.prov[i], or = estOr(i); if (p.maison) return non("L'Ordre y tient déjà une maison."); const e = sansOrdre(S); if (e) return e; if (or && !ami(p.r)) return non("Terre ennemie."); if (!(or ? repOrient(S) : repOccident(S))) return non(or ? "Personne pour décider en Orient : nommez un sénéchal ou un maréchal." : "Il faut le Maître ou un précepteur en Occident.");
    const a = accueil(S, i).v, s = (or ? SEUIL_OR : SEUIL)[1]; if (a < s) return non(`Accueil insuffisant : ${Math.round(a)} sur ${s}.`); const c = coutMaison(i, 1, S), k = or ? "or" : "oc"; if (S.or[k] < c) return non(`Il manque ${Math.ceil(c - S.or[k])} besants.`);
    let g = { ch: 0, se: 0 }; if (or) { const b = plusGrande(S), m = b && S.prov[b].maison; if (!m || m.ch < 5) return non("Il faut au moins 5 chevaliers dans une maison pour en détacher."); g = { ch: Math.min(3, m.ch - 2), se: Math.min(6, m.se) }; m.ch -= g.ch; m.se -= g.se; }
    payerOrdre(S); S.or[k] -= c; p.maison = { niv: 0, ch: g.ch, se: g.se, cmd: null, chantier: { niv: 1, fin: S.tour + 1 } }; if (!S.faits.maisonOc && !or) S.faits.maisonOc = S.tour;
    noter(S, `Fondation d'une maison ${enProv(PROV[i])}.`, "bon"); return oui(`Les travaux commencent ${aVille(PROV[i].ville)}.`);
  },
  agrandir(S, i) {
    const m = S.prov[i].maison, or = estOr(i); if (!m || m.chantier) return non("Travaux déjà en cours."); if (m.niv >= 3) return non("Niveau maximal."); const e = sansOrdre(S); if (e) return e; const n = m.niv + 1, a = accueil(S, i).v, s = (or ? SEUIL_OR : SEUIL)[n]; if (a < s) return non(`Accueil insuffisant : ${Math.round(a)} sur ${s}.`);
    const c = coutMaison(i, n, S), k = or ? "or" : "oc"; if (S.or[k] < c) return non(`Il manque ${Math.ceil(c - S.or[k])} besants.`); payerOrdre(S); S.or[k] -= c; m.chantier = { niv: n, fin: S.tour + DUREE[n] }; return oui(`Chantier ouvert : ${NOMS_NIV[or ? "or" : "oc"][n].toLowerCase()} dans ${pl(DUREE[n], "saison")}.`);
  },
  enroler(S, i) {
    const m = S.prov[i].maison; if (!m || !estOr(i)) return non("Il faut une maison en Orient."); const e = sansOrdre(S); if (e) return e; const n = 6 + PROV[i].w * 2, c = n * 3; if (S.or.or < c) return non(`Il faut ${c} besants.`); payerOrdre(S); S.or.or -= c; m.se += n; return oui(`${n} sergents et turcoples rejoignent ${PROV[i].ville}.`);
  },
  deplacer(S, a, b, ch, se) {
    const A = S.prov[a]?.maison, B = S.prov[b]?.maison; if (!A || !B) return non("Il faut deux maisons."); ch = Math.min(ch, A.ch); se = Math.min(se, A.se); if (!ch && !se) return non("Personne à déplacer."); A.ch -= ch; A.se -= se; B.ch += ch; B.se += se; return oui(`${pl(ch, "chevalier")} et ${pl(se, "sergent")} vont ${aVille(PROV[b].ville)}.`);
  },
  congedier(S, i, ch, se) { // des hommes en trop repassent la mer et attendent en Occident
    const m = S.prov[i]?.maison; if (!m) return non("Il faut une maison."); if (saison(S) === 3) return non("La mer est fermée en hiver."); ch = Math.min(ch, m.ch); se = Math.min(se, m.se); if (!ch && !se) return non("Personne à renvoyer."); m.ch -= ch; m.se -= se; S.reserve.ch += ch; S.reserve.se += se; return oui(`${pl(ch, "chevalier")} et ${pl(se, "sergent")} rentrent en Occident. Ils y coûtent bien moins cher.`);
  },
  passage(S, { or, ch, se, dest }) {
    if (saison(S) === 3) return non("La mer est fermée en hiver."); const it = Pro.italieArmee(S), e = it ? null : sansOrdre(S); if (e) return e; or = Math.min(Math.round(or), Math.floor(S.or.oc)); ch = Math.min(ch, S.reserve.ch); se = Math.min(se, S.reserve.se); if (!or && !ch && !se) return non("Rien à embarquer."); if (!S.prov[dest]?.maison) return non("Choisissez une maison d'arrivée.");
    const p = maisons(S, i => estOc(i) && port(i) && S.prov[i].maison.niv > 0).length, f = p ? 0 : 12; if (S.or.oc - or < f) return non(`Sans maison dans un port, il faut garder ${f} besants pour louer un navire.`); if (!it) payerOrdre(S); S.or.oc -= or + f; S.reserve.ch -= ch; S.reserve.se -= se;
    S.convois.push({ or, ch, se, dest, arr: S.tour + 1, risque: risqueMer(S) }); return oui("Le convoi prend la mer. Arrivée la saison prochaine.");
  },
  regulier(S) {
    if (S.regulier) { S.regulier = null; return oui("Les passages réguliers s'arrêtent."); } if (!S.priv.regle) return non("Il faut d'abord une Règle."); S.regulier = { dest: plusGrande(S) }; return oui("Un convoi partira chaque printemps et chaque été.");
  },
  voyage(S) {
    if (saison(S) === 3) return non("La mer est fermée en hiver."); if (S.voyage > S.tour) return non("Le Maître est déjà en mer."); const e = sansOrdre(S); if (e) return e; payerOrdre(S); S.lieu = S.lieu === "or" ? "oc" : "or"; S.voyage = S.tour + 1; maitre(S).lieu = S.lieu; return oui(S.lieu === "oc" ? "Le Maître embarque pour l'Occident." : "Le Maître repart pour la Terre sainte.");
  },
  rome(S) {
    const e = sansOrdre(S); if (e) return e; const r = repOccident(S) || officier(S, "procureur"); if (!r) return non("Personne ne peut plaider : il faut le Maître, un précepteur ou un procureur en Occident."); const c = 20; const k = S.or.oc >= c ? "oc" : S.or.or >= c ? "or" : null; if (!k) return non(`Il faut ${c} besants.`); if (S.flags.rome === S.tour) return non("Déjà plaidé cette saison."); payerOrdre(S); S.or[k] -= c; S.flags.rome = S.tour;
    const g = Math.max(1, Math.round((1.2 + (val(r, "D") + val(r, "P")) * .13) * (1.15 - S.faveur / 140) * entre(S, .8, 1.2))); appliquer(S, { faveur: g }); return oui(`${r.nom} plaide la cause de l'Ordre : faveur +${g}.`);
  },
  privilege(S, id) {
    const p = PRIVILEGES.find(x => x.id === id), k = PRIVILEGES.indexOf(p); if (S.priv[id]) return non("Déjà obtenu."); if (k && !S.priv[PRIVILEGES[k - 1].id]) return non("Il faut d'abord obtenir le privilège précédent."); if (k && S.tour - S.faits[PRIVILEGES[k - 1].id] < 10) return non("Rome est lente. Laissez passer deux ans et demi entre deux grâces."); if (S.faveur < p.f) return non(`Faveur insuffisante : ${Math.round(S.faveur)} sur ${p.f}.`); if (S.prestige < p.p) return non(`Prestige insuffisant : ${Math.round(S.prestige)} sur ${p.p}.`); if (!repOccident(S)) return non("Il faut le Maître ou un précepteur en Occident."); const e = sansOrdre(S); if (e) return e; payerOrdre(S);
    if (id === "regle") { declencher(S, "concile"); return oui("Le pape convoque un concile."); } obtenirPriv(S, id); return oui(`${p.n} : le pape accorde sa grâce.`);
  },
  negocier(S, r) {
    const e = sansOrdre(S); if (e) return e; const f = bloc(r) === "occident" ? repOccident(S) : repOrient(S); if (!f) return non("Personne sur place pour négocier."); if (S.flags["neg_" + r] === S.tour) return non("Déjà reçu cette saison."); const k = bloc(r) === "occident" ? "oc" : "or", c = 10; if (S.or[k] < c) return non(`Il faut ${c} besants de présents.`); payerOrdre(S); S.or[k] -= c; S.flags["neg_" + r] = S.tour; S.raison = "Vos ambassades"; const g = Math.round((3 + val(f, "D") * .7) * (S.rel[r] > 40 ? .6 : 1) * entre(S, .8, 1.2)); appliquer(S, { rel: { [r]: g } }); delete S.raison; return oui(`${f.nom} est reçu : ${HOSTILES.includes(r) ? "estime" : "relation"} +${g}.`);
  },
  treve(S, r) {
    const e = sansOrdre(S); if (e) return e; const f = repOrient(S); if (!f) return non("Personne sur place pour négocier."); if (S.rel["treve_" + r] > S.tour) return non("Une trêve court déjà."); const c = 40; if (S.or.or < c) return non(`Il faut ${c} besants.`); payerOrdre(S); S.or.or -= c; ouvrirCodex(S, "usama"); const p = (.3 + val(f, "D") * .05 + (S.rel[r] || 0) / 170) * Riv.facteurR(S, r, "treve") * (Riv.butDe(S, r).k === "paix" ? 1.4 : 1); if (rnd(S) > p) { return oui(`${nomRoyaume(S, r)} garde les présents et refuse la trêve.`); } S.rel["treve_" + r] = S.tour + 8; S.treves = (S.treves || 0) + 1; if (S.treves > 1) Det.accuser(S, "infideles"); S.raison = "Une trêve jurée"; appliquer(S, { faveur: -2, rel: { [r]: 10, jerusalem: -3 } }); delete S.raison; noter(S, `Trêve de deux ans avec ${nomRoyaume(S, r)}.`, "bon"); return oui("Trêve jurée pour deux ans.");
  },
  secourir(S, id, prises) { // prises : {pid:[ch,se]}
    const m = S.menaces.find(x => x.id === id); if (!m) return non("La menace est passée."); if (!m.secours) { const e = sansOrdre(S); if (e) return e; } else for (const p in m.secours.de) { const M = S.prov[p].maison; if (M) { M.ch += m.secours.de[p][0]; M.se += m.secours.de[p][1]; } }
    let ch = 0, se = 0; const de = {}; for (const p in prises) { const M = S.prov[p].maison; if (!M) continue; const a = Math.min(prises[p][0], M.ch), b = Math.min(prises[p][1], M.se); if (a + b) { M.ch -= a; M.se -= b; de[p] = [a, b]; ch += a; se += b; } }
    if (!m.secours) { if (!ch && !se) return non("Personne ne part."); payerOrdre(S); } m.secours = ch + se ? { ch, se, de } : null; return oui(ch + se ? `${pl(ch, "chevalier")} et ${pl(se, "sergent")} partent au secours ${deVille(PROV[m.cible].ville)}.` : "Les secours rentrent.");
  },
  assieger(S, i, prises, roi, mode = "assaut") {
    if (saison(S) === 3) return non("On ne met pas le siège en hiver."); const e = sansOrdre(S, 2); if (e) return e; if (ami(S.prov[i].r)) return non("Terre amie."); if (S.sieges.length) return non("Un siège est déjà en cours."); if (S.flags.siege && S.tour - S.flags.siege < 4) return non("L'ost doit se refaire : un siège par an au plus."); if (!repOrient(S)) return non("Personne pour mener le siège en Orient."); const c = 30 + PROV[i].w * 8; if (S.or.or < c) return non(`Il faut ${c} besants pour l'ost.`);
    let ch = 0, se = 0; const de = {}; for (const p in prises) { const M = S.prov[p].maison; if (!M) continue; const a = Math.min(prises[p][0], M.ch), b = Math.min(prises[p][1], M.se); if (a + b) { M.ch -= a; M.se -= b; de[p] = [a, b]; ch += a; se += b; } } if (!ch) return non("Il faut des chevaliers pour mener un siège.");
    payerOrdre(S, 2); const rv = S.prov[i].r; if (S.rel["treve_" + rv] > S.tour) rompreTreve(S, rv); Sie.rompre(S); S.flags.siege = S.tour || .1; S.or.or -= c; const R0 = roi && aideRoi(S, i); S.sieges.push({ cible: i, ch, se, de, roi: R0?.r || null, aide: (R0?.f || 0) + (S.croise?.f || 0), mode, usure: 0 }); return oui(mode === "blocus" ? `Le blocus ${deVille(PROV[i].ville)} commence.` : `L'ost marche sur ${laVille(PROV[i].ville)}.`);
  },
};
Object.assign(ACTIONS, {
  appeler(S, id) {
    const m = S.menaces.find(x => x.id === id); if (!m || m.allie) return non("Impossible."); const e = sansOrdre(S); if (e) return e; const c = allieDispo(S, m); if (!c) return non("Aucun prince ami n'est assez proche ou assez bien disposé."); payerOrdre(S); if (rnd(S) < .35 + (S.rel[c] || 0) / 110) { m.allie = { r: c, f: Math.round(forceRoy(S, c) * .3) }; S.rel[c] = borne(S.rel[c] - 6, -100, 100); return oui(`${souverain(S, c)} envoie ses chevaliers.`); } return oui(`${souverain(S, c)} a promis, puis s'est ravisé.`);
  },
  assaut(S) { const s = S.sieges[0]; if (!s || s.mode !== "blocus") return non("Pas de blocus en cours."); if (saison(S) === 3) return non("On ne donne pas l'assaut en hiver."); const e = sansOrdre(S); if (e) return e; payerOrdre(S); s.mode = "assaut"; return oui("Les échelles sont prêtes. L'assaut sera donné en fin de saison."); },
  lever(S) { const s = S.sieges[0]; if (!s) return non("Pas de siège."); S.sieges = []; rentrer(S, s); return oui("Le camp est levé. Les hommes rentrent."); },
  doctrine(S, id, D) { const k = +id[1], c = D[id].c; if (S.doctrines[id]) return non("Déjà adoptée."); if (k > 1 && !S.doctrines[id[0] + (k - 1)]) return non("Il faut d'abord la précédente."); if (S.xpGuerre < c) return non(`Il faut ${c} d'expérience de guerre.`); S.xpGuerre -= c; S.doctrines[id] = S.tour || .1; appliquer(S, { cohesion: 2 }); noter(S, `Nouvelle doctrine : ${D[id].n}.`, "bon"); return oui(`${D[id].n} : la doctrine est adoptée.`); },
  rapprocher(S, a, b) { const e = chap(S); if (e) return e; const A = S.freres[a], B = S.freres[b], c = A.traits.some(t => B.traits.includes(TRAITS[t].contre)); lier(S, a, b, c ? 7 : 13); return oui(`${A.nom} et ${B.nom} partagent la même écuelle cette saison. ${c ? "Ce n'est pas facile." : "Le lien se resserre."}`); },
  former(S, a, b) { const A = S.freres[a], B = S.freres[b]; const [m, e] = val(A, "G") + niveau(A) >= val(B, "G") + niveau(B) ? [A, B] : [B, A]; const x = chap(S); if (x) return x; const g = 6 + val(m, "G") + niveau(m); e.xp += g; lier(S, a, b, 5); return oui(`${m.nom} entraîne ${e.nom} : +${g} d'expérience.`); },
  ecouter(S, a) { const x = chap(S); if (x) return x; const A = S.freres[a]; const g = 7 + Math.round(val(maitre(S), "D") * .7 + val(maitre(S), "P") * .3); A.loy = borne(A.loy + g); lier(S, a, S.maitre, 4); return oui(`${A.nom} a pu parler. Loyauté +${g}.`); },
});
Object.assign(ACTIONS, Riv.ACTIONS_R, Det.ACTIONS_D, Pro.ACTIONS_P);
export function rompreTreve(S, r) { delete S.rel["treve_" + r]; Riv.retenir(S, r, -32, "Vous avez rompu la trêve", true); for (const h of Riv.presentsR(S)) if (h !== r) Riv.retenir(S, h, -8, "Votre parole ne vaut rien"); appliquer(S, { prestige: -5, faveur: -3 }); Det.accuser(S, "parjure"); noter(S, `L'Ordre rompt la trêve avec ${nomRoyaume(S, r)}.`, "mauvais"); }
function chap(S) { if (S.chap === S.tour + 1) return non("Le chapitre a déjà eu lieu cette saison."); S.chap = S.tour + 1; return null; }
export const chapitreLibre = S => S.chap !== S.tour + 1;
export function allieDispo(S, m) { const r0 = S.prov[m.cible].r; return LATINS.filter(r => r !== r0 && (S.rel[r] || 0) >= 12 && !S.flags["captif_" + r] && Object.values(S.prov).some(p => p.r === r)).sort((a, b) => forceRoy(S, b) - forceRoy(S, a))[0] || null; }
export function risqueMer(S) { const t = officier(S, "tresorier"), p = maisons(S, i => estOc(i) && port(i)).length; return Math.max(.02, [.08, .06, .2, 1][saison(S)] * (p ? .7 : 1) * (t ? 1 - val(t, "A") * .03 : 1) * (Pro.italieArmee(S) ? .5 : 1)); }
// passé un certain nombre, l'eau et le fourrage manquent : la foule ne pèse plus autant
export const masse = v => v <= 80 ? v : 80 * Math.pow(v / 80, .55);
export function rapportSiege(S, i, ch, se, roi) { const R0 = roi && aideRoi(S, i), L = [["Ost du Temple", masse(valeur(ch, se)) * bonusChef(S, chefGuerre(S))]]; if (R0) L.push(["Ost princier", R0.f]); if (S.croise) L.push(["Ost de " + S.croise.nom, S.croise.f]); return { a: L.reduce((x, y) => x + y[1], 0), d: defenseSiege(S, i), det: L }; }
export function assiegeable(S, i) { return estOr(i) && !ami(S.prov[i].r) && S.prov[i].r !== "byzance" && PROV[i].vois.some(v => S.prov[v] && ami(S.prov[v].r)); }
export function obtenirPriv(S, id) {
  const p = PRIVILEGES.find(x => x.id === id); S.priv[id] = true; if (id === "regle") { S.reserve.ch += 8; S.reserve.se += 16; } S.faits[id] = S.tour; annale(S, { k: "p", id }); appliquer(S, { prestige: 6, cohesion: 5 }); noter(S, `L'Ordre obtient : ${p.n}.`, "bon"); ouvrirCodex(S, id === "omne" ? "omne" : id === "croix" ? "manteau" : id === "regle" ? "troyes" : "bulles");
  S.file.push({ type: "rapport", titre: p.n, img: "clefs", ton: "bon", txt: `${p.d}${id === "regle" ? "\n\nHuit chevaliers et seize sergents prennent l'habit et attendent un navire." : ""}\n\nDans l'histoire : ${p.histTxt}.`, codex: id === "omne" ? "omne" : id === "croix" ? "manteau" : id === "regle" ? "troyes" : "bulles" });
}

// ---------- événements ----------
export function declencher(S, id, ctx) { const E = EVENEMENTS[id]; if (!E) throw new Error("évènement inconnu " + id); S.vus[id] = S.tour || .1; S.file.push({ type: "evt", id, ctx: ctx || (E.ctx ? E.ctx(S) : null) }); if (E.avant) E.avant(S); // ce que le monde fait, quel que soit votre choix
  ouvrirCodex(S, E.codex); }
export { rentrer, pertes, tirePoids };
export function choixDispo(S, ev) { const E = EVENEMENTS[ev.id]; const L = E.choix(S, ev.ctx).map(c => { let bloque = null; const e = c.eff || {}; if (e.or < 0 && S.or.or + e.or < 0) bloque = "Pas assez d'or en Orient"; if (e.oc < 0 && S.or.oc + e.oc < 0) bloque = "Pas assez d'or en Occident"; if (e.proc?.or < 0 && caisseP(S) + e.proc.or < 0) bloque = `Il faut ${-e.proc.or} besants`; if (c.si === false) bloque = c.sinon || "Impossible"; return { ...c, bloque }; }); if (L.every(c => c.bloque)) L.push({ l: "Reconnaître que nous n'y pouvons rien", eff: { cohesion: -3, prestige: -1 }, bloque: null }); return L; }
export function choisir(S, k) {
  const ev = S.file[0], c = choixDispo(S, ev)[k]; if (!c || c.bloque) return null; S.file.shift(); S.raison = EVENEMENTS[ev.id].titre; appliquer(S, c.eff); const E = EVENEMENTS[ev.id], note = /^(avéré|débattu)$/.test(E.statut || "") || ev.id.startsWith("h_"), qui = note ? E.pers?.(S, ev.ctx)?.filter(i => S.freres[i]) : null; const t = c.fx ? c.fx(S) : null; delete S.raison; if (note) annale(S, { k: "s", id: ev.id, l: c.l, ...(typeof t === "string" && t.length < 460 ? { r: t } : {}), ...(qui?.length ? { p: qui } : {}) }); if (c.note) noter(S, c.note, c.ton || "");
  if (t) S.file.unshift({ type: "rapport", titre: EVENEMENTS[ev.id].titre, img: EVENEMENTS[ev.id].img, txt: t, suite: true }); return true;
}

// ---------- élection ----------
function preparerElection(S, mort) {
  const V = vivants(S); if (!V.length) { S.fini = { cause: "extinction" }; return; } while (vivants(S).filter(f => !f.captif).length < 3) frereHasard(S); const L = vivants(S).filter(f => !f.captif).map(f => ({ f, s: val(f, "G") * 1.1 + val(f, "A") + val(f, "D") * 1.1 + val(f, "P") * .9 + (posteDe(S, f.id) ? 5 : 0) + (S.offices.senechal === f.id ? 4 : 0) + (f.traits.includes("ambitieux") ? 3 : 0) + (age(S, f) > 62 ? -7 : 0) + (f.hist ? 3 : 0) + (f.nom === "Robert de Craon" ? 6 : 0) + entre(S, 0, 5) })).sort((a, b) => b.s - a.s).slice(0, 3);
  const w = L.map(x => Math.pow(x.s, 2.2)), tot = w.reduce((a, b) => a + b), vo = L.map(() => 0); for (let i = 0; i < 13; i++) { let r = rnd(S) * tot, k = 0; while ((r -= w[k]) > 0 && k < w.length - 1) k++; vo[k]++; }
  S.file.push({ type: "election", mort, cands: L.map((x, k) => ({ id: x.f.id, voix: vo[k] })), peser: 3 }); ouvrirCodex(S, "electeurs");
}
export function elire(S, soutien) { // soutien : [n,n,n], total <= 3, déplace des voix
  const E = S.file[0], v = E.cands.map((c, k) => c.voix + (soutien[k] || 0)); let n = soutien.reduce((a, b) => a + b, 0); while (n > 0) { let k = -1; for (let i = 0; i < v.length; i++) if (!(soutien[i] > 0) && v[i] > 0 && (k < 0 || v[i] > v[k])) k = i; if (k < 0) for (let i = 0; i < v.length; i++) if (v[i] > 0 && (k < 0 || v[i] < v[k])) k = i; v[k]--; n--; }
  let g = 0; v.forEach((x, k) => { if (x > v[g]) g = k; }); const fav = E.cands.reduce((b, c, k) => c.voix > E.cands[b].voix ? k : b, 0); S.file.shift(); const f = S.freres[E.cands[g].id]; libererPoste(S, f.id); S.maitre = f.id; f.loy = 100; if (S.lieu !== f.lieu) { S.lieu = f.lieu; } S.regnes.push({ f: f.id, t: S.tour }); if (!S.faits.maitre2) S.faits.maitre2 = S.tour;
  if (g !== fav) appliquer(S, { cohesion: -4 }); E.cands.forEach((c, k) => { if (k !== g) { const x = S.freres[c.id]; const d = (x.traits.includes("ambitieux") || x.traits.includes("orgueilleux") ? 16 : 7) + (k === fav ? 6 : 0); x.loy = borne(x.loy - d); lier(S, x.id, f.id, -10); } });
  noter(S, `${f.nom} est élu Maître de l'Ordre par ${v[g]} voix sur 13.`, "bon"); const dispo = Object.keys(DESSEINS).filter(d => !(DESSEINS[d].des > S.tour) && !S.desseins.some(x => x.id === d) && avancement(S, d)[0] < DESSEINS[d].but); S.desseinsChoix = melange(S, dispo).slice(0, 3); S.file.unshift({ type: "rapport", titre: `${f.nom}, ${ordinal(S.regnes.length)} Maître`, img: "sceau", ton: "bon", portrait: f.id, txt: `Treize électeurs ont voté : ${E.cands.map((c, k) => `${S.freres[c.id].nom} ${v[k]}`).join(", ")}.\n\nLe nouveau Maître prête serment. Un règne commence.` }); return f;
}
const ordinal = n => n === 1 ? "premier" : ["", "", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième"][n] || n + "e";
function melange(S, l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
export function mourir(S, f, cause) { // pendant les années qui passent vite, on ne s'arrête que pour le Maître
  if (!f.vif) return; const p = posteDe(S, f.id); f.vif = false; f.mort = S.tour; f.cause = cause; libererPoste(S, f.id); noter(S, `${f.nom} ${cause}.`, "mauvais"); if (f.id === S.maitre) { const r = S.regnes[S.regnes.length - 1]; r.fin = S.tour; appliquer(S, { cohesion: -5 }); preparerElection(S, f.id); } else if (p && !S.vite) S.file.push({ type: "rapport", titre: "Mort d'un frère", img: "flamme", portrait: f.id, ton: "mauvais", txt: `${f.nom}, ${p.n.charAt(0).toLowerCase() + p.n.slice(1)}, ${cause} à ${age(S, f)} ans. Sa charge est vacante.` });
}
export function abdiquer(S, f) { f.loy = 100; f.vif = false; f.mort = S.tour; f.cause = "a quitté l'Ordre pour Clairvaux"; S.regnes[S.regnes.length - 1].fin = S.tour; preparerElection(S, f.id); }

// ---------- desseins ----------
export function avancement(S, id) {
  const n = maisons(S, i => estOc(i) && S.prov[i].maison.niv > 0).length; const lat = i => ami(S.prov[i].r) ? 1 : 0; const v = { route: securite(S), regle: S.priv.regle ? 1 : 0, cinq: n, dix: n, chateau: Math.max(0, ...maisons(S, estOr).map(i => S.prov[i].maison.niv)), tyr: lat("tyr"), ascalon: lat("asc"), cent: hommes(S).ch, tresor: S.or.or + S.or.oc, omne: S.priv.omne ? 1 : 0, terre: Object.values(S.prov).filter(p => p.r === "temple").length, provinces: Pro.nbOuvertes(S), creancier: Det.du(S), respect: Math.max(-99, ...Riv.presentsR(S).sort((a, b) => forceRoy(S, b) - forceRoy(S, a)).slice(0, 1).map(r => S.rel[r] || 0)), ville: ami(S.prov.jer.r) ? securite(S) : 0, acre: lat("acr"), retour: lat("jer"), cote: maisons(S, i => estOr(i) && port(i) && S.prov[i].maison.niv > 0).length, murs: maisons(S, i => estOr(i) && S.prov[i].maison.niv >= 3).length, banque: S.or.or + S.or.oc }[id]; return [v, DESSEINS[id].but];
}
export function choisirDessein(S, id) { S.desseins.push({ id, t: S.tour, fait: false }); S.desseinsChoix = null; }
export const desseinCourant = S => S.desseins.find(d => !d.fait);

// ---------- fin de saison ----------
export function voisinsHostiles(S, i) { return PROV[i].vois.filter(v => S.prov[v] && HOSTILES.includes(S.prov[v].r)); }
function nouvellesMenaces(S) {
  S.menaces = []; const s = saison(S); if (s === 3 || S.tour < 2 || Sie.calme(S)) return; const sainte = Sie.sainte(S), max = S.tour < 20 ? 1 : S.tour < 70 ? 2 : S.tour < 100 ? 3 : S.tour < ETAPE2 ? 4 : S.tour < T(1261) && !sainte ? 2 : 3; 
  for (const h of [...melange(S, HOSTILES), ...(S.tour > ETAPE ? HOSTILES.filter(h => grandChef(S, h)) : [])]) { if (S.menaces.length >= max) break; const F = forceRoy(S, h) * essor(S), zen = grandChef(S, h); const cibles = []; for (const i in S.prov) if (estOr(i) && ami(S.prov[i].r) && !S.menaces.some(m => m.cible === i)) { const v = voisinsHostiles(S, i).filter(x => S.prov[x].r === h); if (v.length) cibles.push([i, v]); } if (!cibles.length) continue;
    const tr = S.rel["treve_" + h] > S.tour, par = tr ? .12 / Riv.facteurR(S, h, "parole") : 1; const pc = S.tour < 14 ? 0 : (s === 1 ? .1 : .055) * (sainte ? 1.9 : 1) * (zen ? 1.8 : h === "fatimides" ? .8 : 1) * par * Riv.poidsMenace(S, h, "campagne"), pr = (S.tour < 14 ? .24 : .17) * (tr ? .3 : 1) * Riv.poidsMenace(S, h, "razzia"); const x = rnd(S); const type = x < pc ? "campagne" : x < pc + pr ? "razzia" : null; if (!type) continue;
    const choix = tirePoids(S, cibles.map(c => { const d = defenseLocale(S, c[0]) + (S.prov[c[0]].maison ? valeur(S.prov[c[0]].maison.ch, S.prov[c[0]].maison.se) : 0); return [c, (type === "campagne" ? 40 / (d + 12) * (1 + PROV[c[0]].w * .15) : .6 + S.prov[c[0]].inf / 60) * (tr && S.prov[c[0]].maison ? .15 : 1) * (c[0] === "ede" && type === "campagne" && !S.flags.zengi ? .25 : 1) * Riv.poidsCible(S, h, c[0], type) * (type === "campagne" ? Sie.attrait(S, c[0]) : 1)]; })); creerMenace(S, h, choix[0], type, type === "campagne" ? F * (zen ? entre(S, .6, 1.12) : entre(S, .5, 1.05)) : F * entre(S, .2, .38), tire(S, choix[1])); }
}
function ligue(S) { // quand les Latins avancent trop, leurs voisins s'entendent
  if (Sie.siecle(S) || S.tour < 48 || saison(S) > 1 || S.tour - (S.flags.ligue || -99) < 14) return; const e = essor(S); if (rnd(S) > (e - 1.35) * .22) return; const H = HOSTILES.filter(h => !(S.rel["treve_" + h] > S.tour) && Object.keys(S.prov).some(i => estOr(i) && ami(S.prov[i].r) && voisinsHostiles(S, i).some(v => S.prov[v].r === h))); if (H.length < 2) return; S.flags.ligue = S.tour; S.menaces = []; const L = melange(S, H).slice(0, 3); for (const h of L) { const c = Object.keys(S.prov).filter(i => estOr(i) && ami(S.prov[i].r) && !S.menaces.some(m => m.cible === i) && voisinsHostiles(S, i).some(v => S.prov[v].r === h)); if (c.length) creerMenace(S, h, tirePoids(S, c.map(i => [i, PROV[i].w + (S.prov[i].maison ? 2 : 0)])), "campagne", forceRoy(S, h) * e * entre(S, .75, 1.1)); } if (S.menaces.length < 2) return; declencher(S, "ligue", { l: S.menaces.map(m => [m.r, m.cible]) }); }
export function creerMenace(S, r, cible, type, force, src) { S.nm = (S.nm || 0) + 1; src ||= voisinsHostiles(S, cible).find(v => S.prov[v].r === r) || voisinsHostiles(S, cible)[0]; const t = type === "campagne" && HOSTILES.includes(r) && rnd(S) < (grandChef(S, r) ? .6 : .4); const m = { id: S.nm, r, cible, src, type, force: Math.round(force * (t ? 1.06 : 1)), secours: null }; if (t) m.tete = 1; else if (type === "campagne" && HOSTILES.includes(r)) m.gen = Riv.general(S, r); S.menaces.push(m); return m; }
export const grandChef = (S, r) => ["zengi", "nur", "saladin", "baybars", "qalawun", "khalil"].includes(S.tetes?.[r]?.id);
function pertes(S, g, taux) { const pr = chefGuerre(S)?.traits.includes("prudent") ? .8 : 1; const c = Math.min(g.ch, arrondiHasard(S, g.ch * taux * pr * entre(S, .6, 1.4))), s = Math.min(g.se, arrondiHasard(S, g.se * taux * pr * entre(S, .6, 1.4))); g.ch -= c; g.se -= s; return [c, s]; }
function rentrer(S, sec) { // les secours retrouvent leur maison
  const tot = Object.values(sec.de).reduce((a, x) => a + x[0], 0) || 1, tos = Object.values(sec.de).reduce((a, x) => a + x[1], 0) || 1; let rc = sec.ch, rs = sec.se; const L = Object.keys(sec.de); L.forEach((p, k) => { const c = k === L.length - 1 ? rc : Math.min(rc, Math.round(sec.ch * sec.de[p][0] / tot)), s = k === L.length - 1 ? rs : Math.min(rs, Math.round(sec.se * sec.de[p][1] / tos)); rc -= c; rs -= s; const m = S.prov[p].maison || S.prov[plusGrande(S)]?.maison; if (m) { m.ch += c; m.se += s; } });
}
function changerMain(S, i, r) { const av = S.prov[i].r; if (ami(av) !== ami(r) && estOr(i)) annale(S, { k: "v", i, g: ami(r) ? r === "temple" ? 2 : 1 : 0 }); S.prov[i].r = r; S.prov[i].rav = 3; if (!ami(r) && S.prov[i].maison) S.prov[i].maison = null; if (S.force[av]) S.force[av] = Math.max(12, S.force[av] - PROV[i].w * 1.6); if (S.force[r]) S.force[r] += PROV[i].w * 1.4; for (const [k, c] of [["tyr", "tyr"], ["asc", "ascalon"], ["ede", "edesse"], ["jer", "jerusalem"], ["acr", "acre"], ["ant", "antioche"], ["tri", "tripoli"], ["tor", "tortose"]]) if (i === k) S.faits[(ami(r) ? "prise_" : "perte_") + c] = S.tour; }
export { changerMain };
function risqueChef(S, f, p) { if (f && rnd(S) < p * (f.traits.includes("hardi") ? 1.6 : 1) * (f.traits.includes("prudent") ? .6 : 1)) mourir(S, f, "est tombé au combat"); }
export function resoudreMenace(S, m, o = {}) {
  const p = S.prov[m.cible], h = p.maison; if (!ami(p.r)) { if (m.secours) rentrer(S, m.secours); return; } const R = rapport(S, m), q = o.q ?? R.d / R.a * entre(S, .8, 1.25), la = !!(h && (h.ch || h.se) || m.secours), n = PROV[m.cible].nom, en = nomRoyaume(S, m.r), roi = p.r; let titre, txt, ton, pr = [0, 0], tx, rc; S.stats.batailles += la ? 1 : 0;
  if (q > 1.45) { titre = `Victoire devant ${laVille(PROV[m.cible].ville)}`; ton = "bon"; tx = .03; rc = .012; S.force[m.r] *= .9; txt = la ? `L'ennemi est dispersé. Les frères ont fait la différence.` : `Les barons ont repoussé l'ennemi sans l'aide de l'Ordre.`; if (la) appliquer(S, { prestige: m.type === "campagne" ? 5 : 2, rel: { [roi]: m.type === "campagne" ? 10 : 5 }, cohesion: 1 }); p.inf = borne(p.inf - 8, 4, 96); }
  else if (q > .95) { titre = `${PROV[m.cible].ville} tient bon`; ton = "bon"; tx = .1; rc = .03; S.force[m.r] *= .95; txt = la ? `Le combat a été rude, mais l'ennemi se retire.` : `L'ennemi se retire après des combats incertains.`; if (la) appliquer(S, { prestige: m.type === "campagne" ? 3 : 1, rel: { [roi]: 4 } }); }
  else if (q > .62 || m.type === "razzia") { titre = `Pillage autour ${deVille(PROV[m.cible].ville)}`; ton = "mauvais"; tx = q > .62 ? .18 : .3; rc = q > .62 ? .05 : .1; p.rav = 4; p.inf = borne(p.inf + 14, 4, 96); txt = `Les cavaliers pillent villages et moissons, puis repartent avec leurs captifs.`; appliquer(S, { prestige: ROUTE.includes(m.cible) ? -2.5 : -1 }); }
  else { titre = `Perte ${deVille(PROV[m.cible].ville)}`; ton = "mauvais"; tx = .5; rc = .22; txt = `${PROV[m.cible].ville} est tombée. Nouveau maître : ${en}.` + (h ? " La maison du Temple est détruite." : ""); appliquer(S, { prestige: la ? -3 : -1.5 }); }
  if (o.q != null) { tx *= .6; tx += o.perte || 0; rc = 0; } if (la) S.xpGuerre += o.q != null ? 0 : 1; const chef = h && enPoste(S, h.cmd) || (m.secours ? chefGuerre(S) : null); if (h) { const x = pertes(S, h, tx); pr[0] += x[0]; pr[1] += x[1]; } if (m.secours) { const x = pertes(S, m.secours, tx); pr[0] += x[0]; pr[1] += x[1]; }
  if (la && ton === "bon") S.stats.victoires++; if (tx === .5) { if (h) { const b = maisons(S, estOr).filter(i => i !== m.cible).sort((a, b) => S.prov[b].maison.ch - S.prov[a].maison.ch)[0]; if (b) { S.prov[b].maison.ch += h.ch; S.prov[b].maison.se += h.se; } } changerMain(S, m.cible, m.r); if (m.cible === "ede") ouvrirCodex(S, "edesse"); }
  if (m.secours) rentrer(S, m.secours); noter(S, titre + ".", ton); if (la || tx === .5 || ROUTE.includes(m.cible)) S.file.push({ type: "bataille", titre, ton, img: "epees", txt, det: R.det.map(x => [x[0], Math.round(x[1])]), a: R.a, d: Math.round(R.d), en, pertes: pr, la, lieu: m.cible }); if (la) risqueChef(S, chef, rc); Riv.suiteCombat(S, m, q, la, { chute: o.chute, auto: o.q == null });
}
export function resoudreSiege(S, s, o = {}) {
  const p = S.prov[s.cible], R = rapportSiege(S, s.cible, s.ch, s.se, false), a = R.a + s.aide, q = o.q ?? a / R.d * entre(S, .8, 1.25), n = PROV[s.cible].ville, av = p.r; const det = R.det.map(x => [x[0], Math.round(x[1])]); if (s.roi) det.push(["Ost princier", Math.round(s.aide)]); const ok = q > 1, pr = pertes(S, s, (ok ? .2 : q > .7 ? .25 : .42) * (o.q != null ? .6 : 1) * (o.doux ? .3 : 1) + (o.perte || 0)); if (o.q == null) S.xpGuerre += 1; S.stats.batailles++;
  if (ok) { S.stats.victoires++; changerMain(S, s.cible, s.roi || "temple"); S.force[av] *= .92; if (HOSTILES.includes(av)) { if (S.tetes[av]) Riv.retenir(S, av, -4 - PROV[s.cible].w * 2, `Vous lui avez pris ${laVille(PROV[s.cible].ville)}`.replace(/^Lui/, "Vous lui"), true); if (rnd(S) < .45) Riv.capturer(S, av); } appliquer(S, { prestige: 4 + PROV[s.cible].w * 1.2, cohesion: 3 }); noter(S, `${n} est prise.`, "bon"); S.file.push({ type: "bataille", siege: true, titre: `${n} est prise`, ton: "bon", img: "tour", txt: o.doux ? `La faim a fait son œuvre. Les notables apportent les clefs.` : `Après des semaines de siège, les portes s'ouvrent.`, det, a: Math.round(R.d), d: Math.round(a), en: nomRoyaume(S, av), pertes: pr, la: true, lieu: s.cible }); declencher(S, "partage", { p: s.cible, roi: s.roi }); }
  else { appliquer(S, { prestige: -4, cohesion: -3 }); p.rav = 2; noter(S, `Le siège ${deVille(n)} échoue.`, "mauvais"); S.file.push({ type: "bataille", siege: true, titre: `Échec devant ${laVille(n)}`, ton: "mauvais", img: "tour", txt: `La place ne cède pas. Il faut lever le camp avant l'hiver.`, det, a: Math.round(R.d), d: Math.round(a), en: nomRoyaume(S, av), pertes: pr, la: true, lieu: s.cible }); }
  rentrer(S, s); if (o.q == null) risqueChef(S, chefGuerre(S), ok ? .03 : .09);
}
function blocus(S, s) { // le siège dure : la ville s'use, les assiégeants aussi
  const w = PROV[s.cible].w, hiver = saison(S) === 3, c = 12 + w * 3; if (ami(S.prov[s.cible].r)) { rentrer(S, s); return; } S.or.or -= c; s.usure = Math.min(1, (s.usure || 0) + (port(s.cible) ? .17 : .25) * (1 + doc(S, "p2") * .45) * (hiver ? .7 : 1)); const pr = pertes(S, s, hiver ? .09 : .035); s.duree = (s.duree || 0) + 1;
  const r = S.prov[s.cible].r; if (rnd(S) < .16 + (s.duree > 3 ? .08 : 0)) { const f = Math.round(forceRoy(S, r) * essor(S) * entre(S, .5, .9)), nous = valeur(s.ch, s.se) * bonusChef(S, chefGuerre(S)) + s.aide; if (nous * entre(S, .85, 1.2) < f) { pertes(S, s, .16); rentrer(S, s); appliquer(S, { prestige: -3 }); noter(S, `Une armée de secours brise le blocus ${deVille(PROV[s.cible].ville)}.`, "mauvais"); S.file.push({ type: "rapport", titre: "Le blocus est rompu", img: "epees", ton: "mauvais", txt: `Une armée de secours, forte de ${f}, a surpris le camp. Il a fallu abandonner les tentes.` }); return; } S.force[r] *= .93; noter(S, `Une armée de secours est repoussée devant ${laVille(PROV[s.cible].ville)}.`, "bon"); }
  if (s.usure >= 1) { resoudreSiege(S, s, { q: 1.5, doux: 1 }); return; } S.sieges.push(s); noter(S, `Blocus ${deVille(PROV[s.cible].ville)} : la ville est affaiblie de ${Math.round(s.usure * 100)} %.`); }
function monde(S) { // les royaumes vivent sans l'Ordre
  for (const r in S.force) { const n = Object.keys(S.prov).filter(i => S.prov[i].r === r && ouvert(i)).reduce((a, i) => a + PROV[i].w, 0), base = (ROYAUMES[r].f || 40) * (.68 + .32 * Math.min(HOSTILES.includes(r) ? 2.1 : 1.25, n / (ROYAUMES[r].ref || CARTE.provinces.filter(p => p.r === r && ouvert(p.id)).reduce((a, p) => a + p.w, 0) || 1))) * (r === "alep" && S.flags.zengi && ["zengi", "nur"].includes(S.tetes?.alep?.id) ? (S.flags.damasNur ? .95 : 1.45) : r === "ayyoub" && S.tetes?.ayyoub?.id === "saladin" ? 1.1 : 1) * (r === "fatimides" ? 1 - Math.min(.25, S.tour / 400) : 1) * Sie.poids3(S, r); S.force[r] += (base - S.force[r]) * .07; }
  lointain(S); saison2(S); Sie.lointain3(S); if (Sie.calme(S) || saison(S) !== 0 && saison(S) !== 1) return; for (const r of LATINS) if (rnd(S) < .035 && !S.flags["captif_" + r]) { const c = []; for (const i in S.prov) if (S.prov[i].r === r && estOr(i)) for (const v of PROV[i].vois) if (S.prov[v] && HOSTILES.includes(S.prov[v].r) && v !== "asc" && v !== "tyr") c.push(v); if (!c.length) continue; const v = tire(S, c); if (forceRoy(S, r) * entre(S, .5, 1.1) > defenseSiege(S, v) * 1.05) { const av = S.prov[v].r; changerMain(S, v, r); noter(S, `${souverain(S, r)} prend ${laVille(PROV[v].ville)}.`, "bon"); } }
}
// ce que fait le reste du monde, sans l'Ordre
function lointain(S) {
  const d = (k, an, s) => S.tour >= T(an, s) && !S.vus["m_" + k] && (S.vus["m_" + k] = S.tour), si = (de, a, ...l) => l.forEach(i => { if (S.prov[i].r === de) S.prov[i].r = a; });
  if (d("por", 1139, 2)) { si("leon", "portugal", "por"); noter(S, "Alphonse Henriques se proclame roi de Portugal."); } if (d("ara", 1137, 2)) si("aragon", "barcelone", "ara", "sar2"); if (d("lis", 1147, 2)) { if (S.prov.lis.r === "almoravides") { S.prov.lis.r = "portugal"; noter(S, "Des croisés de passage aident le roi de Portugal à prendre Lisbonne."); } } if (d("ler", 1148, 3)) { if (S.prov.ler.r === "almoravides") { S.prov.ler.r = "barcelone"; noter(S, "Le comte de Barcelone prend Tortosa, puis Lérida. Le Temple en reçoit sa part."); if (Pro.ouverte(S, "iberie") && !S.prov.ler.maison) S.prov.ler.maison = { niv: 2, ch: 0, se: 0, cmd: null }; } }
  if (d("blo", 1152, 0) && S.prov.blo.r === "champagne") { S.prov.blo.r = "blois"; noter(S, "À la mort de Thibaut, Blois et Champagne sont de nouveau séparés."); } if (d("rum", 1175, 1)) si("danichmend", "rum", "seb", "cap2"); if (d("mel", 1178, 1)) si("danichmend", "rum", "mel", "anc");
  S.arrives ||= {}; for (const [k, t, l] of ARRIVEES) if (S.tour >= t && !S.arrives[k]) { S.arrives[k] = S.tour; if (S.tour - t > 6 || Object.values(S.freres).some(f => f.nom === HISTORIQUES[k][0])) continue; const f = creerFrere(S, HISTORIQUES[k], true); f.lieu = l; noter(S, `${f.nom} prend l'habit du Temple.`, "bon"); }
}
export function mettreEnAttente(S, quoi, x) { const id = S.na = (S.na || 0) + 1; const a = { id, quoi, x, ctx: contexte(S, quoi, x) }; S.attente.push(a); S.file.push({ type: "prep", a: id }); }
export function finSaison(S) {
  if (S.fini || S.file.length) return; Del.agir(S); if (S.file.length) return; const B = budget(S); const M = [...S.menaces]; S.menaces = []; S.attente = []; for (const m of M) if (jouable(S, "menace", m)) mettreEnAttente(S, "menace", m); else resoudreMenace(S, m); const G = S.sieges; S.sieges = []; for (const s of G) if (s.mode === "blocus") blocus(S, s); else if (jouable(S, "siege", s)) mettreEnAttente(S, "siege", s); else resoudreSiege(S, s);
  S.or.or += B.or; S.or.oc += B.oc; Sie.lettreDeChange(S); if (S.or.or < 0) { S.dettesSolde = (S.dettesSolde || 0) + 1; appliquer(S, { cohesion: -4 }); for (const i of maisons(S, estOr)) { const m = S.prov[i].maison; m.se = Math.floor(m.se * .85); if (S.dettesSolde > 2) m.ch = Math.floor(m.ch * .94); } if (S.dettesSolde === 1) noter(S, "Les caisses d'Orient sont vides : des sergents s'en vont.", "mauvais"); } else S.dettesSolde = 0; if (S.or.oc < 0) S.or.oc = 0;
  const rec = recrutement(S); S.frac.ch += rec.ch * entre(S, .6, 1.4); S.frac.se += rec.se * entre(S, .6, 1.4); const nc = Math.floor(S.frac.ch), ns = Math.floor(S.frac.se); S.frac.ch -= nc; S.frac.se -= ns; S.reserve.ch += nc; S.reserve.se += ns; if (rnd(S) < S.prestige / 300 || hommes(S).ch < 6 && rnd(S) < .55) { const b = plusGrande(S); if (b) S.prov[b].maison.ch++; }
  // route et pèlerins
  for (const i in S.prov) if (estOr(i) && ami(S.prov[i].r)) { const p = S.prov[i]; let pr = 0; const f = m => valeur(m.ch, m.se) + 2 * m.niv; if (p.maison) pr += f(p.maison); for (const v of PROV[i].vois) if (S.prov[v]?.maison && estOr(v)) pr += f(S.prov[v].maison) * .3; const adj = Math.min(3, voisinsHostiles(S, i).length); p.inf = borne(p.inf + (2.4 + .9 * adj) * (1.05 - p.inf / 100) - Math.min(9, pr * .3) * Math.min(1, p.inf / 55), 4, 96); if (p.rav > 0) p.rav--; } else if (S.prov[i].rav > 0) S.prov[i].rav--;
  const sec = securite(S), ks = [1.35, 1.15, .8, .3][saison(S)]; S.stats.pelerins += Math.round(sec * 12 * ks); appliquer(S, { prestige: (sec - 36) * .03 * ks - Math.max(0, S.prestige - 5) * .027 }); if (sec < 25 && S.tour > 8) appliquer(S, { cohesion: -.5 });
  const po = officier(S, "procureur"); if (po) appliquer(S, { faveur: val(po, "D") * .07 + val(po, "P") * .03 }); S.faveur = Math.max(0, S.faveur - .1 - S.faveur * .002); for (const i of maisons(S, estOc)) S.prov[i].lien = Math.min(60, (S.prov[i].lien || 0) + .35); for (const r in S.rel) if (!r.startsWith("treve_")) { const b = ROYAUMES[r]?.rel ?? 0; if (!HOSTILES.includes(r)) S.rel[r] += (b - S.rel[r]) * .008; }
  // chantiers
  for (const i of maisons(S)) { const m = S.prov[i].maison; if (m.chantier && S.tour + 1 >= m.chantier.fin) { m.niv = m.chantier.niv; delete m.chantier; noter(S, `${NOMS_NIV[estOr(i) ? "or" : "oc"][m.niv]} achevée ${enProv(PROV[i])}.`.replace("Château achevée", "Château achevé"), "bon"); if (m.niv === 3) appliquer(S, { prestige: 4 }); } }
  // frères
  const Ma = maitre(S); for (const f of vivants(S)) { if (f.id === Ma?.id) continue; f.loy = borne(f.loy + op(S, f, Ma) / 45 + (posteDe(S, f.id) ? .35 : f.traits.includes("ambitieux") ? -.9 : -.1) + (S.cohesion - 50) / 130 + (f.traits.includes("loyal") ? .3 : 0)); } const V = vivants(S); const moy = V.reduce((a, f) => a + f.loy, 0) / (V.length || 1); S.cohesion += (moy - S.cohesion) * .05;
  S.tour++; for (const f of vivants(S)) { const a = age(S, f), p = .0036 * Math.exp((a - 48) * .085); if (rnd(S) < p) mourir(S, f, a > 58 ? "s'est éteint de vieillesse" : "est mort de fièvre"); }
  if (rnd(S) < .05 + S.prestige / 420 && vivants(S).length < 18 && S.tour > 6) { const f = frereHasard(S); f.lieu = maisons(S, estOc).length && rnd(S) < .5 ? "oc" : "or"; noter(S, `${f.nom} prend l'habit et se fait remarquer.`, "bon"); }
  // convois
  const reste = []; for (const c of S.convois) { if (S.tour < c.arr) { reste.push(c); continue; } let d = S.prov[c.dest].maison ? c.dest : plusGrande(S); if (rnd(S) < c.risque) { const k = entre(S, .35, .8); if (!S.vite) S.file.push({ type: "rapport", titre: "Naufrage", img: "nef", ton: "mauvais", txt: `Une tempête a surpris le convoi. ${Math.round(c.or * k)} besants et ${Math.round((c.ch + c.se) * k)} hommes sont perdus.` }); noter(S, "Un convoi fait naufrage.", "mauvais"); c.or *= 1 - k; c.ch = Math.floor(c.ch * (1 - k)); c.se = Math.floor(c.se * (1 - k)); } else noter(S, `Le passage arrive en Orient : ${pl(Math.round(c.or), "besant")}, ${pl(c.ch, "chevalier")}, ${pl(c.se, "sergent")}.`, "bon"); S.or.or += c.or; if (d) { S.prov[d].maison.ch += c.ch; S.prov[d].maison.se += c.se; } } S.convois = reste;
  monde(S); Riv.majRivaux(S); Pro.majRegions(S); // dettes
  for (const d of [...S.dettes]) if (S.tour >= d.fin) { S.dettes.splice(S.dettes.indexOf(d), 1); if (S.vite) { S.or[LATINS.includes(d.r) ? "or" : "oc"] += Math.round(d.n * .85); noter(S, `${souverain(S, d.r) || ROYAUMES[d.r].nom} rembourse sa dette, en plusieurs fois.`); } else declencher(S, "echeance", d); }
  nouvellesMenaces(S); ligue(S); S.ordres = ordresMax(S);
  if (S.regulier && saison(S) < 2) { const riche = !S.vite || S.or.or > 160; const D = S.prov[S.regulier.dest]?.maison && estOr(S.regulier.dest) ? S.regulier.dest : plusGrande(S), or = Math.floor(S.or.oc * .8); if (D && (or >= 40 || riche && S.reserve.ch)) { const r = ACTIONS.passage(S, { or, ch: riche ? S.reserve.ch : 0, se: riche ? S.reserve.se : 0, dest: D }); if (r.ok) noter(S, `Le passage ${saison(S) ? "d'été" : "de printemps"} part pour ${PROV[D].ville} avec ${pl(or, "besant")}.`, ""); } } // chronique puis événement libre
  Sie.saison3(S); if (S.vite) { Sie.remplacer(S); if (S.annees) Sie.intendance(S); } for (const id of CHRONIQUE) if (!S.vus[id] && EVENEMENTS[id].quand(S)) { declencher(S, id); if (S.file.filter(x => x.type === "evt").length >= 2) break; }
  His.saison(S); if (!S.file.some(x => x.type === "evt" || x.type === "election") && S.tour > 4 && rnd(S) < (S.vite ? .035 : .42)) { const L = []; for (const id in EVENEMENTS) { const E = EVENEMENTS[id]; if (!E.poids || S.vus[id] && (E.unique || S.tour - S.vus[id] < (E.pause || 24))) continue; if (!E.quand || E.quand(S)) L.push([id, E.poids]); } if (L.length) declencher(S, tirePoids(S, L)); }
  Det.majDettes(S); if (S.tour >= ETAPE && !S.etape) { S.etape = 1; S.file.push({ type: "etape" }); } if (S.tour >= ETAPE2 && S.etape < 2 && !S.fini) { S.etape = 2; S.file.push({ type: "etape", n: 2 }); }
  const dc = desseinCourant(S); if (dc && avancement(S, dc.id)[0] >= DESSEINS[dc.id].but) { dc.fait = true; const D = DESSEINS[dc.id]; appliquer(S, D.r); noter(S, `Dessein accompli : ${D.n}.`, "bon"); S.file.push({ type: "rapport", titre: "Dessein accompli", img: "sceau", ton: "bon", txt: `${D.n}. Le chapitre rend grâce.`, eff: D.r }); const l = Object.keys(DESSEINS).filter(d => !(DESSEINS[d].des > S.tour) && !S.desseins.some(x => x.id === d) && avancement(S, d)[0] < DESSEINS[d].but); S.desseinsChoix = l.length ? melange(S, l).slice(0, 3) : null; }
  const h = hommes(S); S.vide = h.ch ? 0 : (S.vide || 0) + 1; if (S.vide > 4 && !S.fini) S.fini = { cause: "extinction" }; if (S.cohesion < 3 && !S.fini) S.fini = { cause: "schisme" }; if (!maisons(S).length && !S.fini) S.fini = { cause: "exil" }; if (S.tour >= FIN_TOUR && !S.fini) S.fini = { cause: "terme" };
}
// une longue trêve : les saisons passent jusqu'à ce que quelque chose demande une décision
export function passer(S) {
  const p = Sie.plage(S), t0 = S.tour; if (!p || !S.annees) { finSaison(S); return S.tour - t0; } const avant = { oc: S.or.oc, or: S.or.or, ch: hommes(S).ch, m: maisons(S).length }; S.vite = 1; let n = 0;
  do finSaison(S); while (++n < 100 && !S.file.length && !S.fini && !S.desseinsChoix?.length && Sie.plage(S) === p && S.or.or > -20 && S.cohesion > 15); delete S.vite; S.bilanAns = { n: S.tour - t0, or: Math.round(S.or.or - avant.or), oc: Math.round(S.or.oc - avant.oc), ch: hommes(S).ch - avant.ch, m: maisons(S).length - avant.m }; return S.tour - t0;
}
