// Les adversaires : des hommes avec un caractère, une mémoire et des projets.
// S.rivaux[id] : la personne. S.tetes[royaume] = { id, att } : qui commande, et qui l'histoire attendait.
import * as M from "./moteur.js";
import { ROYAUMES, HOSTILES, LATINS, deVille, laVille, aVille } from "./donnees.js";
import { attendu3, calme } from "./siecle.js";

const borne = (x, a = -100, b = 100) => Math.max(a, Math.min(b, x));
// base : a priori envers l'Ordre. treve, razzia, campagne : multiplicateurs. rancune : poids des offenses. gratitude : poids des bienfaits.
export const CARACTERES = {
  impitoyable: { n: "Impitoyable", d: "Ses captifs reviennent rarement. Il croit peu aux trêves.", base: -14, treve: .6, campagne: 1.15, razzia: 1.1 },
  fervent: { n: "Fervent", d: "La guerre est pour lui un devoir. Une parole trahie est un péché.", base: -10, treve: .85, campagne: 1.1, rancune: 1.4 },
  patient: { n: "Patient", d: "Il attend que vous soyez faible.", base: 0, treve: 1.1, razzia: .65, campagne: 1 },
  genereux: { n: "Généreux", d: "Il n'oublie pas un bienfait et tient parole.", base: 6, treve: 1.25, gratitude: 1.5 },
  calculateur: { n: "Calculateur", d: "Il pèse tout. Une trêve utile sera signée, une trêve inutile sera rompue.", base: 0, treve: 1.15 },
  fourbe: { n: "Changeant", d: "Il promet à tous. Méfiez-vous de sa signature.", base: 0, treve: 1.3, parole: .82 },
  belliqueux: { n: "Belliqueux", d: "Il ne tient pas en place.", base: -6, treve: .75, razzia: 1.5, campagne: 1.1 },
  diplomate: { n: "Diplomate", d: "Il préfère un voisin franc à un maître musulman.", base: 10, treve: 1.35, razzia: .7, campagne: .8 },
  fetard: { n: "Buveur", d: "Après une victoire, il disparaît quelques semaines sous sa tente.", base: -4, treve: 1, campagne: .8 },
};
// v : visage [coiffe, étoffe 1, étoffe 2, barbe 0 à 3, peau, particularités]. sp : figurine au combat.
export const RIVAUX = {
  ilghazi: { n: "Ilghazi", r: "alep", ne: 1062, G: 7, D: 5, t: ["fetard", "belliqueux"], v: ["turc", "#a8445f", "#6b3a24", 2, "#cf9a70"], codex: "champ" },
  balak: { n: "Balak", r: "alep", ne: 1075, G: 9, D: 4, t: ["belliqueux", "impitoyable"], v: ["casque", "#a8445f", "#d8a53c", 1, "#c98f62"], codex: "captif" },
  tughtekin: { n: "Tughtekin", r: "damas", ne: 1060, G: 7, D: 7, t: ["calculateur", "impitoyable"], v: ["turban", "#f1ead8", "#7a5aa8", 3, "#c98f62"] },
  zengi: { n: "Zengi", r: "alep", ne: 1085, G: 9, D: 5, t: ["impitoyable", "patient"], v: ["casque", "#6d1a28", "#d8a53c", 3, "#c08a60"], sp: "zeng", codex: "zengi" },
  unur: { n: "Unur", r: "damas", ne: 1080, G: 6, D: 9, t: ["diplomate", "calculateur"], v: ["turban", "#e9dcc0", "#7a5aa8", 3, "#cb9468"], codex: "entente" },
  nur: { n: "Nur ad-Din", r: "alep", ne: 1118, G: 7, D: 7, t: ["fervent", "patient"], v: ["turban", "#fbf7ea", "#2f7d57", 0, "#a8714a"], sp: "nura", codex: "nuraddin" },
  chawar: { n: "Chawar", r: "fatimides", ne: 1115, G: 4, D: 8, t: ["fourbe", "calculateur"], v: ["turban", "#d9f0df", "#43a56e", 1, "#b87d52"], codex: "egypte" },
  saladin: { n: "Saladin", r: "ayyoub", ne: 1137, G: 7, D: 9, t: ["genereux", "calculateur"], v: ["turban", "#fbf7ea", "#2a2430", 1, "#cb9468", "or"], sp: "sala", codex: "saladin" },
  adil: { n: "al-Adil", r: "ayyoub", ne: 1145, G: 7, D: 9, t: ["diplomate", "calculateur"], sp: "sala", codex: "adil" },
  kamil: { n: "al-Kamil", r: "ayyoub", ne: 1177, G: 6, D: 10, t: ["diplomate", "genereux"], sp: "sala", codex: "kamil" },
  salih: { n: "as-Salih Ayyub", r: "ayyoub", ne: 1205, G: 7, D: 5, t: ["impitoyable", "calculateur"], sp: "sala", codex: "forbie" },
  baybars: { n: "Baybars", r: "ayyoub", ne: 1223, G: 10, D: 7, t: ["impitoyable", "fourbe"], sp: "zeng", codex: "baybars" },
  qalawun: { n: "Qalawun", r: "ayyoub", ne: 1222, G: 8, D: 8, t: ["patient", "calculateur"], sp: "sala", codex: "qalawun" },
  khalil: { n: "al-Ashraf Khalil", r: "ayyoub", ne: 1262, G: 8, D: 4, t: ["belliqueux", "impitoyable"], sp: "zeng", codex: "acre91" },
  hulagu: { n: "Hülegü", r: "mossoul", ne: 1217, G: 9, D: 5, t: ["impitoyable", "belliqueux"], sp: "zeng", codex: "mongols" },
  ghazan: { n: "Ghazan", r: "mossoul", ne: 1271, G: 8, D: 7, t: ["diplomate", "belliqueux"], sp: "zeng", codex: "ruad" },
};
const PARNOM = Object.fromEntries(Object.entries(RIVAUX).map(([k, R]) => [R.n, k]));
const GENERAUX = { ayyoub: ["Taqi ad-Din", "al-Adil", "Gökböri", "Farrukh Shah", "Qaymaz"], alep: ["Chirkouh", "Majd ad-Din", "Sawar", "Aqsunqur"], damas: ["Ayaz", "Mahmud", "Sunqur"], mossoul: ["Ali Kutchuk", "Fakhr ad-Din", "Qaymaz"], fatimides: ["Dirgham", "Ridwan", "Ibn Sallar", "Tala'i"] };
const RELEVE = ["Izz ad-Din", "Sayf ad-Din", "Nasir ad-Din", "Qutlugh", "Salih", "Masud", "Mahmud", "Sunqur", "Ayaz", "Qilij"];
const COULEURS = { fatimides: ["#e8dcc0", "#43a56e"], damas: ["#f1ead8", "#7a5aa8"], alep: ["#f1ead8", "#a8445f"], mossoul: ["#efe4c8", "#7c5794"], ayyoub: ["#fbf7ea", "#d3b32a"] };

