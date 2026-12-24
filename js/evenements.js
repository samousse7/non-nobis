// Événements. "statut" dit d'où vient la scène : avéré, débattu, légende, ou fiction.
// quand(S) : condition. poids : événement libre tiré au hasard. eff : effets appliqués et affichés au joueur.
import { T, HISTORIQUES, ROYAUMES, enProv, aVille, laVille } from "./donnees.js";
import { PROV, maitre, souverain, creerFrere, maisons, estOr, estOc, ami, hommes, hommesOrient, vivants, val, op, lier, posteDe, tire, rnd, entre, entier, creerMenace, changerMain, plusGrande, noter, obtenirPriv, abdiquer, appliquer, nomRoyaume, repOccident, accueil, saison, declencher, mettreEnAttente, niveau, valeur, mourir, libererPoste, securite, nommer } from "./moteur.js";
import { PROCES } from "./evenements3.js";
import { SUITE, CHRONIQUE2, saison2 } from "./evenements2.js";
import { SIECLE, CHRONIQUE3 } from "./evenements4.js";
import { HISTOIRES } from "./histoires.js";
import { devoir, risque, accuser, GAGES } from "./dettes.js";
export { saison2 };

const M = S => maitre(S).nom, tient = (S, i) => ami(S.prov[i].r), roiJ = S => souverain(S, "jerusalem");
export const maisonOffre = (S, i, niv, ch, se) => { const b = plusGrande(S), m = S.prov[b]?.maison; ch = Math.min(ch, Math.max(0, (m?.ch || 0) - 2)); se = Math.min(se, m?.se || 0); if (S.prov[i].maison) { S.prov[i].maison.niv = Math.max(S.prov[i].maison.niv, niv); return; } if (m) { m.ch -= ch; m.se -= se; } S.prov[i].maison = { niv, ch, se, cmd: null }; };
export const prelever = (S, part) => { const de = {}; let ch = 0, se = 0; for (const p of maisons(S, estOr)) { const m = S.prov[p].maison, a = Math.floor(m.ch * part), b = Math.floor(m.se * part); if (a + b) { m.ch -= a; m.se -= b; de[p] = [a, b]; ch += a; se += b; } } return { ch, se, de }; };
const paire = S => { const V = vivants(S).filter(f => f.id !== S.maitre); let b = null; for (const a of V) for (const c of V) if (a.id < c.id) { const o = op(S, a, c) + op(S, c, a); if (!b || o < b.o) b = { a: a.id, b: c.id, o }; } return b && b.o < -10 ? b : null; };
const tiede = (S, x = 38) => vivants(S).filter(f => f.id !== S.maitre && f.loy < x).sort((a, b) => a.loy - b.loy)[0];

