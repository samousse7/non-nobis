// La chronique illustrée : ce que votre Ordre a vécu, raconté Maître par Maître. Tout vient de la partie (S.annales, S.regnes, S.fils), rien n'est ajouté.
import * as M from "./moteur.js";
import * as His from "./histoires.js";
import { PROV } from "./moteur.js";
import { EVENEMENTS } from "./evenements.js";
import { BATAILLES } from "./historiques.js";
import { PRIVILEGES } from "./donnees.js";
import { portrait } from "./dessins.js";
import { vueDe, banniere } from "./scenes.js";

const P1 = n => String(n).split(/ de | d'| des | du /)[0], an = t => 1119 + Math.floor(t / 4), SAIS = ["au printemps", "à l'été", "à l'automne", "à l'hiver"], esc = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const min = s => s.charAt(0).toLowerCase() + s.slice(1), maj = s => s.charAt(0).toUpperCase() + s.slice(1), de = n => /^[AEIOUÉÈÊH]/.test(n) ? "d'" + n : "de " + n, pt = s => /[.!?»…]$/.test(s) ? s : s + ".", choisi = (L, t) => L[(t * 7 + 3) % L.length];
const TRAIT = {
  hardi: ["Il chargeait d'abord et comptait ensuite.", "On le trouvait toujours du mauvais côté de la porte.", "Il a cassé onze lances et trois doigts."],
  prudent: ["Il faisait fermer les portes avant que l'on ait fini d'expliquer pourquoi.", "Il goûtait l'eau de chaque puits, et il attendait.", "Il n'a jamais perdu une clef."],
  lettre: ["Il lisait tout, même les étiquettes des jarres.", "Il corrigeait les lettres du patriarche avant de lui répondre.", "Il écrivait petit, pour économiser les moutons."],
  eloquent: ["On lui donnait raison avant la fin de sa phrase, pour pouvoir dîner.", "Il pouvait parler une heure à un mur, et le mur bougeait.", "Les princes le laissaient commencer, c'était leur erreur."],
  pieux: ["Il arrivait à matines avant la cloche.", "Il priait à voix basse, et l'on baissait la voix autour de lui.", "Il a usé une marche de la chapelle, toujours la même."],
  avide: ["Sous lui, on a compté les chandelles.", "Il connaissait le prix de tout ce qu'on lui offrait.", "Il revendait les cadeaux des princes, parfois aux mêmes princes."],
  orgueilleux: ["Il ne demandait jamais son chemin.", "Il s'est trompé deux fois, dit-il. On n'a pas su lesquelles.", "Il entrait dans les pièces comme dans une ville prise."],
  humble: ["Il servait à table quand personne ne l'en empêchait.", "Des visiteurs lui ont confié leur cheval, en le prenant pour un valet. Il a pris le cheval.", "Il s'asseyait en bout de banc."],
  austere: ["Il a supprimé le poivre.", "Il dormait sur une planche, et il trouvait la planche un peu molle.", "Il a fait enlever les coussins de la salle du chapitre. Il y en avait deux."],
  mondain: ["Les princes l'invitaient deux fois.", "Il savait quel comte ne parlait plus à quel comte, et pourquoi.", "Il avait un manteau pour la guerre et un autre pour les évêques."],
  veteran: ["Il s'asseyait toujours face à la porte.", "Il reconnaissait un cheval boiteux au bruit, de l'autre côté d'un mur.", "Il ne racontait jamais les batailles. On le savait par les autres."],
  ambitieux: ["Il avait toujours su qu'il serait là.", "Il s'était entraîné à la signature.", "Il regardait déjà la carte d'après."],
  loyal: ["Il finissait ce que les autres avaient promis.", "On pouvait lui laisser une ville, une bourse ou un secret.", "Il est revenu chaque fois qu'il l'avait dit."],
};
const trait = (q, vu) => { const L = TRAIT[q]; if (!L) return ""; const x = L.find(s => !vu.has(s)) || ""; vu.add(x); return x; };
const RANG = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième", "onzième", "douzième", "treizième", "quatorzième", "quinzième", "seizième", "dix-septième", "dix-huitième", "dix-neuvième", "vingtième"];
const GAGNE = ["On a gagné, et l'on a mis jusqu'au soir à le croire.", "La bannière est rentrée debout.", "Ce soir-là, on a mangé chaud.", "Les hommes ont chanté tout de travers sur le chemin du retour."], PERDU = ["On a compté les chevaux, puis les hommes, deux fois.", "La bannière est rentrée pliée.", "Personne n'a demandé où étaient les autres.", "On n'a rien chanté au retour."];
const ouvre = { au: 1, "à": 1 };
function decision(l) { // « S'installer au Temple » devient « l'Ordre choisit de s'installer au Temple »
  const m = l.split(" "), inf = w => /(er|ir|re|oir)$/.test(w) && !/^(hier|frère|notre|votre|entre|contre|autre|quatre|encore|gloire|mer|hiver|terre|guerre|pierre|jure|chapitre|maître|titre|ordre|verre|or)$/i.test(w), w0 = m[0].replace(/^(S'|L'|N'|Y |En )/i, ""), pron = /^(Se|Lui|Leur|En|Y|Ne|Tout|Rien|Bien)$/.test(m[0]) && m.slice(1, 4).some(inf) || /^(Le|La|Les)$/.test(m[0]) && m[1] && /^[a-zé]/.test(m[1]) && inf(m[1]);
  if (/\b(vous|vos|votre|nous|nos|notre|je|mon|ma)\b/i.test(l) || /[«:?!]/.test(l) || !(inf(w0) || pron)) return `On répond : « ${pt(l.replace(/^«\s*|\s*»$/g, ""))} »`;
  const suite = l.replace(/( et |, puis |, )([a-zéèê']+)(?= |$|,)/g, (q, s, w) => inf(w) ? s + (/^[aeiouéèê]/.test(w) ? "d'" : "de ") + w : q); return `L'Ordre choisit ${/^([aeiouéèêy]|h(on|abi|ési|ér))/i.test(l) ? "d'" : "de "}${pt(min(suite))}`;
}
const propre = (r, l) => r && !/vous a (demandé|dit)|undefined/.test(r) ? r : null;

export function composer(S, o = {}) { // S : une partie ; o.bilan : le tableau de comparaison, o.avant : une chronique plus ancienne à continuer
  if (S.proces) return { ...(o.avant || { chap: [], gens: [], de: 1306 }), a: an(S.tour), proces: duProces(S, o) };
  const A = S.annales || [], F = i => S.freres[i], C = { de: an(S.regnes[0]?.t ?? 0), a: an(S.tour), chap: [], gens: [], bilan: o.bilan || null, chif: { ch: M.hommes(S).ch, maisons: M.maisons(S).length, pelerins: S.stats.pelerins, joues: S.stats.joues || 0 }, fin: S.fini?.cause || null }; let nb = 0, vues = []; const dit = new Set(), vu = new Set(), CLEF = ["jer", "acr", "ant", "tri", "asc", "ede", "tyr", "cai", "dam", "ale"];
  S.regnes.forEach((r, i) => {
    const f = F(r.f); if (!f) return; const t0 = i ? r.t : -1, t1 = S.regnes[i + 1]?.t ?? S.tour + 1, moi = A.filter(x => x.t >= t0 && x.t < t1), L = [], marge = [];
    for (const x of moi) {
      if (x.k === "v") { if (!CLEF.includes(x.i)) continue; const w = PROV[x.i]?.w || 1; L.push({ t: x.t, w: 2.4 + w * .9 + (x.i === "jer" ? 5 : x.i === "acr" ? 4 : 0), ton: x.g ? "bon" : "mauvais", v: x.i === "jer" ? "jerusalem" : x.g ? "siege" : null, txt: `${maj(SAIS[x.t % 4])}, on ${x.g ? "prend" : "perd"} ${M.PROV[x.i].ville.replace(/^Le /, "le ")}${x.g === 2 ? " et l'on y lève la bannière du Temple" : ""}.` }); }
      else if (x.k === "b") { const n = (x.m || []).map(F).filter(Boolean).map(g => P1(g.nom)), H = x.h && BATAILLES[x.h]; L.push({ t: x.t, w: H ? 7 : 2.2, ton: x.v ? "bon" : "mauvais", v: H ? "bataille" : null, txt: `<b>${esc(x.n)}</b>. ${choisi(x.v ? GAGNE : PERDU, x.t)}${n.length ? ` ${n.slice(0, 3).join(", ")} ${n.length > 1 ? "n'en sont pas revenus" : "n'en est pas revenu"}.` : ""}` }); }
      else if (x.k === "p") { const p = PRIVILEGES.find(q => q.id === x.id); if (p) L.push({ t: x.t, w: 6, ton: "bon", v: "rome", txt: `<b>${esc(p.n)}</b>. ${esc(pt(p.d))}` }); }
      else if (x.k === "s") { const E = EVENEMENTS[x.id]; if (!E) continue; const q = x.id.startsWith("h_"); if (!q) { if (dit.has(x.id)) continue; dit.add(x.id); } const ti = typeof E.titre === "string" ? E.titre : "", rep = propre(x.r); if (q) { const ps = (x.p || []).map(F).filter(Boolean); if (!rep || !ps.length || dit.has(rep)) continue; dit.add(rep); marge.push({ t: x.t, w: /4|5|3|ser3/.test(x.id) ? 3 : 1, p: ps.slice(0, 2).map(g => portrait(S, g, 46)), txt: `<b>${ps.map(g => P1(g.nom)).join(" et ")}</b>, ${an(x.t)}. ${esc(rep)}` }); continue; } L.push({ t: x.t, w: 3 + (rep ? 1.6 : 0) + (E.codex ? .6 : 0), v: vueDe(E.img, E.titre, x.id), txt: `<b>${esc(pt(ti))}</b> ${esc(decision(x.l))}${rep ? ` ${esc(rep)}` : ""}` }); }
    }
    for (const g of [1, 0]) { const V = [...new Set(moi.filter(x => x.k === "v" && !!x.g === !!g && !CLEF.includes(x.i)).map(x => M.PROV[x.i].ville.replace(/^Le /, "le ")))]; if (V.length) { const t = moi.filter(x => x.k === "v" && !!x.g === !!g && !CLEF.includes(x.i)).pop().t; L.push({ t, w: 2.8, ton: g ? "bon" : "mauvais", txt: `On a ${g ? "pris" : "perdu"} ${V.length > 6 ? `${V.slice(0, 5).join(", ")} et ${V.length - 5} autres places` : V.length > 1 ? `${V.slice(0, -1).join(", ")} et ${V[V.length - 1]}` : V[0]}.` }); } }
    if (!L.length) for (const j of S.journal.filter(j => j.ton && j.t >= t0 && j.t < t1).slice(0, 7)) L.push({ t: j.t, w: 1, ton: j.ton, txt: esc(j.txt) }); // les parties commencées avant la chronique
    const G = L.sort((a, b) => b.w - a.w).slice(0, i ? 8 : 9), im = G.find(x => x.v && !vues.slice(-3).includes(x.v))?.v || G.find(x => x.v)?.v; if (im) vues.push(im); G.sort((a, b) => a.t - b.t); marge.sort((a, b) => b.w - a.w); if (!G.length && r.fin != null && A.length && r.fin <= A[0].t) { nb++; (C.avant ||= []).push({ p: portrait(S, f, 56), nom: f.nom, de: an(r.t), a: an(r.fin) }); return; } const lignes = []; for (const x of G) { const a = an(x.t), der = lignes[lignes.length - 1]; if (der && der.an === a) der.p.push(x); else lignes.push({ an: a, p: [x] }); }
    nb++; const duree = Math.max(1, Math.round(((r.fin ?? S.tour) - r.t) / 4)), tr = [trait(f.traits[0], vu), i % 2 ? trait(f.traits[1], vu) : ""].filter(Boolean);
    C.chap.push({ nom: f.nom, rang: `${RANG[nb - 1] || nb + "e"} Maître`, de: an(r.t), a: r.fin != null ? an(r.fin) : an(S.tour), port: portrait(S, f, 92), img: im || null, intro: `${f.nom} ${i ? "a été élu" : "a été le premier"} à ${M.age({ ...S, tour: r.t }, { ...f, vif: true })} ans. ${tr.join(" ")}`, lignes: lignes.map(l => ({ an: l.an, p: l.p.map(({ ton, txt }) => ({ ton, txt })) })), marge: marge.slice(0, 2).map(({ p, txt }) => ({ p, txt })), fin: r.fin != null && f.cause ? `${P1(f.nom)} ${f.cause}, après ${duree > 1 ? `${duree} ans` : "un an"} de charge.` : r.fin == null && !S.fini ? `${P1(f.nom)} gouverne encore.` : "" });
  });
  gens(S, C, F); return C;
}
function gens(S, C, F) { // ceux que l'on n'élit pas, et dont on garde le nom
  const T = Object.values(S.freres), M_ = new Set(S.regnes.map(r => r.f)), dur = f => ((f.vif ? S.tour : f.mort ?? S.tour) - f.entree) / 4, X = T.filter(f => !M_.has(f.id)), ajoute = (f, titre, txt) => f && C.gens.push({ p: portrait(S, f, 56), nom: f.nom, titre, txt }); const L = His.plusLongue(S);
  if (L?.length > 2) C.gens.push({ p: "", rang: L.slice(-6).map(i => portrait(S, F(i), 46)), nom: "De maître en élève", titre: `${L.length} générations`, txt: `${L.map(i => P1(F(i).nom)).join(", puis ")}. Ils ont mangé deux par deux dans la même écuelle pendant ${Math.max(1, Math.round((S.tour - F(L[0]).entree) / 4))} ans. On n'a jamais retrouvé l'écuelle.` });
  const lg = X.filter(f => f.entree >= 0).sort((a, b) => dur(b) - dur(a))[0]; ajoute(lg, "Le plus long service", lg && `${Math.round(dur(lg))} ans sous l'habit. ${lg.vif ? "Il est encore là. Il dit que ce n'est pas une performance." : `${P1(lg.nom)} ${lg.cause}.`}`);
  const br = X.filter(f => f !== lg).sort((a, b) => b.xp - a.xp)[0]; ajoute(br, "Le meilleur bras", br && `${maj(trait(br.traits[0], new Set(C.chap.map(c => c.intro).flatMap(s => Object.values(TRAIT).flat().filter(q => s.includes(q))))) || "On le mettait à droite, parce que c'est là que l'on casse.")} ${br.vif ? "Il s'exerce encore dans la cour, le matin." : `Il ${br.cause}.`}`);
  const se = (S.secrets || []).filter(s => s.etat === "garde").slice(-1)[0]; if (se) { const f = T.find(g => g.nom === se.nom); ajoute(f, "Une page collée", `On n'écrira pas ici ce que ${P1(se.nom)} a fait en ${se.an}. On écrira seulement que quelqu'un le savait, et qu'il s'est tu.`); }
  const pa = X.filter(f => !f.vif && /perdu l'habit|passé à|rejoint Saint|enfui|quitté l'Ordre/.test(f.cause || "")); if (pa.length) { const f = pa[pa.length - 1]; ajoute(f, "Celui qui est parti", `${P1(f.nom)} ${f.cause}, en ${an(f.mort)}.${pa.length > 1 ? ` Il n'est pas le seul : ${pa.length} ont rendu leur manteau.` : ""} Son lit a été donné. Son clou, à la chapelle, est resté vide.`); }
}
function duProces(S, o) { const J = S.journal.filter(j => j.ton).map(j => ({ q: j.q || String(an(j.t)), ton: j.ton, txt: esc(j.txt) })), pas = Math.max(1, Math.ceil(J.length / 16)); return { ...(o.proces || {}), lignes: J.filter((_, i) => i % pas === 0 || i === J.length - 1), page: S.proces.suite?.fils?.page || null }; }

// ---------- la mise en page ----------
const lettrine = t => { const m = t.match(/^(<b>)?([A-ZÉÈÀÊÎÔÛÇ])/); return m ? `${m[1] || ""}<span class="lettrine">${m[2]}</span>${t.slice(m[0].length)}` : t; };
export function page(C, { chif = true, epilogue = "" } = {}) {
  const T = C.chap.length, im = v => `<figure>${banniere(v)}</figure>`; let h = `<article class="chron"><header><p class="rub">Ici commence</p><h1>La chronique des pauvres chevaliers du Christ et du Temple</h1><p class="rub">telle qu'elle s'est passée cette fois, de ${C.de} à ${C.a}</p></header>`;
  if (C.avant?.length) h += `<section><h2>Ceux d'avant</h2><p class="deb">${lettrine("Le copiste n'était pas né. Il recopie leurs noms, et il s'applique.")}</p>${C.avant.map(c => `<div class="tet pt">${c.p}<div><p class="rub">${c.de} à ${c.a}</p><h3>${esc(c.nom)}</h3></div></div>`).join("")}</section>`;
  C.chap.forEach((c, i) => { h += `<section>${c.img ? im(c.img) : ""}<div class="tet">${c.port}<div><p class="rub">${c.rang}, ${c.de === c.a ? c.de : `${c.de} à ${c.a}`}</p><h2>${esc(c.nom)}</h2></div></div><p class="deb">${lettrine(esc(c.intro))}</p>${c.lignes.map(l => `<div class="an"><b>${l.an}</b><div>${l.p.map(p => `<p class="${p.ton === "mauvais" ? "mal" : p.ton === "bon" ? "bien" : ""}">${p.txt}</p>`).join("")}</div></div>`).join("") || `<p class="vide">Le copiste a laissé cette page blanche. Il ne s'est rien passé, ou il était malade.</p>`}${c.marge.map(m => `<aside>${m.p.length ? `<span class="gens">${m.p.join("")}</span>` : ""}<p>${m.txt}</p></aside>`).join("")}${c.fin ? `<p class="fin">${esc(c.fin)}</p>` : ""}</section>`; });
  if (C.gens.length) h += `<section><h2>Ceux dont on garde le nom</h2>${C.gens.map(g => `<div class="tet pt">${g.rang ? `<span class="gens">${g.rang.join("")}</span>` : g.p}<div><p class="rub">${g.titre}</p><h3>${esc(g.nom)}</h3><p>${esc(g.txt)}</p></div></div>`).join("")}</section>`;
  if (C.proces) { const p = C.proces; h += `<section>${im(p.img || "ile")}<p class="rub">Le procès, 1306 à 1314</p><h2>${esc(p.titre || "La fin")}</h2>${p.lignes.map(l => `<div class="an"><b>${esc(l.q).replace(/^(\d+)(er)? /, "$1$2 ")}</b><div><p class="${l.ton === "mauvais" ? "mal" : l.ton === "bon" ? "bien" : ""}">${l.txt}</p></div></div>`).join("")}${p.page === "brule" ? `<p class="fin">Le registre d'Acre a été brûlé en 1307. Tout ce qui précède est donc écrit de mémoire.</p>` : p.page === "pape" ? `<p class="fin">Un exemplaire a été montré au pape en 1307. Il l'a rendu ouvert.</p>` : ""}${(p.sort || []).length ? `<div class="sorts">${p.sort.map(s => `<div class="tet pt">${s.p}<div><h3>${esc(s.nom)}</h3><p>${esc(s.txt)}</p></div></div>`).join("")}</div>` : ""}</section>`; }
  if (epilogue) h += `<section>${im("tomar")}<p class="rub">Au Portugal, 1307 à 1460</p><h2>Ce qui a continué</h2><p class="deb">${lettrine(epilogue)}</p></section>`;
  if (C.bilan) h += `<section><h2>Et dans l'autre livre</h2><p class="deb">${lettrine("L'histoire, celle des archives, ne s'est pas toujours passée ainsi. On met les deux côte à côte.")}</p>${C.bilan}</section>`;
  return h + `<footer>${chif && C.chif ? `<p>Fait par ${C.chif.ch} chevaliers dans ${C.chif.maisons} maisons, pour ${Math.round(C.chif.pelerins).toLocaleString("fr-FR")} pèlerins.</p>` : ""}<p class="rub">Non nobis, Domine</p></footer></article>`;
}

// ---------- le fichier à garder : une seule page, images comprises ----------
const enData = async u => { const b = await fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };
export async function fichier(html, css) {
  const U = [...new Set([...html.matchAll(/(?:href|src)="(img\/[^"]+)"/g)].map(m => m[1]))], D = {}; await Promise.all(U.map(async u => { try { D[u] = await enData(u); } catch { D[u] = ""; } })); const corps = html.replace(/(href|src)="(img\/[^"]+)"/g, (_, a, u) => `${a}="${D[u]}"`);
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chronique du Temple</title><style>:root{--encre:#14121c;--rouge:#b81028;--bon:#17663f}*{box-sizing:border-box}body{margin:0;background:#d9cba4;font:18px/1.5 Georgia,"Times New Roman",serif;color:#2a2018}.chron{margin:0 auto;max-width:760px}table{width:100%;border-collapse:collapse;font-size:15px}td,th{text-align:left;padding:7px 8px;border-top:1px solid #b9a678;vertical-align:top}${css}</style></head><body>${corps}</body></html>`;
}
export { decision };