export const presentsR = S => HOSTILES.filter(r => Object.keys(S.prov).some(i => S.prov[i].r === r && M.estOr(i)));
export function fiche(id) { return RIVAUX[id] || null; }
function creer(S, id, d) {
  S.rivaux ||= {}; if (S.rivaux[id]) return S.rivaux[id]; const R = RIVAUX[id] || d;
  return S.rivaux[id] = { id, n: R.n, r: R.r, ne: R.ne || M.annee(S) - 45, G: R.G, D: R.D, t: [...R.t], v: RIVAUX[id] ? null : R.v, seed: M.entier(S, 1, 99999), mem: [], vif: true, but: null };
}
const COURT = { "les atabegs seldjoukides": "L'atabeg de Mossoul", "querelles d'émirs": "Un conseil d'émirs" };
function inconnu(S, r, nom) {
  const id = "g:" + r + ":" + nom, L = Object.keys(CARACTERES).filter(k => k !== "genereux" && k !== "fetard"), a = M.tire(S, L); let b; do b = M.tire(S, L); while (b === a);
  const c = COULEURS[r]; return creer(S, id, { n: COURT[nom] || nom.split(",")[0].replace(/^calife /, "Le calife "), r, ne: M.annee(S) - M.entier(S, 30, 52), G: M.entier(S, 4, 8), D: M.entier(S, 3, 7), t: [a, b], v: [M.tire(S, ["turban", "casque", "turc"]), c[0], c[1], M.entier(S, 0, 3), M.tire(S, ["#c98f62", "#cb9468", "#b87d52", "#a8714a"])] });
}
export const vifR = (S, id) => S.rivaux?.[id]?.vif !== false;
export function attendu(S, r) { // le nom que l'histoire donne à cette date
  const n3 = attendu3(S, r); if (n3) return n3;
  if (r === "alep" && S.flags.gumus) return "Gumuchtekin, régent"; if ((r === "alep" || r === "mossoul") && S.flags.zengi) { if (!S.flags.nur) return "Zengi"; if (r === "alep") return "Nur ad-Din"; }
  if (r === "ayyoub") return "Saladin"; const l = ROYAUMES[r].s, d = M.dateDec(S); let n = l[0][1]; for (const [a, x] of l) if (d >= a) n = x; return n;
}
export function installer(S, r, nom) { const id = PARNOM[nom], R = id ? creer(S, id) : inconnu(S, r, nom); S.tetes ||= {}; S.tetes[r] = { id: R.id, att: nom }; R.r = r; majRel(S, r); return R; }
export function tete(S, r) { S.tetes ||= {}; const t = S.tetes[r]; if (t && S.rivaux[t.id]) return S.rivaux[t.id]; return installer(S, r, attendu(S, r)); }
export function succession(S, r) { let nom, n = 0; do nom = M.tire(S, RELEVE); while (S.rivaux["g:" + r + ":" + nom] && n++ < 20); const R = inconnu(S, r, nom); R.inv = 1; S.tetes[r] = { id: R.id, att: attendu(S, r) }; majRel(S, r); return R; }