export const EVENEMENTS = {
  ouverture: {
    titre: "Le chemin du Jourdain", img: "desert", statut: "avéré", codex: "paques",
    texte: S => `Pâques 1119. Sept cents pèlerins descendaient sans armes de Jérusalem vers le Jourdain. Des cavaliers venus d'Ascalon et de Tyr en ont tué trois cents et emmené soixante autres.\n\nHugues de Payns, chevalier champenois, réunit huit compagnons. Ils jurent de garder les routes de Terre sainte. Ils n'ont ni règle, ni maison à eux, ni presque d'argent.`,
    choix: () => [
      { l: "Garder d'abord la route du Jourdain", eff: { prestige: 3 }, d: "Jéricho plus sûre", fx: S => { S.prov.jeri.inf -= 16; } },
      { l: "Garder d'abord le chemin de Jaffa", eff: { prestige: 2, lien: { jaf: 6 } }, d: "Jaffa plus sûre", fx: S => { S.prov.jaf.inf -= 16; } },
      { l: "Chercher d'abord de quoi vivre", eff: { or: 25 } }],
  },
  champ: {
    titre: "Le Champ du Sang", img: "epees", statut: "avéré", codex: "champ", quand: S => S.tour >= 1 && tient(S, "ant"),
    texte: S => `Le 28 juin, Ilghazi d'Alep a encerclé l'armée d'Antioche. Le prince Roger est mort, ses chevaliers avec lui. L'Outre-Oronte est perdu et le nord n'a plus de défenseurs.\n\nLe roi Baudouin part en hâte prendre la régence d'Antioche.`,
    choix: () => [
      { l: "Escorter le roi vers le nord", eff: { rel: { jerusalem: 8, antioche: 12 }, prestige: 2, se: -4, ch: -1 }, fx: S => { perteNord(S); } },
      { l: "Tenir la route pendant son absence", eff: { rel: { jerusalem: 4 }, route: 5 }, fx: S => { perteNord(S); } },
      { l: "Prier pour les morts et resserrer les rangs", eff: { cohesion: 6 }, fx: S => { perteNord(S); } }],
  },
  naplouse: {
    titre: "L'assemblée de Naplouse", img: "couronne", statut: "débattu", codex: "naplouse", quand: S => S.tour >= 3 && tient(S, "nap"),
    texte: S => `Janvier 1120. Le roi et le patriarche ont réuni prélats et barons à Naplouse. ${M(S)} y présente ses compagnons et leurs vœux : pauvreté, chasteté, obéissance.\n\nBaudouin II propose de les loger dans une aile de son palais, que tous appellent le Temple de Salomon.`,
    choix: () => [
      { l: "S'installer au Temple", eff: { prestige: 6, rel: { jerusalem: 8 } }, d: "L'Ordre prend son nom", fx: S => { S.faits.naplouse = S.tour; S.codex.temple ||= S.tour; } },
      { l: "Demander plutôt des villages", eff: { renteOr: 3, rel: { jerusalem: 3 }, prestige: 2 }, fx: S => { S.faits.naplouse = S.tour; } },
      { l: "Se placer sous le patriarche", eff: { faveur: 7, cohesion: 4 }, fx: S => { S.faits.naplouse = S.tour; } }],
  },
  anjou: {
    titre: "Le comte pèlerin", img: "couronne", statut: "avéré", codex: "anjou", quand: S => S.tour >= 5,
    texte: S => `Foulques, comte d'Anjou, est venu en pèlerin. Il a logé chez les frères, chevauché avec eux sur la route de Jaffa, et demande à être compté parmi leurs amis.`,
    choix: () => [
      { l: "Le recevoir comme associé", eff: { rel: { anjou: 22 }, renteOc: 3 }, d: "Rente annuelle d'Anjou" },
      { l: "Lui demander des hommes", eff: { ch: 3, se: 5, rel: { anjou: 8 } } },
      { l: "Garder ses distances avec les princes", eff: { cohesion: 6, faveur: 2 } }],
  },
  captif: {
    titre: "Le roi est pris", img: "couronne", statut: "avéré", codex: "captif", quand: S => S.tour >= 16 && S.prov.ale.r === "alep" && tient(S, "jer"),
    texte: S => `L'émir Balak a capturé Baudouin II près de l'Euphrate. Le royaume est sans roi, et la flotte d'Égypte le sait : une armée fatimide marche déjà sur Jaffa.`,
    choix: () => [
      { l: "Payer une part de la rançon", eff: { or: -40, rel: { jerusalem: 20 } }, fx: captif },
      { l: "Tenir le royaume en son nom", eff: { rel: { jerusalem: 9 }, route: 6, cohesion: -3 }, fx: captif },
      { l: "Ne servir que les pèlerins", eff: { rel: { jerusalem: -8 }, cohesion: 4, accuse: "abandon" }, fx: captif }],
  },
  libere: {
    titre: "Baudouin est libre", img: "couronne", statut: "avéré", codex: "captif", quand: S => S.tour >= 21 && S.flags.captif_jerusalem,
    texte: S => `Le roi est revenu contre une lourde rançon et des otages, dont sa plus jeune fille. Il se souvient de ceux qui ont tenu le royaume.`,
    choix: S => [{ l: "L'accueillir à Jérusalem", eff: { rel: { jerusalem: 5 } }, fx: S => { delete S.flags.captif_jerusalem; } }, { l: "Lui présenter la note", eff: { or: 30, rel: { jerusalem: -4 } }, fx: S => { delete S.flags.captif_jerusalem; } }],
  },
  tyr: {
    titre: "La flotte de Venise", img: "nef", statut: "avéré", codex: "tyr", quand: S => S.tour >= 20 && S.prov.tyr.r === "fatimides" && tient(S, "acr"),
    texte: S => `Le doge Domenico Michiel bloque Tyr avec sa flotte. Le régent assiège la ville par terre. C'est le meilleur port de la côte et il résiste aux Francs depuis vingt-cinq ans.\n\nOn demande à l'Ordre ce qu'il est prêt à donner.`,
    choix: S => [
      { l: "Envoyer la moitié de nos hommes", si: hommesOrient(S).ch >= 8, sinon: "Il faut 8 chevaliers", eff: { rel: { jerusalem: 10 } }, d: "Une maison à Tyr si la ville tombe", fx: S => siegeTyr(S, .9, true) },
      { l: "Prêter de l'or aux Vénitiens", eff: { or: -45, rel: { venise: 15 } }, fx: S => siegeTyr(S, .8, false) },
      { l: "Garder la route, rien d'autre", eff: { route: 4 }, fx: S => siegeTyr(S, .65, false) }],
  },
  champagne: {
    titre: "Un comte au réfectoire", img: "couronne", statut: "avéré", codex: "champagne", quand: S => S.tour >= 25 && S.prestige >= 6,
    texte: S => `Hugues de Champagne a tout quitté : son comté, sa femme, son rang. Il demande l'habit et se dit prêt à obéir à Hugues de Payns, qui fut son vassal.\n\nSon neveu Thibaut tient désormais la Champagne avec Blois.`,
    choix: () => [
      { l: "Un frère parmi les autres", eff: { prestige: 8, cohesion: 5, lien: { cha: 14, rem: 8 } }, d: "Il rejoint l'Ordre", fx: S => { comte(S); } },
      { l: "Lui confier la charge de sénéchal", eff: { prestige: 11, cohesion: -5, lien: { cha: 22, rem: 10, blo: 10 } }, d: "Il devient sénéchal", fx: S => { nommer(S, "senechal", comte(S).id); } },
      { l: "Refuser, il est encore marié", eff: { faveur: 4, rel: { champagne: -12 } }, fx: S => { unir(S); } }],
  },
  craon: {
    titre: "Un Angevin qui sait compter", img: "livre", statut: "débattu", codex: "offices", quand: S => S.tour >= 28,
    texte: S => `Robert de Craon, cadet d'une grande famille d'Anjou, a rompu ses fiançailles et pris la mer pour rejoindre l'Ordre. Il écrit, calcule, et parle aussi bien aux évêques qu'aux barons.`,
    choix: S => [
      { l: "Le garder en Orient", eff: { cohesion: 2 }, d: "Il rejoint l'Ordre", fx: S => { creerFrere(S, HISTORIQUES.craon, true); } },
      { l: "En faire notre voix en Occident", eff: { rel: { anjou: 6 } }, d: "Il devient précepteur de France", fx: S => { const f = creerFrere(S, HISTORIQUES.craon, true); f.lieu = "oc"; if (S.offices.precepteur) { const a = S.freres[S.offices.precepteur]; a.loy -= 4; } S.offices.precepteur = f.id; } }],
  },
  ambassade: {
    titre: "Une ambassade pour l'Occident", img: "nef", statut: "avéré", codex: "anjou", quand: S => S.tour >= 32 && saison(S) !== 3 && tient(S, "jer"),
    texte: S => `Le roi n'a que des filles. Il veut donner l'aînée, Mélisende, à Foulques d'Anjou. Il propose à ${M(S)} de porter la demande et d'en profiter pour lever des hommes et des dons.`,
    choix: S => [
      { l: S.lieu === "or" ? "Le Maître ira lui-même" : "Le Maître, déjà en Occident, s'en charge", eff: { rel: { jerusalem: 12, anjou: 10 }, prestige: 5 }, d: S.lieu === "or" ? "Il embarque cette saison" : "", fx: S => { if (S.lieu === "or") { S.lieu = "oc"; S.voyage = S.tour + 1; maitre(S).lieu = "oc"; } } },
      { l: "Envoyer le frère le plus éloquent", eff: { rel: { jerusalem: 6, anjou: 5 } }, d: "Il devient précepteur de France", si: !S.offices.precepteur, sinon: "Un précepteur est déjà en place", fx: S => { const f = vivants(S).filter(f => f.id !== S.maitre).sort((a, b) => val(b, "D") - val(a, "D"))[0]; if (f) { nommer(S, "precepteur", f.id); return `${f.nom} prend la mer.`; } } },
      { l: "Décliner", eff: { rel: { jerusalem: -10 }, cohesion: 3 } }],
  },
  concile: {
    titre: "Le concile", img: "livre", statut: "avéré", codex: "troyes", ctx: S => { const L = Object.keys(S.prov).filter(estOc).sort((a, b) => accueil(S, b).v - accueil(S, a).v); return { v: PROV[L[0]].ville }; },
    texte: (S, c) => `Archevêques, évêques et abbés sont réunis ${aVille(c.v)}. Bernard, abbé de Clairvaux, est au premier rang. ${repOccident(S)?.nom || M(S)} raconte la vie des frères : les prières, les gardes de nuit, les repas en silence.\n\nReste à écrire la Règle. Quel esprit lui donner ?`,
    choix: () => [
      { l: "La rigueur de Cîteaux", eff: { cohesion: 14, faveur: 9 }, d: "Recrues un peu moins nombreuses", fx: S => { S.flags.regleStricte = 1; obtenirPriv(S, "regle"); } },
      { l: "Une Règle pour la guerre", eff: { cohesion: 5, prestige: 4 }, d: "+10 % au combat", fx: S => { S.flags.regleGuerre = 1; obtenirPriv(S, "regle"); } },
      { l: "Ouvrir la porte aux confrères laïcs", eff: { faveur: 3 }, d: "Revenus d'Occident +12 %, cohésion fragile", fx: S => { S.flags.confreres = 1; S.cohesion -= 5; obtenirPriv(S, "regle"); } }],
  },
  eloge: {
    titre: "L'abbé prend la plume", img: "livre", statut: "avéré", codex: "eloge", quand: S => S.priv.regle && S.tour >= S.faits.regle + 5,
    texte: S => `Certains frères doutent : un moine peut-il tuer ? ${M(S)} a demandé trois fois à Bernard de Clairvaux d'écrire pour eux. L'abbé accepte enfin.`,
    choix: () => [
      { l: "Un éloge à lire dans toutes les cours", eff: { prestige: 9, faveur: 4 } },
      { l: "Une lettre pour les frères seulement", eff: { cohesion: 14, faveur: 2 } }],
  },
  zengi: {
    titre: "Un seul maître à Alep et Mossoul", img: "epees", statut: "avéré", codex: "zengi", quand: S => S.tour >= 37 && S.prov.ale.r === "alep" && S.prov.mos.r === "mossoul",
    texte: S => `Zengi, atabeg de Mossoul, est entré dans Alep sans combat. Pour la première fois, deux grandes cités musulmanes du nord obéissent au même homme. Il a la patience et l'argent qui manquaient à ses prédécesseurs.`,
    choix: () => [
      { l: "Aider Antioche et Édesse à se renforcer", eff: { or: -35, rel: { antioche: 12, edesse: 14 }, force: { antioche: 10, edesse: 12 } }, fx: zengi },
      { l: "Chercher l'entente avec Damas", eff: { rel: { damas: 25 }, faveur: -3 }, d: "Trêve de 3 ans avec Damas", fx: S => { S.rel.treve_damas = S.tour + 12; zengi(S); } },
      { l: "Attendre qu'il s'use contre les siens", eff: { cohesion: 2 }, fx: zengi }],
  },
  damas29: {
    titre: "Le roi veut Damas", img: "epees", statut: "avéré", codex: "damas29", quand: S => S.tour >= 42 && S.prov.dam.r === "damas" && tient(S, "gal") && !S.flags.captif_jerusalem,
    texte: S => `Baudouin II réunit toutes ses forces contre Damas, avec les chevaliers venus d'Occident. L'automne avance, les pluies menacent. ${M(S)} sait que les fourrageurs sont mal gardés.`,
    choix: S => [
      { l: "Suivre le roi avec l'ost", eff: { rel: { jerusalem: 14 } }, d: `Environ ${Math.round(100 * Math.min(.6, .06 + hommesOrient(S).ch / 260))} % de chances, pertes certaines`, fx: S => { const p = Math.min(.6, .06 + hommesOrient(S).ch / 260), h = prelever(S, .5), ok = rnd(S) < p, t = ok ? .12 : .22; for (const i in h.de) { const m = S.prov[i].maison; m.ch += Math.round(h.de[i][0] * (1 - t)); m.se += Math.round(h.de[i][1] * (1 - t)); } if (ok) { changerMain(S, "dam", "jerusalem"); appliquer(S, { prestige: 22 }); noter(S, "Damas est prise par le roi et le Temple.", "bon"); return "Contre toute attente, un quartier ouvre ses portes. Damas est franque. L'histoire vient de changer de cours."; } appliquer(S, { prestige: -2 }); return "Les fourrageurs sont massacrés, puis l'orage noie le camp. L'armée se retire, comme dans l'histoire."; } },
      { l: "Envoyer un détachement", eff: { rel: { jerusalem: 4 }, ch: -2, se: -4 } },
      { l: "Déconseiller la campagne", eff: { rel: { jerusalem: -8 }, cohesion: 4 } }],
  },
  barcelone: {
    titre: "Le comte de Barcelone", img: "couronne", statut: "avéré", codex: "batailleur", quand: S => S.tour >= 45 && S.priv.regle,
    texte: S => `Raimond-Bérenger III, comte de Barcelone et de Provence, se sait mourant. Il veut finir ses jours sous l'habit du Temple et offre le château de Grañena, sur la frontière musulmane d'Espagne.`,
    choix: () => [
      { l: "Accepter le château et ses devoirs", eff: { rel: { barcelone: 18 }, renteOc: 6, prestige: 4, rch: -2 } },
      { l: "Préférer des terres en Provence", eff: { rel: { barcelone: 12 }, lien: { pro: 18, rou: 14 }, oc: 30 } }],
  },
  foulques: {
    titre: "Foulques, roi de Jérusalem", img: "couronne", statut: "avéré", codex: "anjou", quand: S => S.tour >= 50 && tient(S, "jer"),
    texte: S => `Baudouin II est mort à la fin de l'été. Foulques d'Anjou et Mélisende sont couronnés au Saint-Sépulcre. Le nouveau roi ${S.rel.anjou > 20 ? "n'a pas oublié les frères qui l'ont logé en 1120" : "connaît peu l'Ordre et s'en méfie"}.`,
    choix: S => [
      { l: "Chevaucher à ses côtés", eff: { rel: { jerusalem: S.rel.anjou > 20 ? 18 : 6 } } },
      { l: "Rappeler que l'Ordre ne sert que Dieu", eff: { prestige: 4, faveur: 5, rel: { jerusalem: -6 } } }],
  },
  batailleur: {
    titre: "Un royaume en héritage", img: "couronne", statut: "avéré", codex: "batailleur", quand: S => S.tour >= 62 && S.priv.regle,
    texte: S => `Alphonse le Batailleur est mort sans enfant. Son testament lègue l'Aragon et la Navarre au Temple, à l'Hôpital et au Saint-Sépulcre. Les barons sont furieux et tirent de son couvent un frère du roi, Ramire le Moine.\n\nUn tiers de royaume est à vous, sur le parchemin.`,
    choix: S => [
      { l: "Réclamer l'Aragon par les armes et le droit", eff: { oc: -60, faveur: -8, accuse: "orgueil" }, d: `Environ ${Math.round(100 * Math.min(.55, S.prestige / 170))} % de chances`, fx: S => { if (rnd(S) < Math.min(.55, S.prestige / 170)) { S.prov.ara.r = S.prov.sar2.r = "temple"; appliquer(S, { prestige: 15, renteOc: 16, rel: { barcelone: -20 } }); S.faits.aragon = S.tour; noter(S, "L'Ordre règne sur l'Aragon.", "bon"); return "Les villes de l'Èbre, lasses des querelles, ouvrent leurs portes aux frères. Le Temple possède un royaume. Dans l'histoire, il y renonça."; } appliquer(S, { prestige: -5, rel: { barcelone: -10 } }); return "Les barons font bloc derrière Ramire. Les envoyés de l'Ordre rentrent humiliés."; } },
      { l: "Négocier, sans hâte", eff: { rel: { barcelone: 6 } }, d: "Un accord viendra plus tard", fx: S => { S.flags.aragon = S.tour; } },
      { l: "Renoncer avec éclat", eff: { prestige: 6, faveur: 8, cohesion: 3 } }],
  },
  monzon: {
    titre: "L'accord de Gérone", img: "tour", statut: "avéré", codex: "batailleur", quand: S => S.flags.aragon && S.tour >= S.flags.aragon + 16,
    texte: S => `Raimond-Bérenger IV, qui gouverne Barcelone et l'Aragon, propose de solder l'affaire du testament : des châteaux, dont Monzón, un dixième des revenus royaux et une part des conquêtes.`,
    choix: () => [
      { l: "Signer", eff: { renteOc: 12, rel: { barcelone: 15 }, prestige: 5 }, fx: S => { S.faits.monzon = S.tour; } },
      { l: "Demander de l'or comptant", eff: { oc: 160, rel: { barcelone: -5 } } }],
  },
  bagras: {
    titre: "Les portes de l'Amanus", img: "tour", statut: "débattu", codex: "bagras", quand: S => S.tour >= 69 && S.prov.ama.r === "antioche" && hommesOrient(S).ch >= 12,
    texte: S => `Le nouveau prince d'Antioche, Raymond de Poitiers, ne peut pas garder seul les cols qui mènent en Cilicie. Il offre à l'Ordre le château de Bagras.`,
    choix: S => [
      { l: "Tenir Bagras pour le prince", eff: { rel: { antioche: 14 } }, d: "Une tour dans la marche de l'Amanus", fx: S => maisonOffre(S, "ama", 2, 6, 12) },
      { l: "Exiger la marche en toute propriété", si: S.prestige >= 40, sinon: "Il faut 40 de prestige", eff: { rel: { antioche: -8 } }, d: "La province passe sous la bannière du Temple", fx: S => { S.prov.ama.r = "temple"; maisonOffre(S, "ama", 2, 6, 12); noter(S, "La marche de l'Amanus est terre du Temple.", "bon"); } },
      { l: "Refuser, c'est trop loin", eff: { rel: { antioche: -6 }, cohesion: 3 } }],
  },
  hopital: {
    titre: "Les frères de l'Hôpital", img: "sceau", statut: "avéré", codex: "hopital", quand: S => S.tour >= 72 && tient(S, "jer"),
    texte: S => `L'Hôpital de Saint-Jean, qui soignait les pèlerins, reçoit à son tour des châteaux. Les deux ordres se croisent aux mêmes portes, devant les mêmes donateurs.`,
    choix: () => [
      { l: "Se partager les routes", eff: { route: 8, faveur: 3 } },
      { l: "Montrer qui est le premier", eff: { prestige: 6, faveur: -4, cohesion: 3 } },
      { l: "Proposer des chapitres communs", eff: { faveur: 6, cohesion: -3 } }],
  },
  seisme: {
    titre: "La terre tremble", img: "flamme", statut: "avéré", codex: "seisme", quand: S => S.tour >= 78,
    texte: S => `Octobre 1138. Un séisme a jeté bas les murs d'Alep et de Harim. On parle de villages entiers disparus.`,
    choix: S => [
      { l: "Secourir les survivants, quels qu'ils soient", eff: { or: -25, prestige: 6, rel: { antioche: 8, alep: 10 } }, fx: seisme },
      { l: "Réparer nos propres murs", eff: { or: -10, cohesion: 4 }, fx: seisme },
      { l: "Pousser les princes à attaquer", eff: { rel: { antioche: 5 }, faveur: -2 }, d: "Alep affaiblie davantage", fx: S => { seisme(S); S.force[S.prov.ale.r] -= 8; } }],
  },
  barres: {
    titre: "Un jeune frère d'Île-de-France", img: "sceau", statut: "avéré", codex: "barres", quand: S => S.tour >= 95,
    texte: S => `Évrard des Barres a l'oreille du jeune roi Louis VII. Il est pieux, tenace, et sait organiser une colonne en marche.`,
    choix: () => [
      { l: "Lui confier la France", eff: { rel: { roi: 12 } }, d: "Il devient précepteur de France", fx: S => { const f = creerFrere(S, HISTORIQUES.barres, true); f.lieu = "oc"; S.offices.precepteur = f.id; } },
      { l: "L'appeler en Orient", eff: { cohesion: 4 }, d: "Il rejoint l'Ordre", fx: S => { creerFrere(S, HISTORIQUES.barres, true); } }],
  },
  edesse: {
    titre: "Zengi marche sur Édesse", img: "epees", statut: "avéré", codex: "edesse", quand: S => S.tour >= 102 && S.flags.zengi && !S.flags.nur && S.prov.ale.r === "alep" && tient(S, "ede"),
    texte: S => `Le comte Josselin est loin de sa capitale avec ses meilleures troupes. Zengi le sait. Ses sapeurs creusent déjà sous les murs d'Édesse, et la ville n'a pour défenseurs que son archevêque et ses marchands.\n\nDans l'histoire, elle tombe la veille de Noël 1144. Il vous reste une saison.`,
    choix: () => [
      { l: "Nous irons, coûte que coûte", eff: { cohesion: 5, rel: { edesse: 15 } }, d: "Envoyez un secours depuis la carte", fx: S => { siegeEdesse(S, 1); } },
      { l: "Payer des mercenaires arméniens", eff: { or: -70, rel: { armenie: 10, edesse: 10 }, force: { edesse: 26 } }, fx: S => { siegeEdesse(S, 1); } },
      { l: "Édesse est trop loin", eff: { rel: { edesse: -20, antioche: -5 } }, fx: S => { siegeEdesse(S, 1); } }],
  },
  edessetient: {
    titre: "Édesse a tenu", img: "tour", statut: "fiction", codex: "edesse", quand: S => S.vus.edesse > 1 && S.tour >= S.vus.edesse + 1 && S.tour < 110 && tient(S, "ede"),
    texte: S => `Zengi a levé le siège. Dans l'histoire, la chute d'Édesse provoqua la deuxième croisade. Ici, aucun roi ne prendra la route de l'Orient. Vous êtes seul maître de la suite.`,
    choix: () => [{ l: "Rendre grâce", eff: { prestige: 14, cohesion: 8, faveur: 6 } }],
  },
  vezelay: {
    titre: "Bernard prêche à Vézelay", img: "clefs", statut: "avéré", codex: "croisade", quand: S => S.tour >= 108 && (S.faits.perte_edesse || S.faits.perte_jerusalem),
    texte: S => `${S.faits.perte_jerusalem ? "Jérusalem" : "Édesse"} est tombée et l'Occident s'émeut. Le roi Louis VII a pris la croix devant une foule immense. Conrad III d'Allemagne suivra. On demande au Temple des guides, des navires et de l'or.`,
    choix: S => [
      { l: "Ouvrir nos maisons et nos coffres", eff: { oc: -70, rel: { roi: 22 }, faveur: 10, prestige: 5 }, fx: S => { S.flags.croisade = S.tour; } },
      { l: "Demander la croix rouge en échange", si: S.priv.croix || S.faveur >= 45, sinon: "Il faut 45 de faveur", eff: { rel: { roi: 8 } }, d: S.priv.croix ? "" : "Le pape accorde la croix sur le manteau", fx: S => { S.flags.croisade = S.tour; if (!S.priv.croix) obtenirPriv(S, "croix"); } },
      { l: "Promettre des guides, rien de plus", eff: { rel: { roi: -8 }, cohesion: 4, faveur: -5 }, fx: S => { S.flags.croisade = S.tour; } }],
  },
  verfeil: {
    titre: "On claque des portes au nez de Bernard", img: "clefs", statut: "avéré", codex: "verfeil", quand: S => S.tour >= T(1145, 1) && S.tour <= T(1147, 3),
    texte: S => `Bernard de Clairvaux, qui a écrit l'éloge du Temple, est descendu à Toulouse. Là-bas, dit-il, les églises sont sans fidèles et les fidèles sans prêtres. On lui a parlé de tisserands qui prêchent en langue d'oc et refusent le serment.\n\nÀ Verfeil, les chevaliers ont frappé sur leurs portes pour couvrir sa voix. Il a secoué la poussière de ses souliers et maudit le bourg. ${S.prov.toul?.maison ? "Nos frères de Toulouse demandent" : "Nos quêteurs du Midi demandent"} ce qu'ils doivent répondre à leurs voisins.`,
    choix: () => [
      { l: "Accompagner l'abbé et prêcher avec lui", eff: { faveur: 7, lien: { toul: -9, car: -7 } } },
      { l: "Le Temple garde les routes, pas les consciences", eff: { lien: { toul: 9, car: 7 }, faveur: -3 }, d: "C'est, en gros, ce que l'Ordre fera toujours" },
      { l: "Écouter ces tisserands avant de répondre", eff: { cohesion: 2, faveur: -2 }, fx: S => { S.faits.tisserands = S.tour; return "Ils vont par deux, ne mangent pas de viande, ne mentent pas, ne jurent pas. Votre frère quêteur est revenu perplexe : « Ils vivent mieux la Règle que nous. »"; } }],
  },
  nur: {
    titre: "Zengi assassiné", img: "epees", statut: "avéré", codex: "zengi", quand: S => S.tour >= 110 && S.flags.zengi && !S.flags.nur,
    texte: S => `Un serviteur ivre a poignardé Zengi dans sa tente. Ses fils se partagent ses terres. À Alep, le cadet, Nur ad-Din, prie beaucoup et parle peu. Ceux qui l'ont vu le disent plus dangereux que son père.`,
    choix: () => [
      { l: "Frapper pendant la succession", eff: { or: -20, force: { alep: -14 }, prestige: 3 }, fx: nur },
      { l: "Lui envoyer des présents", eff: { or: -20, rel: { alep: 25 }, faveur: -3 }, d: "Trêve de 2 ans", fx: S => { S.rel.treve_alep = S.tour + 8; nur(S); } },
      { l: "Fortifier et attendre", eff: { cohesion: 3, force: { antioche: 6 } }, fx: nur }],
  },
  cadmos: {
    titre: "Le mont Cadmos", img: "epees", statut: "avéré", codex: "cadmos", quand: S => S.flags.croisade && S.tour >= 115,
    texte: S => `Janvier 1148. Dans les défilés d'Asie Mineure, l'avant-garde française a trop avancé et les Turcs ont massacré la colonne. Louis VII a passé la nuit adossé à un rocher. Au matin, il confie la marche aux Templiers.`,
    choix: () => [
      { l: "Répartir les frères dans chaque escouade", eff: { prestige: 11, rel: { roi: 18 }, rch: -3 } },
      { l: "Protéger d'abord le roi et sa bannière", eff: { rel: { roi: 24 }, prestige: 4 } }],
  },
  pretroi: {
    titre: "Le roi de France emprunte", img: "coffre", statut: "avéré", codex: "cadmos", quand: S => S.vus.cadmos && S.tour > S.vus.cadmos,
    texte: S => `Louis VII n'a plus de quoi nourrir ses chevaliers. Sans le Temple, dit-il, il ne pourrait rester un jour de plus en Orient. Il demande 120 besants.`,
    choix: () => [
      { l: "Prêter sur sa parole", eff: { or: -120, rel: { roi: 22 } }, d: "160 besants à rendre dans 2 ans", fx: S => { devoir(S, "roi", 160); } },
      { l: "Prêter la moitié", eff: { or: -60, rel: { roi: 8 } }, d: "80 besants à rendre dans 2 ans", fx: S => { devoir(S, "roi", 80); } },
      { l: "Refuser", eff: { rel: { roi: -20 }, cohesion: 2 } }],
  },
  siege48: {
    titre: "Le conseil d'Acre", img: "couronne", statut: "avéré", codex: "croisade", quand: S => S.flags.croisade && S.tour >= 117 && tient(S, "acr"),
    texte: S => `Trois rois, des évêques et les Maîtres des ordres tiennent conseil à Acre. Toute la croisade attend un nom de ville. Dans l'histoire, ils choisissent Damas et se retirent après quatre jours. Ici, votre voix pèse.`,
    choix: S => [["dam", "Damas, comme le veulent les rois"], ["ale", "Alep, le cœur du danger"], ["asc", "Ascalon, la porte de l'Égypte"]].map(([i, l]) => ({ l, si: !ami(S.prov[i].r), sinon: "Déjà entre nos mains", d: "Un tiers de nos hommes, siège résolu en fin de saison", fx: S => { const h = prelever(S, .33), uni = rnd(S) < (i === "dam" ? .35 : i === "ale" ? .45 : .7); S.sieges.push({ cible: i, ...h, roi: i === "ale" && tient(S, "ant") ? "antioche" : "jerusalem", aide: uni ? 85 : 32 }); return uni ? `Les princes tombent d'accord. L'armée marche sur ${laVille(PROV[i].ville)}.` : `L'armée marche sur ${laVille(PROV[i].ville)}, mais chacun veut déjà la ville pour soi. Les contingents avancent séparés.`; } })).filter(c => c.si).concat([{ l: "Garder l'armée en réserve", eff: { cohesion: 4, rel: { roi: -10, jerusalem: 4 }, route: 8 } }]),
  },
  inab: {
    titre: "Le prince d'Antioche est mort", img: "epees", statut: "avéré", codex: "zengi", quand: S => S.tour >= 121 && S.flags.nur && S.prov.ant.r === "antioche" && S.prov.ale.r === "alep",
    texte: S => `Raymond de Poitiers s'est laissé encercler près d'Inab. Nur ad-Din a envoyé sa tête au calife. Antioche n'a plus de chef et l'armée d'Alep approche.`,
    choix: () => [
      { l: "Courir au secours d'Antioche", eff: { rel: { antioche: 18 } }, d: "Envoyez un secours depuis la carte", fx: inab },
      { l: "Avancer l'or de la défense", eff: { or: -60, rel: { antioche: 14 }, force: { antioche: 22 } }, fx: inab },
      { l: "Protéger d'abord Jérusalem", eff: { rel: { antioche: -15, jerusalem: 8 } }, fx: inab }],
  },
  gaza: {
    titre: "Les ruines de Gaza", img: "tour", statut: "avéré", codex: "gaza", quand: S => S.tour >= 123 && S.prov.gaz.r === "fatimides" && S.prov.asc.r === "fatimides" && tient(S, "heb") && hommesOrient(S).ch >= 15,
    texte: S => `Le jeune roi Baudouin III relève les murs de Gaza, au sud d'Ascalon, pour couper la ville de l'Égypte. Il cherche qui osera y tenir garnison.`,
    choix: () => [
      { l: "Le Temple tiendra Gaza", eff: { rel: { jerusalem: 14 }, prestige: 7 }, d: "Une tour à Gaza", fx: S => { S.prov.gaz.r = "jerusalem"; maisonOffre(S, "gaz", 2, 9, 18); S.force.fatimides -= 6; } },
      { l: "Décliner", eff: { rel: { jerusalem: -6 } } }],
  },
  adieu: {
    titre: "Le Maître veut partir", img: "sceau", statut: "avéré", codex: "barres", quand: S => S.tour >= 128 && maitre(S).nom === "Évrard des Barres",
    texte: S => `Évrard des Barres a demandé à parler au chapitre. Il est las de compter les morts et les emprunts. Il veut finir ses jours à Clairvaux, en simple moine.`,
    choix: () => [
      { l: "Le laisser aller en paix", eff: { cohesion: 3 }, d: "Une élection suivra", fx: S => { abdiquer(S, maitre(S)); } },
      { l: "Le retenir au nom de son serment", eff: { cohesion: -8 } }],
  },

  // ---------- événements libres ----------
  echeance: {
    titre: "Une dette arrive à terme", img: "coffre", statut: "fiction", codex: "banque",
    texte: (S, c) => `${souverain(S, c.r) || ROYAUMES[c.r].nom} doit ${c.n} besants à l'Ordre. Ses envoyés ont les mains vides et beaucoup de belles paroles.${c.gage === "chateau" ? "\n\nVous tenez en gage un château de son domaine." : c.gage === "joyaux" ? "\n\nSes joyaux dorment dans votre coffre." : ""}`,
    choix: (S, c) => { const p = 1 - risque(S, c.r, c.gage || "parole"), or = estRoyOc(c.r) ? "oc" : "or"; return [
      { l: "Exiger le paiement", eff: { rel: { [c.r]: -6 } }, d: `Environ ${Math.round(100 * p)} % de chances de tout toucher`, fx: S => { if (rnd(S) < p) { S.or[or] += c.n; return `Le coffre arrive, compté et scellé : ${c.n} besants.`; } appliquer(S, { rel: { [c.r]: -12 }, envie: { [c.r]: 14 } }); return "Rien ne vient. Un débiteur puissant devient vite un ennemi."; } },
      ...(c.gage === "chateau" ? [{ l: "Prendre le château", eff: { rel: { [c.r]: -14 }, envie: { [c.r]: 12 } }, d: "Une maison chez lui, déjà bâtie", fx: S => { const L = Object.keys(S.prov).filter(i => S.prov[i].r === c.r && (estOc(i) || estOr(i))), l = L.filter(i => !S.prov[i].maison); if (l.length) { const i = tire(S, l); S.prov[i].maison = { niv: 2, ch: 0, se: 0, cmd: null }; noter(S, `Un château gagé devient maison du Temple ${enProv(PROV[i])}.`, "bon"); return `Le gage change de mains ${enProv(PROV[i])}.`; } S.or[or] += Math.round(c.n * .7); return `Faute de place à prendre, il rachète son château ${Math.round(c.n * .7)} besants.`; } }] : []),
      ...(c.gage === "joyaux" ? [{ l: "Garder les joyaux", eff: { [or]: Math.round(c.n * .66), rel: { [c.r]: -12 }, envie: { [c.r]: 10 } }, d: "Vendus à un orfèvre de Montpellier" }] : []),
      { l: "Accorder un délai", eff: { rel: { [c.r]: 6 }, envie: { [c.r]: -4 } }, d: `${Math.round(c.n * 1.15)} besants dans un an et demi`, fx: S => { devoir(S, c.r, c.n * 1.15, c.gage || "parole", 6); } },
      { l: "Remettre la dette", eff: { rel: { [c.r]: 26 }, prestige: 4, envie: { [c.r]: -20 } } }]; },
  },
  pret: {
    titre: "Un prince a besoin d'or", img: "coffre", statut: "fiction", codex: "banque", poids: 9, pause: 14, quand: S => S.or.oc > 90 && S.priv.regle, ctx: S => ({ r: tire(S, ["roi", "champagne", "flandre", "anjou", "aquitaine", "bourgogne", "toulouse", "barcelone"]), n: Math.round(Math.min(S.or.oc * .55, 150) / 10) * 10 }),
    texte: (S, c) => `${souverain(S, c.r)} prépare une campagne et manque d'argent. Il propose des terres en gage et demande ${c.n} besants à votre trésor d'Occident.`,
    choix: (S, c) => [
      { l: "Prêter la somme", eff: { oc: -c.n, rel: { [c.r]: 14 } }, d: `${Math.round(c.n * 1.35)} besants à rendre dans 2 ans`, fx: S => { devoir(S, c.r, c.n * 1.35); } },
      { l: "Lui offrir un tiers, sans retour", eff: { oc: -Math.round(c.n / 3), rel: { [c.r]: 10 } } },
      { l: "Refuser", eff: { rel: { [c.r]: -9 } } }],
  },
  depot: {
    titre: "La bourse d'un pèlerin", img: "coffre", statut: "fiction", codex: "banque", poids: 8, pause: 30,
    texte: S => `Un marchand de Lucques part pour le Jourdain. Il confie ses économies à la maison de Jérusalem : cinquante besants, un acte, deux témoins.`,
    choix: () => [
      { l: "Garder la somme au coffre", eff: { prestige: 3, or: 5 } },
      { l: "La faire travailler en attendant", eff: { or: 22 }, d: "S'il revient trop tôt, l'Ordre perdra la face", fx: S => { if (rnd(S) < .35) { appliquer(S, { or: -20, prestige: -4, accuse: "avarice" }); return "Le marchand revient plus tôt que prévu. Il faut emprunter pour le rembourser et l'affaire s'ébruite."; } return "Le marchand revient à la Saint-Jean, compte ses pièces et ne pose aucune question."; } }],
  },
  excommunie: {
    titre: "Le chevalier excommunié", img: "sceau", statut: "débattu", codex: "troyes", poids: 7, pause: 30, quand: S => S.tour > 10,
    texte: S => `Un seigneur chassé de l'Église pour avoir brûlé une abbaye demande l'habit, avec deux de ses hommes. Ce sont de fameux combattants.`,
    choix: () => [
      { l: "Les prendre tels qu'ils sont", eff: { ch: 3, faveur: -5, cohesion: -3 } },
      { l: "Les envoyer d'abord à l'évêque", eff: { ch: 1, faveur: 2 } },
      { l: "Fermer la porte", eff: { cohesion: 3, faveur: 2 } }],
  },
  querelle: {
    titre: "Querelle au chapitre", img: "sceau", statut: "fiction", poids: 10, pause: 12, quand: S => !!paire(S), ctx: paire,
    texte: (S, c) => `${S.freres[c.a].nom} et ${S.freres[c.b].nom} ne se parlent plus que pour s'insulter. Hier, on a tiré les couteaux au réfectoire. Le chapitre attend votre jugement.`,
    choix: (S, c) => [
      { l: `Donner raison à ${S.freres[c.a].nom}`, d: "L'autre s'en souviendra", fx: S => { S.freres[c.a].loy += 10; S.freres[c.b].loy -= 14; lier(S, c.a, c.b, -10); } },
      { l: `Donner raison à ${S.freres[c.b].nom}`, d: "L'autre s'en souviendra", fx: S => { S.freres[c.b].loy += 10; S.freres[c.a].loy -= 14; lier(S, c.a, c.b, -10); } },
      { l: "Pénitence pour les deux, à la même écuelle", eff: { cohesion: 3 }, d: "Ils finiront peut-être par s'entendre", fx: S => { S.freres[c.a].loy -= 4; S.freres[c.b].loy -= 4; lier(S, c.a, c.b, rnd(S) < .55 ? 24 : -6); } }],
  },
  detournement: {
    titre: "Il manque des besants", img: "coffre", statut: "fiction", poids: 12, pause: 14, quand: S => { const f = tiede(S, 45); return f && !!posteDe(S, f.id); }, ctx: S => ({ f: tiede(S, 45).id }),
    texte: (S, c) => `Les comptes ne tombent pas juste. ${S.freres[c.f].nom}, ${posteDe(S, c.f)?.n.replace(/^./, x => x.toLowerCase()) || "frère du couvent"}, vivait un peu trop bien pour un homme qui a fait vœu de pauvreté.`,
    choix: (S, c) => [
      { l: "Le juger devant tous", eff: { cohesion: 5 }, d: "Il perd l'habit", fx: S => { const f = S.freres[c.f]; libererPoste(S, f.id); f.vif = false; f.mort = S.tour; f.cause = "a perdu l'habit"; noter(S, `${f.nom} perd l'habit.`, "mauvais"); } },
      { l: "Le reprendre en privé", eff: { or: -10 }, d: "Il vous doit son honneur", fx: S => { S.freres[c.f].loy += 25; S.cohesion -= 2; } },
      { l: "Lui retirer sa charge", eff: { cohesion: 1 }, fx: S => { libererPoste(S, c.f); S.freres[c.f].loy -= 10; } }],
  },
  depart: {
    titre: "Un frère veut partir", img: "sceau", statut: "fiction", poids: 12, pause: 10, quand: S => !!tiede(S, 24), ctx: S => ({ f: tiede(S, 24).id }),
    texte: (S, c) => `${S.freres[c.f].nom} ne croit plus en votre conduite. Il parle de passer à l'Hôpital, et trois chevaliers sont prêts à le suivre.`,
    choix: (S, c) => [
      { l: "Lui offrir une charge digne de lui", d: "Il oublie un temps ses griefs", eff: { cohesion: -3 }, fx: S => { S.freres[c.f].loy += 30; } },
      { l: "Le laisser partir", eff: { ch: -3, cohesion: 2 }, fx: S => { const f = S.freres[c.f]; libererPoste(S, f.id); f.vif = false; f.mort = S.tour; f.cause = "est passé à l'Hôpital"; noter(S, `${f.nom} passe à l'Hôpital.`, "mauvais"); } }],
  },
  relique: {
    titre: "Le marchand de reliques", img: "clefs", statut: "fiction", poids: 6, pause: 40,
    texte: S => `Un marchand grec déballe une écharde noire dans un étui d'argent. Un morceau de la Vraie Croix, jure-t-il, sauvé d'un monastère en flammes. Vingt-cinq besants.`,
    choix: () => [
      { l: "L'acheter et l'exposer", eff: { or: -25, prestige: 6 }, d: "Le patriarche pourrait s'en mêler", fx: S => { if (rnd(S) < .3) { appliquer(S, { prestige: -7, faveur: -3, accuse: "reliques" }); return "Le patriarche fait examiner l'écharde : du bois de caisse. On rit de l'Ordre jusqu'à Antioche."; } return "Les pèlerins font la queue pour s'agenouiller. Personne ne pose de question."; } },
      { l: "Le chasser", eff: { faveur: 2 } }],
  },
  famine: {
    titre: "Mauvaise récolte", img: "flamme", statut: "fiction", poids: 7, pause: 26, quand: S => S.or.or > 35,
    texte: S => `Les sauterelles ont mangé l'orge. À Jérusalem, le prix du pain a triplé et vos greniers sont encore à moitié pleins.`,
    choix: () => [
      { l: "Ouvrir les greniers aux pauvres", eff: { or: -25, prestige: 7, cohesion: 3 } },
      { l: "Vendre au prix du marché", eff: { or: 32, prestige: -6 } },
      { l: "Garder le grain pour les frères", eff: { cohesion: 2, prestige: -2 } }],
  },
  usama: {
    titre: "Un émir en prière", img: "desert", statut: "avéré", codex: "usama", poids: 7, unique: true, quand: S => S.tour > 70 && tient(S, "jer"),
    texte: S => `Usama ibn Munqidh, émir et lettré, est l'hôte des frères. Ils lui laissent un petit oratoire pour prier. Un Franc fraîchement débarqué le saisit et le tourne de force vers l'Orient.`,
    choix: () => [
      { l: "Écarter le nouveau venu et présenter des excuses", eff: { rel: { damas: 16 }, faveur: -2 } },
      { l: "Interdire la prière dans nos murs", eff: { rel: { damas: -14 }, faveur: 3 } }],
  },
  heritier: {
    titre: "Un héritier conteste", img: "livre", statut: "fiction", poids: 9, pause: 16, quand: S => maisons(S, estOc).length > 1, ctx: S => ({ p: tire(S, maisons(S, estOc)) }),
    texte: (S, c) => `Le fils d'un donateur affirme ${enProv(PROV[c.p])} que son père était mourant et ne savait plus ce qu'il signait. Il réclame les terres de la commanderie.`,
    choix: (S, c) => [
      { l: "Plaider, charte en main", eff: { oc: -15, lien: { [c.p]: -4 } } },
      { l: "Transiger et prier pour son père", eff: { oc: -8, lien: { [c.p]: 8 } } },
      { l: "Rendre la moitié des terres", eff: { oc: -30, prestige: 4, lien: { [c.p]: 14 } } }],
  },
  mourant: {
    titre: "L'habit du dernier jour", img: "sceau", statut: "avéré", codex: "responsions", poids: 9, pause: 18, quand: S => maisons(S, estOc).length > 0, ctx: S => ({ p: tire(S, maisons(S, estOc)) }),
    texte: (S, c) => `${enProv(PROV[c.p]).replace(/^./, x => x.toUpperCase())}, un vieux seigneur veut mourir sous l'habit et reposer dans votre chapelle. Il lègue ses moulins. Sa famille l'apprendra bien assez tôt.`,
    choix: (S, c) => [
      { l: "Le recevoir sans prévenir personne", eff: { oc: 35, renteOc: 1, lien: { [c.p]: -6 }, accuse: "mourants" } },
      { l: "Le recevoir, avec l'accord des siens", eff: { oc: 18, lien: { [c.p]: 10 } } }],
  },
  lepre: {
    titre: "La marque de la lèpre", img: "flamme", statut: "débattu", poids: 5, pause: 40, quand: S => vivants(S).length > 6, ctx: S => ({ f: tire(S, vivants(S).filter(f => f.id !== S.maitre)).id }),
    texte: (S, c) => `${S.freres[c.f].nom} a caché ses mains tant qu'il a pu. Le médecin syrien ne laisse aucun doute. L'usage veut qu'un frère lépreux rejoigne la maison de Saint-Lazare.`,
    choix: (S, c) => [
      { l: "L'accompagner jusqu'à Saint-Lazare", eff: { cohesion: 6, prestige: 2 }, fx: S => { const f = S.freres[c.f]; libererPoste(S, f.id); f.vif = false; f.mort = S.tour; f.cause = "a rejoint Saint-Lazare"; noter(S, `${f.nom} rejoint les frères de Saint-Lazare.`, "mauvais"); } },
      { l: "Le garder, à l'écart", eff: { cohesion: -5 }, d: "Il garde sa place", fx: S => { S.freres[c.f].loy += 20; } }],
  },
  escorte: {
    titre: "Une caravane pour Jéricho", img: "desert", statut: "fiction", poids: 10, pause: 12, quand: S => securite(S) < 62 && hommesOrient(S).ch >= 6,
    texte: S => `Deux cents pèlerins de Frise attendent aux portes. On signale des cavaliers dans les ravins. Votre maréchal peut lever l'escorte ordinaire, ou frapper le premier.`,
    choix: S => [
      { l: "Escorte serrée, au pas", eff: { prestige: 2 }, fx: S => { S.prov.jeri.inf -= 6; } },
      { l: "Surprendre les pillards à l'aube", d: `Environ ${Math.round(100 * Math.min(.85, .45 + hommesOrient(S).ch / 90))} % de chances`, fx: S => { if (rnd(S) < Math.min(.85, .45 + hommesOrient(S).ch / 90)) { appliquer(S, { prestige: 5, or: 14, route: 5 }); return "Le camp est pris avant la prière du matin. On retrouve les bijoux de trois caravanes."; } appliquer(S, { ch: -2, se: -4, prestige: -2 }); return "Les pillards attendaient. Il faut abandonner les chevaux blessés et deux frères."; } },
      { l: "Refuser de partir", eff: { prestige: -3, cohesion: 1 } }],
  },
  fouilles: {
    titre: "Que cherchent-ils sous le Temple ?", img: "flamme", statut: "légende", codex: "fouilles", poids: 8, unique: true, quand: S => S.faits.naplouse && S.tour > 12,
    texte: S => `Des frères ont dégagé les vieilles écuries sous l'esplanade pour y loger les chevaux. En ville, on jure qu'ils creusent la nuit et qu'ils ont trouvé quelque chose.`,
    choix: () => [
      { l: "Laisser dire, le mystère attire", eff: { prestige: 4, faveur: -3 } },
      { l: "Ouvrir les écuries à qui veut voir", eff: { faveur: 4 } }],
  },
  rumeurs: {
    titre: "Des réceptions à huis clos", img: "flamme", statut: "légende", codex: "baphomet", poids: 6, unique: true, quand: S => S.priv.regle && S.tour > 50,
    texte: S => `Vos chapitres se tiennent portes fermées. Un clerc jaloux insinue qu'on n'y dit pas que des prières. Personne ne l'écoute encore. Deux siècles plus tard, un roi l'aurait écouté.`,
    choix: () => [
      { l: "Garder nos secrets", eff: { cohesion: 6, faveur: -4, accuse: "secret" } },
      { l: "Inviter l'évêque à y assister", eff: { faveur: 5, cohesion: -4 } }],
  },
  assassins: {
    titre: "Les hommes de la montagne", img: "tour", statut: "avéré", codex: "assassins", poids: 8, unique: true, quand: S => S.tour > 30 && tient(S, "tri"),
    texte: S => `Des ismaéliens nizârites achètent un à un des châteaux dans la montagne, entre Tripoli et Hama. Leurs ennemis meurent poignardés en pleine mosquée. Leur envoyé propose un tribut contre la paix.`,
    choix: () => [
      { l: "Accepter le tribut", eff: { renteOr: 3, faveur: -5, accuse: "infideles" } },
      { l: "Garder les cols fermés", eff: { rel: { tripoli: 8 }, prestige: 3, se: -3 } }],
  },
  novices: {
    titre: "Trop de cadets", img: "sceau", statut: "fiction", poids: 9, pause: 22, quand: S => S.priv.regle && maisons(S, estOc).length > 2,
    texte: S => `Depuis le concile, chaque famille veut placer un fils au Temple. Certains brûlent de servir. D'autres fuient une dette, un mariage ou un procès.`,
    choix: () => [
      { l: "Prendre tout le monde", eff: { rch: 6, rse: 10, cohesion: -7 } },
      { l: "Un an d'épreuve pour chacun", eff: { rch: 3, rse: 4, cohesion: 4 } },
      { l: "Demander une dot à l'entrée", eff: { oc: 45, rch: 2, faveur: -5 } }],
  },
};

