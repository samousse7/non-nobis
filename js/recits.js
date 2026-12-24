// Les récits : des chapitres courts, joués à part, qui ont chacun leur règle du jeu. Ici, ce qu'ils ont en commun, sans affichage.
import * as M from "./moteur.js";
import * as K from "./combat.js";
import { ARMES } from "./donnees.js";
import { DIFF } from "./guerre.js";
import { COMBATS } from "./recits-batailles.js";

export const RECITS = {}, inscrire = r => { RECITS[r.id] = r; };
export const { rnd, entre, entier, tire } = M, borne = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)), T = R => RECITS[R.recit];
export const DUR = { novice: -1, chevalier: 0, veteran: 1 }, dur = R => DUR[R.diff] ?? 0;
export const neuf = (id, her = null, diff = "chevalier", graine) => {
  const R = { v: 1, recit: id, rng: graine ?? Math.floor(Math.random() * 1e9), diff, her, tour: 0, date: "", priv: { regle: 1, croix: 1 }, freres: {}, eq: [], file: [], vus: {}, journal: [], codex: {}, ordres: 0, i: 0, x: {}, fini: null };
  RECITS[id].neuf(R, her || {}); return R;
};
export function homme(R, nom, terre, ne, [G, A, D, P], traits, o = {}) { const f = M.creerFrere(R, [nom, terre, ne, G, A, D, P, traits], false); Object.assign(f, o); if (o.xp == null) f.xp = 40 + G * 14; R.eq.push(f.id); return f; }
export const equipe = R => R.eq.map(i => R.freres[i]).filter(f => f.vif), dispo = R => equipe(R).filter(f => !(f.pris > R.i) && !(f.blesse > R.i));
export const val = M.val, dater = (R, an, q, txt) => { R.tour = Math.round((an - 1119) * 4 + q); R.date = txt; };
export const chance = (R, f, k, seuil, plus = 0) => borne(.5 + ((f ? val(f, k) : 3) - seuil) * .085 + plus - dur(R) * .06, .07, .95), essai = (R, p) => rnd(R) < p;
export const mots = p => p >= .85 ? "Presque sûr" : p >= .68 ? "Bonnes chances" : p >= .5 ? "Une chance sur deux" : p >= .33 ? "Risqué" : "Très risqué";
export const meilleur = (R, k) => dispo(R).sort((a, b) => val(b, k) - val(a, k))[0] || null;
export const occuper = (R, f, n = 1) => { if (f) f.pris = R.i + n; };
export function noter(R, txt, ton = "") { R.journal.push({ d: R.date, txt, ton }); if (R.journal.length > 80) R.journal.shift(); }
export const ouvrir = (R, k) => { if (k && T(R).CODEX[k]) R.codex[k] = 1; };
export const evt = (R, id, x = {}) => R.file.push({ ev: id, x }), rap = (R, titre, scene, ton, txt, o = {}) => R.file.push({ rap: { titre, scene, ton, txt, ...o } }), combat = (R, id, x = {}) => R.file.push({ combat: id, x });
export function perdre(R, f, cause) { if (!f?.vif) return; f.vif = false; f.mort = R.tour; f.cause = cause; noter(R, `${f.nom} ${cause}.`, "mauvais"); }
export const choix = (R, e) => T(R).EV[e.ev].choix(R, e.x).filter(Boolean);
export function choisir(R, k) { // applique un choix ; ce qu'il renvoie devient la page suivante
  const e = R.file[0], E = T(R).EV[e.ev], c = choix(R, e)[k]; if (!c || c.off) return; R.file.shift(); R.vus[e.ev] = 1; ouvrir(R, E.codex); const n = R.file.length, r = c.f?.(R, e.x), neufs = R.file.splice(n); if (r) { const p = typeof r === "string" ? { txt: r } : r; neufs.unshift({ rap: { titre: p.titre || E.titre, scene: p.scene || E.scene, ton: p.ton || "", txt: p.txt, codex: p.codex, pers: p.pers, date: e.x?.date } }); } R.file.unshift(...neufs);
}
export function passer(R) { const e = R.file.shift(); if (e?.rap) ouvrir(R, e.rap.codex); }

// ---------- combats ----------
export const nivMoyen = F => F.length ? F.reduce((s, f) => s + M.niveau(f), 0) / F.length : 2;
export function lancer(R, id, x, F) {
  const C = COMBATS[id], moy = nivMoyen(F), nv = borne(Math.round(moy * .8 + .6) + (DIFF[R.diff]?.nv || 0), 1, 9), carte = JSON.parse(JSON.stringify(C.carte)); for (const v of carte.evts || []) for (const u of v.u || []) { u.niv = borne(nv + (u.dn || 0), 1, 9); u.camp ||= "e"; u.dur = 1.05; }
  const al = F.map(f => ({ type: ARMES[C.apied && f.arme === "lance" ? "ecu" : f.arme].t, nom: f.nom, fid: f.id, G: val(f, "G"), P: val(f, "P"), traits: f.traits, niv: M.niveau(f) })); for (const u of C.rang(R, x)) al.push({ niv: Math.max(1, Math.round(moy * .6)), ...u }); for (let i = 0; i < (C.civils?.n || 0); i++) al.push({ type: "pele", camp: "n", niv: 2 + Math.floor(nv / 2), nom: C.civils.noms?.[i] || C.civils.nom, peau: C.civils.peau?.[i % C.civils.peau.length], role: C.civils.role });
  const ennemis = C.ennemis(R, x).map(u => ({ ...u, niv: borne(nv + (u.dn || 0), 1, 9), dur: u.dur || 1.08 })), B = K.creer({ main: carte, graine: entier(R, 1, 1e9), theme: "main", objectif: { ...C.obj }, allies: al, ennemis, liens: {}, plan: C.plan || "ligne", info: { lieu: C.titre, but: C.but, musique: C.musique || "bataille", chef: C.chef || null } }); R.bataille = { id, x, B }; return B;
}
export function conclure(R) {
  const { B, id, x } = R.bataille, V = B.fini === "victoire"; delete R.bataille; const out = { issue: B.fini, titre: B.info.lieu, id, freres: [], ennemis: B.unites.filter(u => u.camp === "e" && u.parti && !u.enfui).length, manches: B.manche, sauves: B.unites.filter(u => u.camp === "n" && (u.sauf || V && K.debout(u))).length, civils: B.unites.filter(u => u.camp === "n").length };
  for (const u of B.unites.filter(u => u.fid)) { const f = R.freres[u.fid]; if (!f) continue; const n0 = M.niveau(f), g = Math.round(8 + u.xp + (V ? 6 : 0)); f.xp += g; let sort = "sauf"; if (u.ko !== null || u.perdu) { const p = rnd(R); sort = p < (V ? .06 : .2) + dur(R) * .05 ? "mort" : "blesse"; } if (sort === "blesse") f.blesse = R.i + 2; if (sort === "mort") perdre(R, f, "est tombé l'épée à la main"); out.freres.push({ id: f.id, xp: g, n0, n1: M.niveau(f), sort, tues: u.tues }); }
  T(R).apres(R, id, V, { ...out, x }); return out;
}
export function deleguer(R) { const e = R.file.shift(), C = COMBATS[e.combat], p = borne(.42 + (nivMoyen(dispo(R)) - 3) * .06 - dur(R) * .08, .15, .75), V = rnd(R) < p; T(R).apres(R, e.combat, V, { sauves: V ? Math.ceil((C.civils?.n || 0) * .75) : Math.floor((C.civils?.n || 0) * .25), civils: C.civils?.n || 0, x: e.x, sans: 1 }); return V; }
export { COMBATS };