// ---------- mémoire et estime ----------
export function retenir(S, r, v, txt, dur = false) { // r : royaume ou identifiant d'un rival
  const R = S.rivaux?.[r] || tete(S, r); let k = 1; for (const t of R.t) k *= v < 0 ? CARACTERES[t].rancune || 1 : CARACTERES[t].gratitude || 1; v = Math.round(v * k); if (!v) return;
  const m = R.mem.find(m => m.txt === txt && S.tour - m.t < 6); if (m) { m.v = borne(m.v + v, -60, 60); m.t = S.tour; } else R.mem.push({ t: S.tour, v, txt, dur: dur ? 1 : 0 }); if (R.mem.length > 12) { const i = R.mem.findIndex(m => !m.dur); R.mem.splice(i < 0 ? 0 : i, 1); } majRel(S, R.r);
}
const reste = (S, m) => m.dur ? m.v : m.v * Math.max(0, 1 - (S.tour - m.t) / 40);
export function avis(S, R) { let v = (ROYAUMES[R.r]?.rel ?? -20) * .35; for (const t of R.t) v += CARACTERES[t].base; for (const m of R.mem) v += reste(S, m); return Math.round(borne(v)); }
export const souvenirsR = (S, R) => [...R.mem].filter(m => Math.abs(reste(S, m)) >= 2).sort((a, b) => Math.abs(reste(S, b)) - Math.abs(reste(S, a)));
function majRel(S, r) { if (S.tetes?.[r]) S.rel[r] = avis(S, S.rivaux[S.tetes[r].id]); }
const facteur = (R, k) => R.t.reduce((a, t) => a * (CARACTERES[t][k] || 1), 1);
export const facteurR = (S, r, k) => facteur(tete(S, r), k);
export const attitude = v => v >= 45 ? "Il vous tient en haute estime" : v >= 20 ? "Il vous respecte" : v > -15 ? "Il vous observe" : v > -45 ? "Il se méfie de vous" : "Il vous hait";