const estRoyOc = r => ROYAUMES[r].bloc === "occident";
function perteNord(S) { S.force.antioche -= 20; if (S.prov.har.r === "antioche") changerMain(S, "har", "alep"); noter(S, "Désastre du Champ du Sang : le prince d'Antioche est tué.", "mauvais"); }
function captif(S) { S.flags.captif_jerusalem = 1; noter(S, "Le roi Baudouin II est prisonnier.", "mauvais"); if (tient(S, "jaf") && S.prov.asc.r === "fatimides") creerMenace(S, "fatimides", "jaf", "campagne", 36, "asc"); }
function siegeTyr(S, p, hommesTemple) { const ok = rnd(S) < p; let t = ""; if (hommesTemple) appliquer(S, { ch: -1, se: -3 }); if (ok) { changerMain(S, "tyr", "jerusalem"); S.prov.tyr.rav = 0; noter(S, "Tyr se rend après cinq mois de siège.", "bon"); t = "Tyr se rend au début de l'été, affamée. Les Vénitiens prennent un tiers de la ville."; if (hommesTemple) { maisonOffre(S, "tyr", 1, 2, 4); appliquer(S, { prestige: 6 }); t += " L'Ordre y reçoit une maison près du port."; } } else { t = "La flotte d'Égypte force le blocus. Le siège est levé et Tyr reste hors d'atteinte."; noter(S, "Échec devant Tyr.", "mauvais"); } return t; }
function unir(S) { if (S.prov.blo.r === "blois") S.prov.blo.r = "champagne"; }
function comte(S) { unir(S); return creerFrere(S, HISTORIQUES.champagne, true); }
function zengi(S) { S.flags.zengi = S.tour; for (const i in S.prov) if (S.prov[i].r === "mossoul") S.prov[i].r = "alep"; S.force.alep += 24; noter(S, "Zengi réunit Alep et Mossoul.", "mauvais"); }
function seisme(S) { for (const i of ["ale", "har"]) S.prov[i].rav = 6; S.force[S.prov.ale.r] -= 10; noter(S, "Un séisme ravage la région d'Alep."); }
function siegeEdesse(S, k) { const m = S.menaces.find(m => m.cible === "ede"); if (m) S.menaces.splice(S.menaces.indexOf(m), 1); creerMenace(S, "alep", "ede", "campagne", S.force.alep * entre(S, 1.05, 1.25) * k, "hrn"); }
function nur(S) { S.flags.nur = S.tour; for (const i of ["mos"]) if (S.prov[i].r === "alep") S.prov[i].r = "mossoul"; S.force.alep -= 12; S.force.mossoul = 50; noter(S, "Zengi est assassiné. Nur ad-Din prend Alep."); }
function inab(S) { S.force.antioche -= 18; const c = ["maa", "har", "ant"].find(i => tient(S, i) && PROV[i].vois.some(v => S.prov[v]?.r === "alep")); if (c) creerMenace(S, "alep", c, "campagne", S.force.alep * entre(S, .85, 1.1)); noter(S, "Raymond d'Antioche meurt à Inab.", "mauvais"); }