// ---------- projets ----------
export function cibles(S, r) { return Object.keys(S.prov).filter(i => M.estOr(i) && M.ami(S.prov[i].r) && M.PROV[i].vois.some(v => S.prov[v]?.r === r)); }
const treve = (S, r) => S.rel["treve_" + r] > S.tour;
export function choisirBut(S, r) {
  const R = tete(S, r), F = M.forceRoy(S, r), L = [], C = cibles(S, r), v = avis(S, R);
  for (const p of C) { const h = S.prov[p].maison, d = M.defenseLocale(S, p) + (h ? M.valeur(h.ch, h.se) : 0); L.push([{ k: "prendre", p }, M.PROV[p].w * F / (d + 14) * .35 * facteur(R, "campagne") * (S.faits["prise_" + p] ? 1.5 : 1)]); }
  if (C.length) L.push([{ k: "piller", p: M.tire(S, C) }, 2.2 * facteur(R, "razzia")]);
  const fr = HOSTILES.filter(h => h !== r && Object.keys(S.prov).some(i => S.prov[i].r === r && M.PROV[i].vois.some(x => S.prov[x]?.r === h))); if (fr.length) L.push([{ k: "freres", r: M.tire(S, fr) }, R.t.includes("calculateur") || R.t.includes("belliqueux") ? 4 : 2.4]);
  L.push([{ k: "paix" }, (v > 20 ? 5 : 1) + (F < 48 ? 3 : 0)]); R.but = { ...M.tirePoids(S, L), t: S.tour }; return R.but;
}
export const butDe = (S, r) => tete(S, r).but || choisirBut(S, r);
export const connu = (S, r) => (S.sait?.[r] || 0) > S.tour || treve(S, r) || avis(S, tete(S, r)) >= 25;
export function texteBut(S, r) { const b = butDe(S, r); return b.k === "prendre" ? `veut prendre ${laVille(M.PROV[b.p].ville)}` : b.k === "piller" ? `lâche ses cavaliers autour ${deVille(M.PROV[b.p].ville)}` : b.k === "freres" ? `regarde vers ${M.nomRoyaume(S, b.r)}` : "cherche surtout à souffler"; }
export function poidsMenace(S, r, type) { const R = tete(S, r), b = butDe(S, r).k; return type === "campagne" ? facteur(R, "campagne") * { prendre: 1.45, piller: .7, freres: .35, paix: .15 }[b] : facteur(R, "razzia") * { prendre: .85, piller: 1.6, freres: .6, paix: .25 }[b]; }
export const poidsCible = (S, r, p, type) => { const b = butDe(S, r); return b.p === p ? (type === "campagne" && b.k === "prendre" ? 7 : 2.5) : 1; };
export function general(S, r) { return M.tire(S, GENERAUX[r] || RELEVE); }

// ---------- la saison ----------
export function majRivaux(S) {
  S.rivaux ||= {}; S.tetes ||= {};
  for (const r of presentsR(S)) {
    const n = attendu(S, r); let t = S.tetes[r]; if (!t) { installer(S, r, n); t = S.tetes[r]; }
    else if (t.att !== n) { const id = PARNOM[n]; if (id && !vifR(S, id)) t.att = n; else { const av = S.rivaux[t.id]; if (av && av.r === r) av.r = "_"; installer(S, r, n); } }
    const R = tete(S, r), b = R.but; if (!b || S.tour - b.t >= 5 || b.p && !M.ami(S.prov[b.p].r) || b.p && !cibles(S, r).includes(b.p)) choisirBut(S, r); majRel(S, r);
    if (R.t.includes("fourbe") && treve(S, r) && M.rnd(S) < .06) { delete S.rel["treve_" + r]; M.noter(S, `${R.n} rompt la trêve sans prévenir.`, "mauvais"); }
  }
  // querelles entre voisins musulmans
  if (M.saison(S) === 1 && !calme(S)) for (const r of presentsR(S)) { const b = butDe(S, r); if (b.k !== "freres" || M.rnd(S) > .45) continue; const L = Object.keys(S.prov).filter(i => M.estOr(i) && S.prov[i].r === b.r && !["dam", "ale", "cai", "mos"].includes(i) && M.PROV[i].vois.some(v => S.prov[v]?.r === r)); if (!L.length) continue; const p = M.tire(S, L); if (M.forceRoy(S, r) * M.entre(S, .6, 1.2) > M.forceRoy(S, b.r) * .85) { M.changerMain(S, p, r); M.noter(S, `${tete(S, r).n} prend ${laVille(M.PROV[p].ville)} à ${M.nomRoyaume(S, b.r)}.`); } else { S.force[r] *= .95; M.noter(S, `${tete(S, r).n} et ${tete(S, b.r).n} se déchirent. La frontière respire.`, "bon"); } }
  if (S.ententes) S.ententes = S.ententes.filter(e => e.fin > S.tour && presentsR(S).includes(e.r) && presentsR(S).includes(e.contre)); for (const p of S.prisonniers || []) if (S.tour - p.t > 24 && M.rnd(S) < .1) { p.parti = 1; M.noter(S, `${p.n} meurt dans nos prisons.`); } S.prisonniers = (S.prisonniers || []).filter(p => !p.parti);
}
// ce qu'un combat laisse derrière lui ; d : { chute: true } si le chef ennemi est tombé sur le terrain
export function suiteCombat(S, m, q, la, d = {}) {
  if (!la || !HOSTILES.includes(m.r)) return; const R = tete(S, m.r), v = M.PROV[m.cible].ville, C = m.type === "campagne";
  if (q > .95) { if (C) { retenir(S, m.r, m.tete ? -4 : -2, `Vos hommes l'ont repoussé devant ${laVille(v)}`); const p = m.tete ? (d.chute ? (M.grandChef(S, m.r) ? .3 : .55) : q > 1.45 && d.auto ? .07 : 0) : 0; if (p && M.rnd(S) < p) { M.declencher(S, "merci", { r: m.r, id: R.id, p: m.cible }); return; } if (d.chute && m.tete) S.file.push({ type: "rapport", titre: `${R.n} s'échappe`, img: "epees", ton: "", rival: R.id, txt: `Ses gardes l'ont arraché à la mêlée. ${R.n} se souviendra du visage de ceux qui l'ont jeté à terre.` }); if (q > 1.2 && M.rnd(S) < .34) capturer(S, m.r, v); } }
  else if (C) retenir(S, m.r, 2, `Il vous a battus devant ${laVille(v)}`);
}
export function capturer(S, r, lieu) { S.prisonniers ||= []; if (S.prisonniers.length >= 4) return; const n = "l'émir " + M.tire(S, RELEVE); if (S.prisonniers.some(p => p.n === n)) return; S.np = (S.np || 0) + 1; S.prisonniers.push({ id: S.np, n, r, t: S.tour, v: M.entier(S, 35, 85) }); M.noter(S, `${n.charAt(0).toUpperCase() + n.slice(1)} est pris ${lieu ? "devant " + laVille(lieu) : "au combat"}.`, "bon"); }