Object.assign(EVENEMENTS, {
  gue: {
    titre: "Le gué du Jourdain", img: "desert", statut: "fiction", codex: "paques", quand: S => S.tour >= 2 && S.tour < 12 && tient(S, "jeri"),
    texte: S => `Une vingtaine de pèlerins attendent à Jéricho. Ils veulent voir l'endroit où le Christ fut baptisé. Des pillards rôdent près du gué. C'est la première vraie sortie des frères.`,
    choix: S => [
      { l: "Mener l'escorte nous-mêmes", eff: { prestige: 2 }, d: "Votre premier combat sur le terrain", fx: S => { mettreEnAttente(S, "scene", { id: "gue" }); S.file.splice(0, 0, S.file.pop()); } },
      { l: "Laisser faire le maréchal", eff: { route: 3 }, d: "Sans combat à jouer" }],
  },
  ligue: {
    titre: "Ils se sont entendus", img: "epees", statut: "fiction", codex: "zengi",
    texte: (S, c) => `Vos succès ont fini par réconcilier des princes qui se haïssaient. ${c.l.map(([r, p]) => `${souverain(S, r) || nomRoyaume(S, r)} marche sur ${laVille(PROV[p].ville)}`).join(". ")}. Vous ne pourrez pas être partout.`,
    choix: () => [
      { l: "Convoquer tous les princes latins", eff: { or: -30, rel: { jerusalem: 6, tripoli: 6, antioche: 6 } }, d: "Appelez-les ensuite depuis chaque menace" },
      { l: "Acheter l'un d'eux", eff: { or: -90, faveur: -3 }, d: "La plus forte armée rentre chez elle", fx: S => { S.menaces.sort((a, b) => b.force - a.force).shift(); } },
      { l: "Que chacun défende ses murs", eff: { cohesion: 4 } }],
  },
  rancon: {
    titre: "Un frère aux fers", img: "coffre", statut: "débattu", codex: "rancon", poids: 60, pause: 3, quand: S => vivants(S).some(f => f.captif), ctx: S => ({ f: vivants(S).find(f => f.captif).id }),
    texte: (S, c) => { const f = S.freres[c.f]; return `${f.nom} est prisonnier de ${souverain(S, f.captif.r) || nomRoyaume(S, f.captif.r)}. Un marchand apporte une lettre de sa main et un prix : ${prix(S, f)} besants.`; },
    choix: (S, c) => { const f = S.freres[c.f]; return [
      { l: "Payer", eff: { or: -prix(S, f), cohesion: 4 }, d: "Il revient, et n'oubliera pas", fx: S => { delete f.captif; f.blesse = S.tour + 2; f.loy = 100; f.mem.push({ t: S.tour, txt: "Racheté par l'Ordre." }); noter(S, `${f.nom} est libre.`, "bon"); } },
      { l: "Offrir une ceinture et un couteau", eff: { prestige: 4, cohesion: -5 }, d: "Le geste impressionne. Son sort est incertain", fx: S => { if (rnd(S) < .3) { delete f.captif; f.loy = 90; noter(S, `${f.nom} est relâché par estime.`, "bon"); return "Le geôlier éclate de rire, puis réfléchit. Trois semaines plus tard, le frère se présente aux portes, maigre et vivant."; } mourir(S, f, "est mort en captivité"); return `${f.nom} meurt dans une citerne de forteresse. On garde son manteau à la chapelle.`; } },
      { l: "Attendre", d: "Il reste captif", eff: { cohesion: -2 } }]; },
  },
  inseparables: {
    titre: "Deux inséparables", img: "sceau", statut: "fiction", poids: 9, pause: 20, quand: S => !!duo(S), ctx: S => duo(S),
    texte: (S, c) => `${S.freres[c.a].nom} et ${S.freres[c.b].nom} ne se quittent plus. Au combat, c'est une force. Au réfectoire, on murmure : un couvent n'aime pas les amitiés à part.`,
    choix: (S, c) => [
      { l: "En faire des compagnons d'armes", eff: { cohesion: -3 }, d: "Leur lien grandit beaucoup", fx: S => { lier(S, c.a, c.b, 18); for (const [a, b] of [[c.a, c.b], [c.b, c.a]]) S.freres[a].mem.push({ t: S.tour, txt: `Compagnon d'armes de ${S.freres[b].nom}.` }); } },
      { l: "Les rappeler à la Règle", eff: { cohesion: 4, faveur: 2 }, d: "Leur lien se distend", fx: S => { lier(S, c.a, c.b, -14); S.freres[c.a].loy -= 5; S.freres[c.b].loy -= 5; } }],
  },
  vengeance: {
    titre: "Il veut venger un mort", img: "flamme", statut: "fiction", poids: 26, pause: 8, quand: S => !!deuil(S), ctx: S => ({ f: deuil(S).id }),
    texte: (S, c) => `${S.freres[c.f].nom} ne dort plus. ${S.freres[c.f].mem.filter(m => m.d).pop()?.txt || ""} Il demande dix hommes et une nuit.`,
    choix: (S, c) => { const f = S.freres[c.f], fin = () => f.mem.forEach(m => delete m.d); return [
      { l: "Le laisser partir", d: "Il peut revenir grandi, ou ne pas revenir", fx: S => { fin(); if (rnd(S) < .72) { f.xp += 25; f.loy = Math.min(100, f.loy + 12); S.force.damas *= .97; appliquer(S, { prestige: 2 }); return "Il rentre à l'aube, le manteau brûlé, et dort enfin deux jours entiers."; } f.blesse = S.tour + 4; appliquer(S, { se: -4 }); return "On le ramène sur une porte. Il vivra, mais il ne tiendra pas une épée avant un an."; } },
      { l: "Lui confier un novice à former", eff: { cohesion: 3 }, d: "Il s'apaise peu à peu", fx: S => { fin(); f.xp += 8; f.loy += 4; } },
      { l: "Refuser net", eff: {}, d: "Il obéira, à contrecœur", fx: S => { fin(); f.loy -= 14; } }]; },
  },
});
const prix = (S, f) => 25 + M_niv(f) * 14, M_niv = f => niveau(f);
const duo = S => { const V = vivants(S).filter(f => f.id !== S.maitre && !f.captif); let b = null; for (const a of V) for (const c of V) if (a.id < c.id) { const o = Math.min(op(S, a, c), op(S, c, a)); if (o >= 42 && (!b || o > b.o)) b = { a: a.id, b: c.id, o }; } return b; };
const deuil = S => vivants(S).find(f => f.id !== S.maitre && !f.captif && !(f.blesse > S.tour) && f.mem?.some(m => m.d && S.tour - m.t <= 6));
EVENEMENTS.partage = {
  titre: "À qui la ville ?", img: "tour", statut: "fiction",
  texte: (S, c) => c.roi ? `${PROV[c.p].ville} est à nous. ${souverain(S, c.roi)} attend que ses bannières montent sur les murs. Les frères, eux, montrent leurs morts.` : `${PROV[c.p].ville} est prise par les seules forces du Temple. Les princes voisins retiennent leur souffle : à qui l'Ordre va-t-il remettre les clefs ?`,
  choix: (S, c) => { const r = c.roi || PROV[c.p].vois.map(v => S.prov[v]?.r).find(x => ["jerusalem", "tripoli", "antioche", "edesse"].includes(x)) || "jerusalem"; return [
    { l: `Remettre les clefs à ${souverain(S, r) || ROYAUMES[r].nom}`, eff: { rel: { [r]: 26 }, prestige: 4, or: 40 }, d: "Une maison dans la ville", fx: S => { S.prov[c.p].r = r; maisonOffre(S, c.p, 1, 4, 8); } },
    { l: "Planter la bannière du Temple", eff: { prestige: 8, rel: { [r]: c.roi ? -32 : -14 }, faveur: c.roi ? -8 : -3, accuse: "orgueil" }, d: "La province devient terre du Temple", fx: S => { S.prov[c.p].r = "temple"; maisonOffre(S, c.p, 1, 6, 12); if (!S.faits.souverain) S.faits.souverain = S.tour; noter(S, `${PROV[c.p].nom} devient terre du Temple.`, "bon"); } }]; },
};

export const CHRONIQUE = ["champ", "gue", "naplouse", "anjou", "captif", "libere", "tyr", "champagne", "craon", "ambassade", "zengi", "eloge", "damas29", "barcelone", "foulques", "batailleur", "bagras", "hopital", "seisme", "barres", "monzon", "edesse", "edessetient", "verfeil", "vezelay", "nur", "cadmos", "pretroi", "siege48", "inab", "gaza", "adieu", ...CHRONIQUE2, ...CHRONIQUE3];
Object.assign(EVENEMENTS, SUITE, PROCES, SIECLE, HISTOIRES);