// ---------- ce que l'Ordre peut faire ----------
const paie = (S, n = 1) => { S.ordres -= n; }, sansOrdre = S => S.ordres < 1 ? M.non("Plus d'ordre cette saison.") : null;
export const ACTIONS_R = {
  espions(S, r) {
    const e = sansOrdre(S); if (e) return e; const f = M.repOrient(S); if (!f) return M.non("Personne sur place."); if (S.or.or < 15) return M.non("Il faut 15 besants."); paie(S); S.or.or -= 15;
    if (M.rnd(S) < .55 + M.val(f, "D") * .035) { (S.sait ||= {})[r] = S.tour + 6; return M.oui(`Un marchand parle : ${tete(S, r).n} ${texteBut(S, r)}.`); } retenir(S, r, -3, "Vous avez glissé un espion chez lui"); return M.oui("L'homme n'est pas revenu. On a retrouvé sa bourse.");
  },
  entente(S, r, contre) { // un prince musulman contre un autre
    const e = sansOrdre(S); if (e) return e; const R = tete(S, r), f = M.repOrient(S); if (!f) return M.non("Personne sur place pour négocier."); if (avis(S, R) < 15) return M.non(`Il faut 15 d'estime. ${R.n} n'y pense même pas.`); if ((S.ententes || []).some(x => x.r === r)) return M.non("Une entente court déjà."); if (S.or.or < 30) return M.non("Il faut 30 besants."); paie(S); S.or.or -= 30; M.ouvrirCodex(S, "entente"); M.accuser(S, "infideles");
    if (M.rnd(S) > .4 + M.val(f, "D") * .045 + avis(S, R) / 200) return M.oui(`${R.n} écoute, sourit et remet sa réponse à plus tard.`); (S.ententes ||= []).push({ r, contre, fin: S.tour + 10 }); retenir(S, contre, -8, `Vous vous êtes entendus avec ${R.n}`); M.appliquer(S, { faveur: -3 }); M.noter(S, `Entente avec ${R.n} contre ${M.nomRoyaume(S, contre)}.`, "bon"); return M.oui(`${R.n} promet ses cavaliers si ${M.nomRoyaume(S, contre)} attaque près de chez lui.`);
  },
  rendreEmir(S, id) { const p = S.prisonniers.find(x => x.id === +id); if (!p) return M.non("Il n'est plus là."); S.prisonniers = S.prisonniers.filter(x => x !== p); retenir(S, p.r, 13, `Vous avez rendu ${p.n} sans rançon`); return M.oui(`${p.n.replace(/^l/, "L")} repart avec son cheval et ses armes.`); },
  ranconEmir(S, id) { const p = S.prisonniers.find(x => x.id === +id); if (!p) return M.non("Il n'est plus là."); S.prisonniers = S.prisonniers.filter(x => x !== p); S.or.or += p.v; retenir(S, p.r, -2, `Vous avez vendu ${p.n}`); return M.oui(`${p.v} besants pour ${p.n}.`); },
  echangerEmir(S, id) { const p = S.prisonniers.find(x => x.id === +id), f = p && M.vivants(S).find(f => f.captif?.r === p.r); if (!f) return M.non("Aucun de nos frères n'est entre ses mains."); S.prisonniers = S.prisonniers.filter(x => x !== p); delete f.captif; f.blesse = S.tour + 1; f.loy = Math.min(100, f.loy + 25); M.memoire(S, f, "Échangé contre un émir."); M.noter(S, `${f.nom} est échangé contre ${p.n}.`, "bon"); return M.oui(`${f.nom} rentre parmi nous.`); },
};
export const allieEntente = (S, m) => (S.ententes || []).find(e => e.contre === m.r && (M.PROV[m.cible].vois.some(v => S.prov[v]?.r === e.r) || M.PROV[m.cible].vois.some(v => M.PROV[v]?.vois.some(w => S.prov[w]?.r === e.r))));

const PROVN = (S, r) => { const i = ['ale', 'dam', 'cai', 'mos'].find(i => S.prov[i]?.r === r) || Object.keys(S.prov).find(i => S.prov[i].r === r); return i ? aVille(M.PROV[i].ville) : 'chez moi'; };
const enMoi = t => t.replace("Vous lui avez", "Vous m'avez").replace("Vous l'avez", "Vous m'avez").replace("l'ont repoussé", "m'ont repoussé").replace("chez lui", "chez moi").replace(/^Sa /, "Ma ").replace(/ ses /, " mes ");
// une phrase, selon l'humeur. Paroles inventées pour le jeu.
export function parole(S, R) {
  const v = avis(S, R), t = R.t, S1 = souvenirsR(S, R)[0], lieu = PROVN(S, R.r); if (treve(S, R.r)) return t.includes("fourbe") ? "Une signature est une signature. Jusqu'à demain." : "Nous avons juré. Que chacun rentre ses moissons."; if (v >= 45) return "Vous êtes les seuls de votre peuple à qui je prêterais un cheval."; if (v >= 20) return t.includes("genereux") ? "Un ennemi qui tient parole vaut mieux qu'un ami bavard." : "Je vous combattrai demain. Ce soir, asseyez-vous.";
  if (v <= -45) return t.includes("fervent") ? "Je prie pour vous voir reprendre la mer. Je n'attendrai pas qu'on m'exauce." : `J'ai une citerne vide ${lieu}. Elle vous attend.`; if (S1 && S1.v < 0) return `Je n'ai pas oublié. ${enMoi(S1.txt)}.`; if (t.includes("patient")) return "Le temps travaille pour moi. Il mange dans ma main."; if (t.includes("diplomate")) return "Que voulez-vous vraiment ? Commençons par là."; if (t.includes("fetard")) return "Revenez quand j'aurai dormi."; return "Dites ce que vous avez à dire.";
}
