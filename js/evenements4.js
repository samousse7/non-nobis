// Troisième chapitre, 1188 à 1306. Même format que evenements.js ; "siecle" marque ses événements.
import { T, CODEX, enProv, aVille, laVille, deVille } from "./donnees.js";
import { PROV, maitre, souverain, maisons, estOr, estOc, ami, port, hommesOrient, hommes, vivants, val, rnd, entre, creerMenace, changerMain, plusGrande, noter, appliquer, declencher, mettreEnAttente, mourir, libererPoste, chefGuerre, valide, annee, officier, accuser, borneR, presents, memoire, defenseSiege, forceRoy, bonusChef, valeur, securite } from "./moteur.js";
import { tete, retenir, avis, presentsR, installer, capturer } from "./rivaux.js";
import { maisonOffre, prelever } from "./evenements.js";
import { PLAGES, CONS3, partager } from "./siecle.js";
import { prendreFront } from "./provinces.js";

const M = S => maitre(S).nom, tient = (S, i) => ami(S.prov[i].r), sult = S => souverain(S, "ayyoub"), adv = S => presentsR(S).includes("ayyoub"), la = S => S.lieu === "or" && !(S.voyage > S.tour);
const pct = p => `Environ ${Math.round(p * 100)} % de chances`, H = "Combat historique", ap = (S, e) => appliquer(S, e);
const combat = (S, id, x = {}) => { mettreEnAttente(S, "scene", { id, ...x }); S.file.splice(0, 0, S.file.pop()); };
const gagne = (S, r, ...l) => l.forEach(i => { if (!tient(S, i)) { changerMain(S, i, r); S.prov[i].rav = 1; S.prov[i].inf = 45; } }), perd = (S, ...l) => l.filter(i => tient(S, i) && (changerMain(S, i, "ayyoub"), 1));
const garn = (S, i) => { const m = S.prov[i].maison; return m ? valeur(m.ch, m.se) * [0, 1, 1.6, 2.4][m.niv] : 0; };
const assaut = (S, i, k) => { if (!tient(S, i) || !adv(S)) return null; S.menaces = S.menaces.filter(m => m.cible !== i); const m = creerMenace(S, "ayyoub", i, "campagne", S.force.ayyoub * k); m.tete = 1; return m; };
const croise = (S, nom, f, fin) => { S.croise = { nom, f, fin }; };
const tout = (S, t, p) => { const h = prelever(S, t); for (const i in h.de) { const m = S.prov[i].maison; m.ch += Math.round(h.de[i][0] * (1 - p)); m.se += Math.round(h.de[i][1] * (1 - p)); } };
const plus = (S, f, x) => { f.xp += x; }, nom3 = r => ({ jerusalem: "jerusalem" })[r] || r, hosp = "l'Hôpital";
const suite = id => S => { declencher(S, id); };

export const SIECLE = {
  treves: {
    titre: "Les armes au râtelier", img: "sceau", statut: "avéré", codex: "treves",
    texte: (S, c) => { const p = PLAGES.find(p => p.id === c.p); return `${p.txt}\n\nLa trêve court jusqu'en ${annee(S, p.a)}. Les saisons vont passer vite, et l'on ne vous dérangera que pour ce qui compte. À quoi l'Ordre emploiera-t-il ces années ?`; },
    choix: (S, c) => Object.entries(CONS3).map(([k, C]) => ({ l: C.n, eff: {}, d: C.d, fx: S => { S.annees = { id: c.p, cons: k, n: 0, fait: {} }; } })),
  },
  // ---------- la troisième croisade ----------
  reprise88: {
    titre: "Ce qui reste", img: "tour", statut: "avéré", codex: "terric",
    texte: () => `Jérusalem est perdue, la Vraie Croix aussi. Du royaume, il ne reste que Tyr. Au nord, Tripoli, Antioche, et vos murs de Tortose.\n\nLe Maître, Gérard de Ridefort, est sorti de prison en ordonnant à ses châteaux de se rendre. On ne le lui pardonne pas. Frère Terric a tenu la maison pendant ce temps. C'est lui qui a écrit aux rois : « Hâtez-vous, sinon nous sommes perdus. »`,
    choix: () => [
      { l: "Tout miser sur Tyr", eff: { rel: { jerusalem: 12 }, se: 10 }, d: "La seule porte encore ouverte" },
      { l: "Faire de Tortose notre maison mère", eff: { rel: { tripoli: 10 }, prestige: 2 }, fx: S => { S.prov.tor.inf = 25; if (S.prov.tor.maison) S.prov.tor.maison.se += 14; } },
      { l: "Écrire encore, à tous", eff: { rch: 12, rse: 24, faveur: 4 }, d: "Des hommes, au prochain passage" }],
  },
  tortose88: {
    titre: "Le donjon de Tortose", img: "tour", statut: "avéré", codex: "tortose88", quand: S => S.tour >= T(1188, 1) && S.tour < T(1190) && adv(S) && S.flags.hattin === "perdu" && tient(S, "tor") && !!S.prov.tor.maison, avant: S => { perd(S, "lat", "ama"); },
    texte: S => `Saladin remonte la côte. Lattaquié et Bagras sont tombées. À Tortose, il a pris la ville basse et brûlé la cathédrale. Vos frères se sont enfermés dans le donjon, et ${M(S)} est avec eux.\n\nLes sapeurs commencent demain.`,
    choix: S => { const p = Math.min(.92, .52 + garn(S, "tor") / 320); return [
      { l: "Tenir le donjon", d: pct(p), fx: S => { if (rnd(S) < p) { S.prov.tor.rav = 3; ap(S, { prestige: 12, cohesion: 8 }); noter(S, "Le donjon de Tortose a tenu contre Saladin.", "bon"); return "Au bout de huit jours, il a levé le camp. C'est la seule muraille de Syrie qui l'ait fait reculer cette année-là, et elle était à vous."; } perd(S, "tor"); ap(S, { cohesion: -6, prestige: -4 }); return "La mine a pris. On a pu embarquer la moitié des frères par la poterne de la mer."; } },
      { l: "Sortir la nuit et brûler ses machines", eff: { ch: -5, se: -8 }, d: "Il partira plus vite, on perdra du monde", fx: S => { S.force.ayyoub *= .93; S.prov.tor.rav = 2; ap(S, { prestige: 8 }); return "On vit les feux depuis l'île de Rouad. Le lendemain, il a plié ses tentes."; } },
      { l: "Négocier le départ des bourgeois", eff: { or: -60, prestige: 3, cohesion: -2 }, d: "La ville est sauve, le donjon aussi", fx: S => { retenir(S, "ayyoub", 6, "Vous avez racheté les gens de Tortose"); } }]; },
  },
  deuxrois: {
    titre: "Deux rois pour une seule ville", img: "couronne", statut: "avéré", codex: "conrad", quand: S => S.tour >= T(1189, 0) && S.tour < T(1190, 2) && S.flags.hattin === "perdu" && tient(S, "tyr") && !tient(S, "acr"),
    texte: S => `Guy de Lusignan est libre, sur parole. Il arrive devant Tyr avec quelques centaines d'hommes et réclame sa ville. Du haut de la porte, Conrad de Montferrat répond qu'il la garde pour Dieu et pour les rois d'Occident.\n\nConrad a sauvé Tyr. Guy a perdu Hattin, et le Temple l'avait couronné.`,
    choix: () => [
      { l: "Soutenir Guy, roi sacré", eff: { rel: { jerusalem: 14 }, cohesion: -3 }, d: "Il marchera sur Acre", fx: S => { S.flags.roi3 = "guy"; S.force.jerusalem += 6; } },
      { l: "Soutenir Conrad, qui sait tenir un mur", eff: { rel: { jerusalem: -10 }, prestige: 3 }, fx: S => { S.flags.roi3 = "conrad"; S.prov.tyr.inf = 22; } },
      { l: "Garder nos murs et nous taire", eff: { cohesion: 3 }, fx: S => { S.flags.roi3 = "aucun"; } }],
  },
  acre89: {
    titre: "Sous les murs d'Acre", img: "epees", statut: "avéré", codex: "acre89", quand: S => S.tour >= T(1189, 2) && S.tour < T(1191, 1) && adv(S) && !tient(S, "acr") && tient(S, "tyr"),
    texte: S => `Contre toute raison, Guy est allé mettre le siège devant Acre avec une poignée d'hommes. Contre toute raison, il en arrive d'autres chaque semaine, par la mer. Les assiégeants sont assiégés à leur tour.\n\n4 octobre 1189. On sort en ligne contre le camp de Saladin. Le Temple tient l'aile.`,
    choix: S => { const p = .55; return [
      { l: "Le Maître mènera la charge", si: la(S), sinon: "Le Maître n'est pas en Orient", eff: { ch: -8, se: -10 }, d: "Il risque sa vie", fx: S => { ap(S, { prestige: 8, rel: { jerusalem: 12 } }); S.force.ayyoub *= .94; S.flags.acre89 = 1; if (rnd(S) < p) { const m = maitre(S); mourir(S, m, "est mort devant Acre, l'épée à la main"); return `On lui criait de se replier. « À Dieu ne plaise que l'on dise, à la honte du Temple, que j'ai fui. » Il est resté, et l'aile avec lui.`; } return "L'aile a percé jusqu'aux tentes, puis il a fallu revenir, pas à pas. Il est couvert de sang, et ce n'est pas le sien."; } },
      { l: "Tenir l'aile, sans rompre le rang", eff: { ch: -4, se: -8, rel: { jerusalem: 7 }, prestige: 3 }, fx: S => { S.flags.acre89 = 1; } },
      { l: "Attendre les rois à Tyr", eff: { rel: { jerusalem: -12 }, prestige: -4, cohesion: 2 }, d: "Ils sont encore à dix-huit mois d'ici" }]; },
  },
  rois91: {
    titre: "Les rois débarquent", img: "nef", statut: "avéré", codex: "croisade3", quand: S => S.tour >= T(1191, 1) && S.tour < T(1192, 2) && adv(S) && !tient(S, "acr"),
    texte: S => `Philippe de France est là depuis Pâques avec ses machines. Richard d'Angleterre arrive le 8 juin, avec une île en poche, prise en chemin. Le siège d'Acre dure depuis vingt et un mois et a tué plus d'hommes par la fièvre que par le fer.\n\nLes murs s'ouvrent près de la Tour Maudite. Les deux rois se jalousent. Tous les deux vous demandent.`,
    choix: () => [
      { l: "Marcher avec Richard", eff: { rel: { angleterre: 14, roi: -5 } }, d: "Il restera seize mois en Orient", fx: S => { acrePrise(S, 72); } },
      { l: "Marcher avec Philippe", eff: { rel: { roi: 14, angleterre: -5 }, oc: 60 }, d: "Il repartira cet été", fx: S => { acrePrise(S, 58); } },
      { l: "Prêter aux deux, au même taux", eff: { or: -70, rel: { roi: 6, angleterre: 6 }, renteOc: 4 }, d: "Et garder la garnison pour la suite", fx: S => { acrePrise(S, 62); } }],
  },
  autre91: {
    titre: "Un roi sans croisade", img: "nef", statut: "fiction", codex: "croisade3", quand: S => S.tour >= T(1191, 1) && S.tour < T(1192, 0) && tient(S, "acr") && tient(S, "jer"),
    texte: () => `Richard d'Angleterre débarque à Acre avec cent navires. Il avait juré de délivrer Jérusalem. On lui explique qu'elle n'est pas à délivrer. Il a l'air déçu.\n\nDans l'histoire, la ville était tombée depuis quatre ans. Ici, vous avez une armée royale sur les bras et un roi qui s'ennuie.`,
    choix: () => [
      { l: "Lui montrer l'Égypte sur une carte", eff: { rel: { angleterre: 14, jerusalem: -4 } }, d: "Son armée vous suit deux ans", fx: S => { croise(S, "Richard Cœur de Lion", 72, S.tour + 8); } },
      { l: "Lui faire bâtir des murs", eff: { or: 80, rel: { angleterre: 4, jerusalem: 10 } }, fx: S => { S.force.jerusalem += 14; S.prov.jer.inf = Math.max(6, S.prov.jer.inf - 14); } },
      { l: "Le raccompagner au Saint-Sépulcre, puis au port", eff: { prestige: 6, faveur: 5, rel: { angleterre: 6 } } }],
  },
  otages91: {
    titre: "Les prisonniers d'Acre", img: "flamme", statut: "avéré", codex: "otages91",
    texte: S => `La garnison s'est rendue contre une rançon : deux cent mille dinars, quinze cents captifs, et la Vraie Croix. Saladin a promis, puis il a tardé. Richard n'aime pas attendre.\n\n20 août 1191. On mène environ deux mille sept cents hommes enchaînés devant les tentes de Saladin, sur la colline d'Ayyadieh.`,
    choix: () => [
      { l: "Refuser que des frères y prennent part", eff: { rel: { angleterre: -14 }, prestige: 3, cohesion: 3 }, d: "Saladin le saura", fx: S => { retenir(S, "ayyoub", 14, "Vos frères ont refusé de tuer les captifs d'Acre", true); return "On a tué jusqu'au soir. Vos frères étaient restés dans la ville, portes fermées, et ils entendaient."; } },
      { l: "Regarder sans rien dire", eff: { cohesion: -3 }, fx: S => { retenir(S, "ayyoub", -14, "Les captifs d'Acre ont été tués sous vos yeux", true); } },
      { l: "Racheter ceux qu'on peut", eff: { or: -90, faveur: 2 }, fx: S => { retenir(S, "ayyoub", 24, "Vous avez racheté des captifs d'Acre", true); capturer(S, "ayyoub", "Acre"); return "Trois cents hommes, contre tout ce que contenait la caisse. L'un d'eux a baisé le manteau d'un sergent, qui en a rougi."; } }],
  },
  arsouf: {
    titre: "La marche le long de la mer", img: "epees", statut: "avéré", codex: "arsouf", quand: S => S.tour >= T(1191, 2) && S.tour < T(1192, 0) && S.flags.rois91 && adv(S),
    texte: S => `Richard descend vers Jaffa, la mer à main droite. Le Temple marche en tête, l'Hôpital en queue. On n'a pas le droit de répondre aux flèches. Des fantassins avancent avec dix traits plantés dans le feutre, sans rompre le pas.\n\n7 septembre, près d'Arsouf. Ils sont tous là, cette fois, et la forêt en est pleine.`,
    choix: () => [
      { l: "Attendre les six trompettes, puis charger", eff: { rel: { angleterre: 6 } }, d: H, fx: S => combat(S, "arsouf", { ratio: 1.25 }) },
      { l: "Ouvrir la route sans nous arrêter", eff: { ch: -2, se: -6, prestige: 3, rel: { angleterre: 4 } }, fx: S => { gagne(S, "jerusalem", "jaf", "ces"); S.force.ayyoub *= .93; noter(S, "Bataille d'Arsouf. La côte est reprise jusqu'à Jaffa.", "bon"); } }],
  },
  chypre91: {
    titre: "Une île à vendre", img: "nef", statut: "avéré", codex: "chypre", quand: S => S.tour >= T(1191, 3) && S.tour < T(1193, 0) && ["byzance", "angleterre"].includes(S.prov.chy.r) && (S.flags.rois91 || S.vus.autre91),
    texte: () => `Richard a pris Chypre en trois semaines et ne sait qu'en faire. Il a besoin d'argent. Il vous la propose : cent mille besants, quarante mille tout de suite.\n\nUne terre à vous, entière, au milieu de la mer. Aucun ordre n'a jamais eu cela.`,
    choix: S => [
      { l: "Acheter l'île", si: S.or.or + S.or.oc >= 260 && S.or.or >= 160, sinon: "Il faut 160 besants en Orient et 260 en tout", eff: { or: -160, prestige: 9, accuse: "orgueil", rel: { angleterre: 8 } }, d: "Chypre devient terre du Temple", fx: S => { S.prov.chy.r = "temple"; S.prov.chy.inf = 58; maisonOffre(S, "chy", 2, 14, 29); noter(S, "Le Temple achète Chypre à Richard.", "bon"); S.faits.chypre = S.tour; } },
      { l: "Acheter seulement une maison à Limassol", eff: { or: -50 }, fx: S => { S.prov.chy.r = "chypre"; maisonOffre(S, "chy", 1, 4, 8); } },
      { l: "Nous sommes des moines, pas des rois", eff: { cohesion: 4, faveur: 3 }, d: "Guy de Lusignan l'achètera", fx: S => { S.prov.chy.r = "chypre"; S.force.chypre = 34; } }],
  },
  beitnuba: {
    titre: "À quatre lieues de Jérusalem", img: "route", statut: "avéré", codex: "beitnuba", quand: S => S.tour >= T(1192, 0) && S.tour < T(1192, 3) && S.croise?.nom.startsWith("Richard") && !tient(S, "jer") && tient(S, "jaf"),
    texte: S => `L'armée campe à Beit Nouba, dans la pluie. Des collines, par temps clair, on voit les tours de la Ville. Les pèlerins pleurent et veulent marcher.\n\nVous connaissez le pays. Prendre Jérusalem, peut-être. La garder quand les croisés seront rentrés chez eux, non. Dans l'histoire, le Temple et l'Hôpital ont conseillé de ne pas y aller.`,
    choix: S => { const p = Math.min(.55, .12 + hommesOrient(S).ch / 420 + (S.force.ayyoub < 80 ? .12 : 0)); return [
      { l: "Conseiller de relever Ascalon", eff: { rel: { angleterre: 8, jerusalem: 6 }, prestige: -2 }, d: "Ce qu'ils ont fait. La côte sera sûre", fx: S => { for (const i of ["jaf", "ces", "acr"]) S.prov[i].inf = Math.max(14, S.prov[i].inf - 16); S.force.jerusalem += 8; return "On a pleuré dans les tentes, et l'on vous a traités de lâches. Le roi d'Angleterre s'est caché le visage derrière son bouclier pour ne pas voir la ville qu'il ne prendrait pas."; } },
      { l: "Marcher sur la Ville", d: pct(p) + ". Si l'on échoue, l'armée est perdue", fx: S => { if (rnd(S) < p) { gagne(S, "jerusalem", "jer"); S.prov.jer.inf = 62; ap(S, { prestige: 24, faveur: 14, cohesion: 10 }); S.force.ayyoub *= .84; noter(S, "Jérusalem est reprise.", "bon"); return "Saladin l'avait déjà quittée, dit-on, à moitié. On est entré par la brèche de 1099. Dans l'histoire, personne n'a osé essayer. Il va falloir la garder."; } tout(S, .5, .5); ap(S, { prestige: -10, cohesion: -8 }); S.croise = null; delete S.croise; return "Ils avaient bouché les puits. On a tenu onze jours. Du retour, il vaut mieux ne rien écrire."; } },
      { l: "Proposer l'Égypte", eff: { or: -40, rel: { angleterre: 4 } }, d: "La clef est au Caire", fx: S => { S.force.ayyoub -= 8; retenir(S, "ayyoub", 6, "Vous avez détourné Richard de Jérusalem"); } }]; },
  },
  paques92: {
    titre: "Les cloches de Nicosie", img: "flamme", statut: "avéré", codex: "chypre", quand: S => S.tour >= T(1192, 1) && S.prov.chy.r === "temple" && S.faits.chypre != null && S.tour - S.faits.chypre < 12,
    texte: () => `Vous aviez mis une taxe sur les marchés pour rembourser Richard. Le jour de Pâques, la ville s'est soulevée. Une quinzaine de chevaliers et une poignée de sergents sont enfermés dans le château de Nicosie, avec toute une île autour d'eux.\n\nIls ont entendu la messe à l'aube. Ils attendent vos ordres devant la porte.`,
    choix: () => [
      { l: "Sortir et frapper", eff: { ch: -3, prestige: -6, accuse: "sang" }, d: "L'île restera à nous. On n'oubliera pas", fx: S => { S.prov.chy.inf = 78; S.prov.chy.rav = 4; return "On les a poursuivis jusque dans l'église. L'île est calme, d'un calme qui fait peur. Il faudra beaucoup d'hommes ici, et longtemps."; } },
      { l: "Rendre l'île à Richard", eff: { or: 40, cohesion: 4, faveur: 3 }, d: "Guy de Lusignan la rachètera. Vos maisons restent", fx: S => { S.prov.chy.r = "chypre"; S.force.chypre = 34; S.rel.chypre = 14; if (S.prov.chy.maison) S.prov.chy.maison.niv = 1; noter(S, "Le Temple rend Chypre. Guy de Lusignan s'y fait une couronne."); return "Quarante mille besants perdus, une leçon gagnée. Ses descendants y régneront trois cents ans."; } },
      { l: "Supprimer la taxe et parler aux Grecs", eff: { or: -90, prestige: 3 }, d: "L'île reste à vous, si l'on tient parole", fx: S => { S.prov.chy.inf = 40; return "Un vieil évêque a fait taire la foule. On a rendu les marchés, les églises et trois otages. Dans l'histoire, personne n'y a pensé à temps."; } }],
  },
  jaffa92: {
    titre: "Trois ans et huit mois", img: "sceau", statut: "avéré", codex: "jaffa92", quand: S => S.tour >= T(1192, 2) && S.tour < T(1193, 0) && adv(S), avant: S => { S.rel.treve_ayyoub = Math.max(S.rel.treve_ayyoub || 0, S.tour + 14); if (S.croise?.nom.startsWith("Richard")) delete S.croise; if (S.flags.rois91) gagne(S, "jerusalem", "jaf", "ces", "sid"); },
    texte: S => `2 septembre 1192. Richard est malade et son frère lui vole l'Angleterre. ${tient(S, "jer") ? "Saladin a perdu trop d'hommes contre vos murs. Il signe la frontière telle qu'elle est." : "Le traité laisse aux Francs la côte, de Tyr à Jaffa, et à Saladin Jérusalem, où les pèlerins pourront entrer sans armes."}\n\nLe roi veut rentrer sans être reconnu. Il demande une galère du Temple, et, dit-on, un manteau blanc.`,
    choix: () => [
      { l: "Lui donner la galère et le manteau", eff: { rel: { angleterre: 16, empire: -6 }, or: -15 }, fx: () => "On l'a pris près de Vienne, dans une auberge. Un marchand avait remarqué la bague. L'histoire du manteau vient des chroniques, on la croit ou non." },
      { l: "La galère seulement", eff: { rel: { angleterre: 8 } } },
      { l: "Le Temple n'habille pas les rois", eff: { rel: { angleterre: -10 }, cohesion: 3 } }],
  },
  saladin93: {
    titre: "Une pièce d'or et quarante-sept d'argent", img: "flamme", statut: "avéré", codex: "saladin93", avant: S => { partager(S); }, quand: S => S.tour >= T(1193, 0) && S.tour < T(1193, 3) && (S.rivaux.saladin ? S.rivaux.saladin.vif : true) && adv(S),
    texte: S => `Saladin est mort à Damas le 4 mars, après douze jours de fièvre. Dans son trésor, on a trouvé une pièce d'or et quarante-sept d'argent. Il avait tout donné. Il a fallu emprunter pour l'enterrer.\n\nIl laisse dix-sept fils et un frère, al-Adil, plus habile qu'eux tous. ${avis(S, S.rivaux.saladin || tete(S, "ayyoub")) > 20 ? "Un homme à lui vous apporte un faucon, « de la part d'un mort qui vous estimait »." : "L'empire est déjà en morceaux."}`,
    choix: () => [
      { l: "Faire dire une messe, sans dire pour qui", eff: { cohesion: 3, faveur: -2 }, fx: S => { for (const r of presentsR(S)) retenir(S, r, 10, "Vous avez salué la mort de Saladin"); } },
      { l: "Proposer notre amitié à son frère", eff: { or: -30 }, fx: S => { retenir(S, "ayyoub", 14, "Votre ambassade est arrivée la première"); } },
      { l: "Aider ses fils à se détester", eff: { or: -60, accuse: "infideles" }, fx: S => { for (const r of ["ayyoub", "damas", "alep"]) S.force[r] *= .88; return "Il a suffi de trois lettres et de quelques chevaux. Ils n'avaient pas besoin de beaucoup d'aide."; } }],
  },
  // ---------- les années d'Acre ----------
  teutons98: {
    titre: "Une croix noire sur du blanc", img: "conseil", statut: "avéré", codex: "teutons", quand: S => S.tour >= T(1198, 0) && S.tour < T(1200, 0), avant: S => { if (tient(S, "sid") || tient(S, "tyr")) gagne(S, "jerusalem", "bey"); },
    texte: S => `Les croisés allemands sont venus, ont repris Beyrouth et sont repartis à la mort de leur empereur. Ils laissent derrière eux un hôpital de campagne, commencé sous une voile de navire pendant le siège d'Acre.\n\n5 mars 1198. Dans votre propre maison d'Acre, on en fait un ordre militaire. Il suivra la règle du Temple au combat, celle de l'Hôpital pour les malades. Et il voudrait porter le manteau blanc.`,
    choix: () => [
      { l: "Leur donner la Règle et la bénédiction", eff: { rel: { empire: 16 }, prestige: 4, faveur: 3 }, d: "Des compagnons d'armes" },
      { l: "La Règle, oui. Le manteau, non", eff: { rel: { empire: -8 }, cohesion: 5 }, fx: () => "Vous avez porté plainte à Rome. Le pape leur a interdit le blanc, puis le leur a rendu. On en parlera encore dans vingt ans." },
      { l: "Leur vendre des chevaux", eff: { or: 45, rel: { empire: 6 } } }],
  },
  cple04: {
    titre: "La croisade s'est trompée de ville", img: "nef", statut: "avéré", codex: "cple04", quand: S => S.tour >= T(1204, 1) && S.tour < T(1206, 0),
    texte: () => `Les croisés n'avaient pas de quoi payer les Vénitiens. De dette en détour, ils ont pris Constantinople, la plus grande ville chrétienne du monde, et l'ont pillée trois jours. On a joué aux dés sur l'autel de Sainte-Sophie.\n\nPas un homme n'est arrivé jusqu'à vous. En revanche, le nouvel empereur offre des terres en Grèce à qui voudra les garder.`,
    choix: S => [
      { l: "Prendre les terres de Grèce", eff: { oc: 90, renteOc: 5, cohesion: -3, accuse: "avarice" }, d: "Des maisons à Thèbes et en Attique", fx: S => { S.flags.grece = S.tour; } },
      { l: "Écrire au pape ce que nous en pensons", eff: { faveur: 5, prestige: 4, rel: { byzance: 14 } } },
      { l: "Acheter des reliques avant qu'elles ne partent", eff: { or: -60, prestige: 7 }, d: "Certaines sont vraies", fx: () => "Une épine, un bras de saint, et un long drap plié que personne n'a voulu déplier devant vous. Des siècles plus tard, on dira que c'était le suaire de Turin. Rien ne le prouve." }],
  },
  innocent07: {
    titre: "Une lettre du pape", img: "livre", statut: "avéré", codex: "innocent07", quand: S => S.tour >= T(1207, 2) && S.tour < T(1209, 0),
    texte: S => `Innocent III écrit de sa meilleure plume. Vos quêteurs, dit-il, donnent la croix à n'importe quel vaurien contre deux ou trois deniers par an, et lui promettent un enterrement chrétien. Il parle de l'orgueil du Temple, de « doctrine de démons », et d'argent.\n\nLa copie circule déjà dans les évêchés.`,
    choix: () => [
      { l: "Chasser les quêteurs véreux", eff: { oc: -70, faveur: 10, cohesion: -2 }, fx: S => { if (S.dossier?.privileges) S.dossier.privileges.n = Math.max(0, S.dossier.privileges.n - 1); } },
      { l: "Promettre, et attendre qu'il oublie", eff: { faveur: -5, accuse: "privileges" } },
      { l: "Envoyer nos comptes, tous", eff: { faveur: 5, cohesion: -4 }, d: "Il les lira" }],
  },
  beziers09: {
    titre: "Une croisade en terre chrétienne", img: "flamme", statut: "avéré", codex: "albigeois", quand: S => S.tour >= T(1209, 1) && S.tour < T(1211, 0),
    texte: S => `Le légat du pape a été tué près de Saint-Gilles. Cette fois, on prêche la croix contre les bons hommes et ceux qui les protègent. Béziers a été passée au fil de l'épée le 22 juillet, catholiques et hérétiques mêlés.\n\nVos maisons du Midi ont grandi avec les dons des mêmes familles. Rome vous demande de garder l'argent de la croisade.`,
    choix: () => [
      { l: "Garder la caisse, et rien d'autre", eff: { oc: 70, faveur: 4, lien: { toul: -6, car: -8, lan: -4 } } },
      { l: "Ouvrir nos portes à ceux qui fuient", eff: { lien: { toul: 16, car: 18, lan: 8 }, faveur: -10, cohesion: 3, accuse: "privileges" }, d: "Le droit d'asile vaut pour tous", fx: () => "On ne leur a pas demandé leur prière. Le récit « Les bonshommes » raconte ce que ce choix pouvait coûter." },
      { l: "Notre guerre est en Orient", eff: { prestige: -2, cohesion: 2 }, d: "C'est la réponse que l'Ordre a surtout donnée" }],
  },
  bagras11: {
    titre: "Bagras, encore", img: "chateau", statut: "avéré", codex: "bagras11", quand: S => S.tour >= T(1211, 1) && S.tour < T(1213, 0) && !S.prov.ama.maison,
    texte: S => `Quand Saladin a rasé Bagras, le roi Léon d'Arménie s'y est installé. Il l'a relevé et refuse de le rendre. Vingt ans de procès. Le pape l'a excommunié, puis pardonné, puis excommunié.\n\nHier, ses hommes ont attaqué un convoi du Temple dans un défilé. ${officier(S, "marechal")?.nom || M(S)} est rentré couché sur son cheval.`,
    choix: () => [
      { l: "Entrer en Cilicie et brûler ses moissons", eff: { ch: -5, se: -8, rel: { armenie: -20 } }, d: "Bagras nous sera rendu", fx: S => { if (["armenie", "ayyoub", "alep"].includes(S.prov.ama.r)) S.prov.ama.r = tient(S, "ant") ? "antioche" : "temple"; maisonOffre(S, "ama", 2, 6, 14); ap(S, { prestige: 5 }); noter(S, "Bagras revient au Temple.", "bon"); } },
      { l: "Laisser Rome trancher", eff: { faveur: -4, rel: { armenie: 6 } }, d: "Il finira par rendre le château", fx: S => { if (rnd(S) < .6) { if (["armenie", "ayyoub", "alep"].includes(S.prov.ama.r)) S.prov.ama.r = tient(S, "ant") ? "antioche" : "temple"; maisonOffre(S, "ama", 1, 4, 8); return "Cinq ans et onze lettres plus tard, un notaire arménien a tendu les clefs du bout des doigts."; } return "Rome a tranché. Léon a lu la lettre, très poliment, et l'a rangée avec les autres."; } },
      { l: "Lui vendre nos droits", eff: { or: 130, cohesion: -5, rel: { armenie: 16 } } }],
  },
  navas12: {
    titre: "Las Navas de Tolosa", img: "bataille", statut: "avéré", codex: "navas", quand: S => S.tour >= T(1212, 1) && S.tour < T(1213, 0) && !!S.regions.iberie,
    texte: S => `Les Almohades ont passé le détroit avec toute leur armée. Pour une fois, les rois de Castille, d'Aragon et de Navarre marchent ensemble. Un berger leur a montré un sentier dans la montagne.\n\n16 juillet 1212. Le Temple et les ordres d'Espagne sont au centre. En face, le calife est assis devant sa tente rouge, un Coran à la main, au milieu d'une garde enchaînée.`,
    choix: S => { const p = Math.min(.9, .62 + (S.regions.iberie.m ? .1 : 0) + maisons(S, i => ["bar", "ara", "ler", "cas", "leo", "tol"].includes(i)).length * .02); return [
      { l: "Tout envoyer, avec nos recrues", eff: { rch: -8, rse: -14 }, d: pct(Math.min(.95, p + .12)), fx: S => navas(S, Math.min(.95, p + .12)) },
      { l: "Laisser faire les frères d'Espagne", d: pct(p), fx: S => navas(S, p) },
      { l: "Garder nos forces pour la Terre sainte", eff: { rel: { leon: -14, barcelone: -10 }, faveur: -4 }, d: "Les rois se passeront de nous", fx: S => navas(S, p - .1, 1) }]; },
  },
  monzon14: {
    titre: "L'enfant de Monzón", img: "chateau", statut: "avéré", codex: "monzon14", quand: S => S.tour >= T(1214, 1) && S.tour < T(1216, 0),
    texte: () => `Pierre d'Aragon, le vainqueur de Las Navas, est mort l'an dernier à Muret, en défendant Toulouse contre les croisés. Son fils a six ans. Le pape l'a retiré des mains de Simon de Montfort et vous le confie.\n\nIl s'appelle Jacques. Il a froid, il a faim, son royaume est ruiné. Il vivra trois ans dans votre château de Monzón.`,
    choix: () => [
      { l: "L'élever comme un frère", eff: { rel: { barcelone: 22 }, cohesion: 3, oc: -20 }, d: "Il s'en souviendra soixante ans", fx: S => { S.flags.jacques = 1; return "Il a appris à lire dans la Règle et à monter sur un cheval trop grand. Il prendra Majorque et Valence avec des Templiers autour de lui, et il le racontera lui-même dans un livre."; } },
      { l: "Bien le garder, c'est un gage", eff: { oc: 60, rel: { barcelone: 6 }, accuse: "couronne" } },
      { l: "Le rendre aux barons d'Aragon", eff: { rel: { barcelone: -8 }, faveur: -5 } }],
  },
  charte15: {
    titre: "Un roi loge chez nous", img: "cour", statut: "avéré", codex: "charte15", quand: S => S.tour >= T(1215, 1) && S.tour < T(1216, 1) && !!S.regions.angleterre,
    texte: S => `Jean sans Terre a perdu la Normandie, l'argent et la confiance de ses barons. Il s'est installé au Temple de Londres, derrière vos murs. Les barons sont venus l'y trouver en armure.\n\nIls ont un parchemin à lui faire signer. Le maître d'Angleterre, Aimery de Sainte-Maure, est le seul homme en qui les deux camps aient confiance.`,
    choix: () => [
      { l: "Conseiller au roi de signer", eff: { prestige: 6, rel: { angleterre: 8 }, cohesion: 2 }, fx: () => "15 juin 1215, dans un pré au bord de la Tamise. Le nom de votre frère est écrit en tête de la charte, parmi les conseillers. Jean l'a reniée dix semaines plus tard. Le parchemin, lui, a tenu." },
      { l: "Lui prêter de quoi payer des soldats", eff: { oc: -80, rel: { angleterre: 16 }, accuse: "couronne" }, fx: S => { S.envie.angleterre = Math.max(0, (S.envie.angleterre || 0) - 20); } },
      { l: "Lui demander d'aller dormir ailleurs", eff: { rel: { angleterre: -16 }, cohesion: 3 } }],
  },
  // ---------- Damiette ----------
  pelerin18: {
    titre: "Le château des pèlerins", img: "chateau", statut: "avéré", codex: "pelerin", quand: S => S.tour >= T(1217, 3) && S.tour < T(1219, 0) && tient(S, "ces"),
    texte: S => `Un éperon de roche dans la mer, au sud du Carmel. Des croisés désœuvrés, vos frères et quelques Teutoniques creusent depuis six semaines. Ils ont trouvé une muraille antique, des monnaies que personne ne sait lire, et une source d'eau douce au milieu du sel.\n\nOn peut bâtir là un château que rien ne prendra jamais.`,
    choix: S => [
      { l: "Bâtir Château Pèlerin", si: S.or.or >= 170, sinon: "Il faut 170 besants", eff: { or: -170, prestige: 10, rel: { jerusalem: 8 } }, d: "Un château en Césarée. Il n'a jamais été pris", fx: S => { maisonOffre(S, "ces", 3, 10, 24); S.flags.pelerin = S.tour; S.prov.ces.inf = 14; noter(S, "Le Temple bâtit Château Pèlerin, sur la mer.", "bon"); } },
      { l: "Bâtir plus petit", eff: { or: -80, prestige: 4 }, fx: S => { maisonOffre(S, "ces", 2, 6, 14); } },
      { l: "Garder l'or pour l'Égypte", eff: { rel: { jerusalem: -4 } } }],
  },
  damiette18: {
    titre: "Une chaîne en travers du Nil", img: "nef", statut: "avéré", codex: "damiette", quand: S => S.tour >= T(1218, 1) && S.tour < T(1219, 1) && adv(S) && S.prov.dmt.r === "ayyoub", avant: S => { delete S.rel.treve_ayyoub; croise(S, "Jean de Brienne et les croisés", 58, T(1221, 3)); },
    texte: S => `La croisade a débarqué en Égypte. Devant Damiette, une tour au milieu du fleuve tient une chaîne de fer qui ferme le Nil. Les Frisons ont lié deux navires ensemble et bâti un château de bois dessus.\n\nUn de vos vaisseaux a été abordé. Plutôt que de le rendre, les frères ont percé la coque. Ils ont coulé avec leurs ennemis.`,
    choix: () => [
      { l: "Donner l'assaut par le fleuve", eff: { ch: -6, se: -12, prestige: 8 }, d: "La tour tombe le 24 août", fx: S => { S.flags.damiette = 2; S.force.ayyoub *= .92; noter(S, "La tour de la Chaîne est prise devant Damiette.", "bon"); return "Un jeune Liégeois est monté le premier, un Frison derrière lui avec un fléau à battre le blé. Al-Adil est mort en l'apprenant, dit-on. Son fils al-Kamil lui succède."; } },
      { l: "Tenir le camp et soigner les fiévreux", eff: { or: -50, cohesion: 4, prestige: 3 }, fx: S => { S.flags.damiette = 1; fievre(S, .3); return "Un homme sur six est mort cet hiver-là, les jambes noires, les gencives pourries. Personne ne savait pourquoi. On les a enterrés à la chaux, avec leurs noms quand on les connaissait."; } },
      { l: "Garder la Palestine pendant ce temps", eff: { rel: { jerusalem: 6 }, prestige: -4 }, fx: S => { S.flags.damiette = 1; } }],
  },
  offre19: {
    titre: "Jérusalem contre une ville", img: "sceau", statut: "avéré", codex: "offre19", quand: S => S.tour >= T(1219, 2) && S.flags.damiette && adv(S) && S.tour < T(1220, 2),
    texte: S => `Al-Kamil propose un marché. Que les Francs quittent l'Égypte, et il rend ${tient(S, "jer") ? "la Galilée entière et le Krak de Montréal" : "Jérusalem, Bethléem, Nazareth"}, avec trente ans de paix. Le roi Jean veut accepter. Le légat Pélage ne veut pas en entendre parler, et vos maréchaux non plus : sans les châteaux d'Outre-Jourdain, la Ville ne se défend pas.\n\nLe même automne, un petit frère italien en robe rapiécée a traversé les lignes pour aller parler au sultan. On l'a rendu vivant. Il s'appelle François, d'Assise.`,
    choix: S => [
      { l: "Accepter", si: S.prestige >= 40 || (S.rel.jerusalem || 0) >= 25, sinon: "Il faut 40 de prestige, ou 25 avec le roi, pour peser contre le légat", eff: { faveur: -12, prestige: 8, rel: { jerusalem: 14 } }, d: tient(S, "jer") ? "La Galilée est rendue" : "Jérusalem est rendue, sans ses châteaux", fx: S => { gagne(S, "jerusalem", ...(tient(S, "jer") ? ["gal", "nap"] : ["jer"])); S.prov.jer.inf = 66; S.flags.damiette = 9; delete S.croise; S.rel.treve_ayyoub = T(1228, 1); retenir(S, "ayyoub", 20, "Vous avez accepté sa paix", true); noter(S, "Paix de Damiette. Jérusalem est rendue aux Francs.", "bon"); return "Le légat a déchiré une copie. Le roi a signé l'autre. Dans l'histoire, on a refusé, et deux ans plus tard on n'avait plus rien."; } },
      { l: "Refuser, comme le légat", eff: { faveur: 8, prestige: 2 }, d: "Damiette tombe en novembre", fx: S => { S.flags.damiette = 3; if (S.prov.dmt.r === "ayyoub") changerMain(S, "dmt", "jerusalem"); ap(S, { or: 110 }); noter(S, "Damiette est prise. Il n'y restait presque personne de vivant.", "bon"); return "Le 5 novembre, une sentinelle a remarqué qu'il n'y avait plus personne sur une tour. On est entré. Il y avait des morts dans toutes les rues, et l'on n'a pas eu à se battre."; } },
      { l: "Demander en plus les châteaux du Jourdain", eff: { or: -30 }, d: "35 % de chances qu'il cède", fx: S => { if (rnd(S) < .35) { gagne(S, "jerusalem", "jer", "jeri"); S.prov.jer.inf = 46; S.flags.damiette = 9; delete S.croise; S.rel.treve_ayyoub = T(1228, 1); ap(S, { prestige: 14, cohesion: 6 }); noter(S, "Jérusalem et le Jourdain sont rendus contre Damiette.", "bon"); return "Il a gardé le silence trois jours, puis il a envoyé les clefs dans un panier de figues."; } S.flags.damiette = 3; if (S.prov.dmt.r === "ayyoub") changerMain(S, "dmt", "jerusalem"); return "Il a souri au mot « Jourdain » et rompu là. En novembre, Damiette est tombée toute seule, vidée par la faim."; } }],
  },
  nil21: {
    titre: "Le fleuve monte", img: "tempete", statut: "avéré", codex: "nil21", quand: S => S.tour >= T(1221, 1) && S.flags.damiette === 3 && S.tour < T(1222, 0) && adv(S),
    texte: S => `Le légat Pélage veut marcher sur Le Caire, en juillet, quand le Nil commence à monter. Le roi Jean, qui connaît le pays, a rejoint l'armée en pleurant. ${M(S)} aussi connaît le pays.\n\nEntre deux bras du fleuve, al-Kamil a gardé les écluses.`,
    choix: S => { const p = .22 + Math.min(.2, hommesOrient(S).ch / 700); return [
      { l: "Le dire en plein conseil, et rester à Damiette", eff: { faveur: -9, rel: { jerusalem: 8 }, prestige: 2 }, fx: S => { finDamiette(S); return "Pélage vous a traités de traîtres. Un mois plus tard, l'armée était debout dans l'eau jusqu'à la ceinture, et il négociait. On a rendu Damiette contre la vie sauve et huit ans de trêve."; } },
      { l: "Suivre l'armée", eff: { faveur: 5 }, d: pct(p) + " de passer", fx: S => { if (rnd(S) < p) { S.force.ayyoub *= .7; ap(S, { prestige: 18, or: 120 }); S.rel.treve_ayyoub = T(1228, 1); S.flags.damiette = 4; noter(S, "La Mansourah est prise. Al-Kamil demande la paix.", "bon"); return "Un canal était à sec. Vos turcoples l'ont trouvé avant lui. Dans l'histoire, l'armée s'est noyée dans la boue."; } tout(S, .4, .35); finDamiette(S); ap(S, { cohesion: -5 }); return "Il a ouvert les écluses de nuit. Au matin, le camp était une île. Il aurait pu nous laisser nous noyer. Il a envoyé du pain."; } },
      { l: "Suivre, avec dix jours de vivres sur des barges", eff: { or: -80 }, d: "Si l'eau monte, on reviendra", fx: S => { finDamiette(S); ap(S, { prestige: 5, cohesion: 3 }); return "Vos barges ont ramené les blessés de tout le monde. Damiette est rendue. On signe pour huit ans."; } }]; },
  },
  // ---------- Frédéric ----------
  frederic28: {
    titre: "L'empereur excommunié", img: "couronne", statut: "avéré", codex: "frederic", quand: S => S.tour >= T(1228, 2) && S.tour < T(1229, 0),
    texte: S => `Frédéric II a promis de venir pendant treize ans. Il débarque enfin, le 7 septembre, frappé d'excommunication. Il parle arabe, voyage avec des astrologues et une garde de Sarrasins de Lucera, et se dit roi de Jérusalem par sa femme, morte en couches à seize ans.\n\nLe pape interdit de lui obéir. L'empereur ordonne de marcher.`,
    choix: () => [
      { l: "Marcher à une journée derrière lui", eff: { faveur: 5, rel: { empire: -8 }, prestige: 2 }, d: "Ce qu'a fait le Temple", fx: () => "On marchait sur la côte, l'empereur devant, vous à une lieue, comme des gens qui suivent le même chemin par hasard. Il a fini par donner ses ordres « au nom de Dieu et de la chrétienté », sans dire le sien." },
      { l: "Obéir à l'empereur", eff: { faveur: -16, rel: { empire: 22, jerusalem: 6 }, cohesion: -4 } },
      { l: "Fermer nos portes", eff: { faveur: 10, rel: { empire: -24, jerusalem: -6 }, cohesion: 4 }, d: "Il voudra Château Pèlerin", fx: S => { S.flags.portesF = 1; } }],
  },
  jaffa29: {
    titre: "Un traité sans une goutte de sang", img: "sceau", statut: "avéré", codex: "jaffa29", quand: S => S.tour >= T(1229, 0) && S.tour < T(1230, 0) && adv(S) && S.vus.frederic28, avant: S => { if (!tient(S, "jer")) { changerMain(S, "jer", "jerusalem"); S.prov.jer.rav = 0; S.prov.jer.inf = 58; S.flags.jaffa29 = 1; noter(S, "Frédéric II obtient Jérusalem par traité.", "bon"); } else { gagne(S, "jerusalem", "gal"); } S.rel.treve_ayyoub = T(1239, 1); },
    texte: S => S.flags.jaffa29 ? `18 février 1229. Sans livrer bataille, l'empereur a obtenu Jérusalem. Les remparts ne seront pas relevés. L'esplanade reste aux musulmans, avec le Dôme et al-Aqsa. Al-Aqsa, c'est votre maison, celle dont vous portez le nom.\n\nDans le traité, un article précise que les châteaux du Temple et de l'Hôpital ne sont pas compris dans la paix.` : `18 février 1229. L'empereur a parlé d'algèbre et de fauconnerie avec l'envoyé du sultan pendant cinq mois. Il en sort une paix de dix ans et la Galilée. Jérusalem, que vous n'avez jamais perdue, est reconnue franque par écrit.\n\nUn article précise que les châteaux du Temple ne sont pas compris dans la paix.`,
    choix: S => [
      { l: "Dénoncer un marché honteux", eff: { faveur: 10, rel: { empire: -18 }, prestige: 2 }, fx: () => "Le patriarche a mis Jérusalem en interdit le jour où elle redevenait chrétienne. L'empereur s'est couronné lui-même, dans une église sans prêtre." },
      { l: "Prendre ce qui est donné", eff: { faveur: -8, rel: { empire: 14, jerusalem: 10 }, prestige: 4 }, d: "Une maison dans la Ville", fx: S => { maisonOffre(S, "jer", 1, 6, 12); } },
      { l: "Acheter discrètement une autre maison en ville", eff: { or: -50, cohesion: 3 }, fx: S => { maisonOffre(S, "jer", 1, 4, 8); } }],
  },
  adieu29: {
    titre: "Des tripes sur l'empereur", img: "siege", statut: "avéré", codex: "adieu29", quand: S => S.tour >= T(1229, 1) && S.tour < T(1230, 0) && S.vus.jaffa29,
    texte: S => `Frédéric soupçonne le Temple d'avoir écrit au sultan pour le faire enlever sur le chemin du Jourdain. Le sultan, amusé, lui aurait renvoyé la lettre. Il a mis des arbalétriers autour de votre maison d'Acre et fait fouetter des moines.\n\n1er mai, à l'aube. Il embarque en cachette. Dans la rue des Bouchers, on l'a reconnu.`,
    choix: () => [
      { l: "Regarder les bouchers faire", eff: { prestige: 4, rel: { empire: -14 }, cohesion: 5 }, fx: () => "Il a reçu des tripes et des morceaux de viande sur la tête jusqu'au port. Le lendemain, il saisissait vos biens de Sicile." },
      { l: "Escorter l'empereur jusqu'à sa galère", eff: { rel: { empire: 18, normands: 8 }, prestige: 2, faveur: -4 }, fx: () => "Il n'a rien dit. À bord, il a essuyé son manteau et vous a regardés longtemps." },
      { l: "Réclamer nos maisons de Sicile", eff: { rel: { empire: -6 }, oc: 40 }, d: "Rome appuiera" }],
  },
  // ---------- La Forbie ----------
  barons39: {
    titre: "Damas ou Le Caire", img: "sceau", statut: "avéré", codex: "barons39", quand: S => S.tour >= T(1239, 2) && S.tour < T(1241, 0) && adv(S), avant: S => { croise(S, "Thibaut de Champagne", 30, S.tour + 5); },
    texte: S => `Thibaut le Chansonnier, comte de Champagne et roi de Navarre, est arrivé avec mille chevaliers. Près de Gaza, une partie est partie de nuit piller une caravane, malgré l'avis de tous. On a dîné dans les dunes, sur des nappes. Personne n'est revenu.\n\nEn face, les héritiers de Saladin se déchirent. Damas offre des châteaux contre une alliance. Le Caire offre des prisonniers. L'Hôpital penche pour Le Caire.`,
    choix: S => [
      { l: "S'allier à Damas", eff: { accuse: "infideles", prestige: 5 }, d: "Safed et la Galilée sont rendus", fx: S => { gagne(S, "jerusalem", "gal"); S.flags.camp = "damas"; if (presentsR(S).includes("damas")) { S.rel.treve_damas = S.tour + 24; retenir(S, "damas", 22, "Vous avez choisi Damas", true); (S.ententes ||= []).push({ r: "damas", contre: "ayyoub", fin: S.tour + 24 }); } retenir(S, "ayyoub", -16, "Vous avez choisi Damas contre lui"); } },
      { l: "S'allier au Caire", eff: { ch: 6, se: 14, rel: { jerusalem: 4 } }, d: "Les captifs de Gaza reviennent. Ascalon est rendue", fx: S => { gagne(S, "jerusalem", "asc"); S.flags.camp = "caire"; retenir(S, "ayyoub", 24, "Vous avez signé avec lui en 1240", true); S.rel.treve_ayyoub = S.tour + 14; if (presentsR(S).includes("damas")) retenir(S, "damas", -14, "Vous avez choisi Le Caire"); } },
      { l: "Ne signer avec personne", eff: { cohesion: 4, faveur: 5, rel: { champagne: -6 } } }],
  },
  safed40: {
    titre: "Safed", img: "chateau", statut: "avéré", codex: "safed", quand: S => S.tour >= T(1240, 2) && S.tour < T(1243, 0) && tient(S, "gal"),
    texte: S => `L'évêque de Marseille est allé en pèlerinage à Damas. Partout, on lui a posé la même question : « Est-ce qu'on relève Safed ? » Il en a conclu qu'il fallait relever Safed.\n\nC'est une montagne au-dessus de la Galilée. ${M(S)} est au lit et n'a pas d'argent. L'évêque a posé la première pierre lui-même, avec dessus une coupe pleine de ses propres pièces.`,
    choix: S => [
      { l: "Le plus grand château du royaume", si: S.or.or >= 220, sinon: "Il faut 220 besants", eff: { or: -220, prestige: 12, renteOr: -3 }, d: "Un château en Galilée. Il nourrira deux cent soixante villages", fx: S => { maisonOffre(S, "gal", 3, 16, 40); S.prov.gal.inf = 12; S.flags.safed = S.tour; noter(S, "Le Temple relève Safed.", "bon"); } },
      { l: "Une tour, pour commencer", eff: { or: -90, prestige: 4 }, fx: S => { maisonOffre(S, "gal", 2, 8, 18); S.flags.safed = S.tour; } },
      { l: "Rendre sa coupe à l'évêque", eff: { faveur: -4, cohesion: 1 } }],
  },
  rues42: {
    titre: "Blanc contre noir", img: "epees", statut: "avéré", codex: "rues42", quand: S => S.tour >= T(1242, 0) && S.tour < T(1243, 1) && tient(S, "acr") && !!S.prov.acr.maison,
    texte: () => `À Acre, votre maison et celle de l'Hôpital sont à trois rues l'une de l'autre. L'Hôpital tient pour Le Caire et pour l'empereur, vous pour Damas et pour les barons. On ne se salue plus. Hier, des frères en noir n'ont pas pu sortir enterrer un des leurs, parce que des frères en blanc tenaient la porte.\n\nLes musulmans de passage regardent cela avec intérêt.`,
    choix: () => [
      { l: "Lever le blocus et porter le cercueil", eff: { prestige: 7, faveur: 5, cohesion: -4 }, fx: S => { S.flags.hopital3 = 1; return "Quatre Templiers et quatre Hospitaliers sous le même bois. Personne n'a chanté juste."; } },
      { l: "Tenir la rue", eff: { cohesion: 6, prestige: -5, accuse: "orgueil" }, d: "L'Hôpital s'en souviendra", fx: S => { S.flags.hopital3 = -1; } },
      { l: "Faire venir le patriarche", eff: { or: -30, faveur: 3 } }],
  },
  esplanade44: {
    titre: "La maison rendue", img: "jerusalem", statut: "avéré", codex: "esplanade", quand: S => S.tour >= T(1243, 3) && S.tour < T(1244, 1) && tient(S, "jer"),
    texte: S => `Les princes de Syrie ont tellement besoin de vous contre l'Égypte qu'ils ont cédé l'esplanade. Pour la première fois depuis 1187, des Templiers disent l'office dans al-Aqsa. ${M(S)} l'a écrit à l'Occident : on relève les murs, tout est possible.\n\nUn vieux frère a retrouvé, sous l'enduit, le trou où l'on accrochait la lampe.`,
    choix: () => [
      { l: "Y remettre une garnison", eff: { or: -60, prestige: 9, cohesion: 8 }, fx: S => { maisonOffre(S, "jer", 2, 10, 24); } },
      { l: "Partager le lieu avec les gens de la mosquée", eff: { prestige: 5, faveur: -8, accuse: "infideles" }, fx: S => { for (const r of presentsR(S)) retenir(S, r, 10, "Vous avez laissé prier à al-Aqsa"); } },
      { l: "Une messe, et retour à Acre", eff: { cohesion: 4 }, d: "La ville n'a plus de remparts" }],
  },
  khwarezm44: {
    titre: "Les cavaliers sans patrie", img: "flamme", statut: "avéré", codex: "khwarezm", quand: S => S.tour >= T(1244, 1) && S.tour < T(1245, 0) && tient(S, "jer") && adv(S),
    texte: S => `Les Mongols ont détruit leur royaume, là-bas, vers la mer d'Aral. Depuis vingt ans, dix mille Khwarezmiens errent avec leurs femmes et leurs chevaux et se louent à qui les nourrit. ${sult(S)} les a appelés.\n\nIls ont évité Damas, brûlé Tibériade, et les voilà devant Jérusalem, dont les murs sont restés par terre.`,
    choix: S => { const p = Math.min(.75, .06 + garn(S, "jer") / 110 + (100 - S.prov.jer.inf) / 400); return [
      { l: "Tenir la citadelle", d: pct(p), fx: S => { if (rnd(S) < p) { S.prov.jer.rav = 4; ap(S, { prestige: 16, cohesion: 8, ch: -4 }); noter(S, "Jérusalem tient contre les Khwarezmiens.", "bon"); return "Ils ne savent pas prendre une ville qui se défend. Ils ont tout brûlé autour et sont partis vers Gaza. Dans l'histoire, la Ville sainte est tombée ce mois-là, et aucune armée chrétienne n'y est rentrée avant 1917."; } chuteJer(S); ap(S, { ch: -5, se: -10 }); return "Le 23 août, la citadelle s'est rendue. Au Saint-Sépulcre, ils ont ouvert les tombeaux des rois. Aucune armée chrétienne n'y rentrera avant 1917."; } },
      { l: "Escorter les habitants jusqu'à Jaffa", eff: { ch: -3, se: -6, prestige: 5, cohesion: 3 }, d: "La ville est perdue", fx: S => { chuteJer(S); return "Six mille sont partis. En chemin, on a vu flotter des bannières franques sur les tours, et beaucoup ont fait demi-tour. C'était une ruse. Trois cents sont arrivés à Jaffa."; } },
      { l: "Payer leurs chefs", si: S.or.or >= 200, sinon: "Il faut 200 besants", eff: { or: -200 }, d: "Une chance sur deux", fx: S => { if (rnd(S) < .5) { ap(S, { prestige: 4 }); return "Ils ont compté l'or sur une selle, deux fois, et repris la route du sud."; } chuteJer(S); return "Ils ont compté l'or sur une selle, deux fois, puis ils ont pris la ville."; } }]; },
  },
  forbie44: {
    titre: "Les sables de La Forbie", img: "epees", statut: "avéré", codex: "forbie", quand: S => S.tour >= T(1244, 2) && S.tour < T(1245, 1) && adv(S) && tient(S, "acr"),
    texte: S => `La plus grande armée franque depuis Hattin. À côté d'elle, sous d'autres bannières, les hommes de Damas, de Homs et de Kerak : des musulmans alliés de la croix contre d'autres musulmans. En face, l'Égypte et ses Khwarezmiens.\n\n17 octobre 1244, au nord-est de Gaza. L'émir de Homs conseille de rester derrière les chariots et d'attendre qu'ils s'en aillent. Gautier de Brienne veut attaquer.`,
    choix: S => [
      { l: "Suivre Brienne", eff: { rel: { jerusalem: 8 } }, d: H, fx: S => combat(S, "forbie", { ratio: 1.6 }) },
      { l: "Soutenir l'émir de Homs", d: "Environ 55 % de chances de convaincre", fx: S => { if (rnd(S) < .55) { S.force.ayyoub *= .84; ap(S, { prestige: 9, cohesion: 5, faveur: -3 }); S.flags.forbie = "evitee"; noter(S, "À La Forbie, l'armée est restée derrière ses chariots. Les Khwarezmiens se dispersent.", "bon"); return "Trois jours sans eau de leur côté, des puits du vôtre. Le quatrième, il n'y avait plus personne dans les dunes. Dans l'histoire, on a chargé, et il est rentré trente-trois Templiers."; } combat(S, "forbie", { ratio: 1.6 }); return "On a voté. On a crié. Le patriarche a donné tort à l'infidèle. On charge."; } },
      { l: "Garder la moitié du couvent à Acre", eff: { rel: { jerusalem: -12 }, prestige: -7, cohesion: -2, ch: -10, se: -14 }, d: "Désastre sans vous, ou presque", fx: S => { S.force.jerusalem *= .6; S.flags.forbie = "perdue"; noter(S, "Désastre de La Forbie.", "mauvais"); } }],
  },
  // ---------- Saint Louis ----------
  louis48: {
    titre: "Le roi qui a juré", img: "cour", statut: "avéré", codex: "louis48", quand: S => S.tour >= T(1248, 2) && S.tour < T(1249, 1), avant: S => { S.rel.roi = borneR((S.rel.roi || 0) + 4); },
    texte: S => `Louis de France passe l'hiver à Chypre avec sa femme, ses frères, vingt mille hommes et des montagnes de blé. Il a mis quatre ans à préparer cette croisade. Il ne veut qu'une chose : l'Égypte.\n\nUn émir du sultan, ami de la maison, vous a écrit : peut-être pourrait-on s'entendre. Vous avez transmis la lettre au roi.`,
    choix: () => [
      { l: "Insister : on n'écoute jamais trop", eff: { rel: { roi: -14 }, faveur: -3 }, d: "Il vous interdira d'écrire au sultan", fx: S => { retenir(S, "ayyoub", 12, "Vous avez voulu parler avant la guerre"); return "Le roi a blêmi. Pas une lettre de plus sans sa permission, à qui que ce soit. On murmure que le Maître et le sultan se sont fait saigner dans la même coupe."; } },
      { l: "Obéir et armer nos galères", eff: { or: -60, rel: { roi: 16 }, prestige: 3 } },
      { l: "Lui avancer l'argent des navires", eff: { oc: -120, rel: { roi: 22 }, renteOc: 6 }, d: "Ses trésoriers sont déjà chez nous, à Paris" }],
  },
  damiette49: {
    titre: "Une ville vide", img: "nef", statut: "avéré", codex: "damiette49", quand: S => S.tour >= T(1249, 1) && S.tour < T(1249, 3) && adv(S) && S.prov.dmt.r === "ayyoub", avant: S => { croise(S, "Louis IX", 92, T(1250, 1)); delete S.rel.treve_ayyoub; changerMain(S, "dmt", "jerusalem"); S.prov.dmt.rav = 0; S.flags.damiette49 = 1; noter(S, "Louis IX prend Damiette.", "bon"); },
    texte: S => `5 juin 1249. Le roi a sauté dans l'eau jusqu'aux aisselles, l'écu au cou. Les Égyptiens ont eu si peur que, la nuit, ils ont quitté Damiette en oubliant de couper le pont. ${sult(S)}, mourant, a fait pendre cinquante de ses officiers.\n\nIl faut choisir : Alexandrie, ou Le Caire. Le comte d'Artois veut tuer le serpent à la tête.`,
    choix: () => [
      { l: "Le Caire", eff: { rel: { roi: 8 } }, d: "Il faudra passer le Nil devant la Mansourah", fx: S => { S.flags.nil = "caire"; } },
      { l: "Alexandrie, un port et du pain", si: true, eff: { rel: { roi: -6 }, prestige: 2 }, d: "35 % de chances de convaincre", fx: S => { if (rnd(S) < .35) { S.flags.nil = "alex"; if (!tient(S, "ale2")) changerMain(S, "ale2", "jerusalem"); ap(S, { prestige: 14, or: 150 }); S.force.ayyoub *= .82; noter(S, "Alexandrie est prise. Le Caire demande la paix.", "bon"); return "La flotte a surpris le port un matin de brume. L'Égypte sans ses ports ne tient pas un an. Dans l'histoire, on a choisi l'autre route."; } S.flags.nil = "caire"; return "Artois a eu le dernier mot. Il l'a toujours."; } },
      { l: "Échanger Damiette contre Jérusalem, tout de suite", eff: { rel: { roi: -18 }, prestige: 3 }, d: "Le roi refusera sans doute", fx: S => { if (rnd(S) < .18) { gagne(S, "jerusalem", "jer", "gal", "asc"); S.flags.nil = "paix"; S.flags.jaffa29 = 1; if (S.prov.dmt.r === "jerusalem") changerMain(S, "dmt", "ayyoub"); S.rel.treve_ayyoub = T(1260); delete S.croise; ap(S, { faveur: 8 }); noter(S, "Damiette est échangée contre Jérusalem.", "bon"); return "La reine a parlé la première. Le roi a prié toute la nuit et il a dit oui. Personne n'en revenait, vous moins que les autres."; } S.flags.nil = "caire"; return "Le roi n'a pas élevé la voix. Il a dit qu'il n'était pas venu en marchand."; } }],
  },
  mansourah: {
    titre: "Le gué de la Mansourah", img: "epees", statut: "avéré", codex: "mansourah", quand: S => S.tour >= T(1249, 3) && S.flags.nil === "caire" && S.tour < T(1250, 2) && adv(S),
    texte: S => `8 février 1250. Un Bédouin a montré un gué. Le Temple passe le premier, puis Robert d'Artois, frère du roi. L'ordre est clair : attendre toute l'armée.\n\nLe camp ennemi dormait. Artois l'a traversé, et maintenant il regarde la ville, ses portes ouvertes. ${M(S)} prend son cheval à la bride et lui dit de ne pas entrer. Il répond que les Templiers ont toujours aimé faire durer la guerre.`,
    choix: S => [
      { l: "Le suivre. On n'abandonne pas un fils de France", eff: { rel: { roi: 14 } }, d: H, fx: S => combat(S, "mansourah", { ratio: 1.6 }) },
      { l: "Tenir le gué et le laisser entrer seul", eff: { rel: { roi: -30 }, cohesion: 2, accuse: "abandon" }, d: "Le couvent est sauf", fx: S => { S.flags.mansourah = "gue"; S.force.ayyoub *= .95; noter(S, "Robert d'Artois meurt dans la Mansourah.", "mauvais"); return "On a entendu les portes se fermer. Des poutres tombaient des toits. Il a tenu une maison toute la matinée. Le roi vous a demandé, le soir, si son frère était mort. Vous lui avez répondu qu'il était au paradis."; } },
      { l: "Lui arracher ses rênes", si: chefGuerre(S) ? val(chefGuerre(S), "D") >= 6 || S.prestige >= 60 : false, sinon: "Il faut un chef éloquent (6), ou 60 de prestige", d: "Une chance sur deux", eff: { rel: { roi: -4 } }, fx: S => { if (rnd(S) < .5) { S.flags.mansourah = "attendu"; S.force.ayyoub *= .72; ap(S, { prestige: 16, rel: { roi: 24 }, cohesion: 6 }); noter(S, "Artois a attendu. L'armée entière passe le gué.", "bon"); return "Il a levé sa masse sur vous. Puis il a regardé derrière lui, il a vu la bannière de son frère au milieu du fleuve, et il l'a baissée. Le soir, la Mansourah brûlait. Dans l'histoire, deux cent quatre-vingts Templiers sont morts dans ses ruelles."; } combat(S, "mansourah", { ratio: 1.6 }); return "Les rênes ont cassé. Il est déjà sous la porte, et l'honneur vous tire derrière lui."; } }],
  },
  rancon50: {
    titre: "La hache de Joinville", img: "tresor", statut: "avéré", codex: "rancon50", quand: S => S.tour >= T(1250, 0) && S.flags.damiette49 && ["perdue", "gue", "gagnee"].includes(S.flags.mansourah) && S.tour < T(1251, 0), avant: S => { if (S.prov.dmt.r === "jerusalem") { changerMain(S, "dmt", "ayyoub"); } S.rel.treve_ayyoub = Math.max(S.rel.treve_ayyoub || 0, T(1255)); S.flags.louis = 1; },
    texte: S => `La retraite, la dysenterie, le roi pris dans une maison de village, si malade qu'on a dû couper le fond de ses braies. Puis les mamelouks ont tué leur propre sultan, sous ses yeux.\n\nLa rançon est fixée. On la pèse depuis deux jours. Il manque trente mille livres. L'or des dépôts est sur votre galère. Le commandeur rappelle à Joinville qu'on a juré de ne le rendre qu'à ceux qui l'ont confié. Joinville demande une hache et dit que ce sera la clef du roi.`,
    choix: () => [
      { l: "« Prenez. Nous dirons que vous nous avez forcés »", eff: { or: -90, rel: { roi: 26 }, prestige: 5 }, d: "Le mot du maréchal, dans l'histoire", fx: () => "Le maréchal a tendu les clefs avant le premier coup. L'honneur du serment est sauf, celui du roi aussi, et Joinville a emporté le coffre d'un sergent nommé Nicolas de Choisy, qui n'avait rien demandé." },
      { l: "Un dépôt est un dépôt", eff: { rel: { roi: -26 }, renteOc: 5, accuse: "coffres" }, fx: () => "Il a fallu qu'il lève la hache pour de bon. À Paris, les clients ont trouvé que c'était une excellente maison." },
      { l: "Offrir la somme, au nom de l'Ordre", eff: { or: -160, rel: { roi: 36 }, cohesion: 4, prestige: 8 } }],
  },
  jouy52: {
    titre: "Pieds nus devant le roi", img: "cour", statut: "avéré", codex: "jouy52", quand: S => S.tour >= T(1252, 0) && S.flags.louis && S.tour < T(1253, 0),
    texte: S => `Louis est resté à Acre. Il relève les murs de toute la côte, une hotte sur le dos. Il décide aussi avec qui l'on traite. Or votre maréchal vient de rentrer de Damas, avec un accord sur des terres, signé sans le lui dire.\n\nLe roi fait relever les pans de sa tente pour que toute l'armée voie. Il veut que le Temple vienne déchaussé, que le Maître rende le traité à l'envoyé, et que le maréchal soit banni.`,
    choix: S => [
      { l: "Y aller, pieds nus", eff: { rel: { roi: 18 }, cohesion: -9, prestige: -3 }, d: "Le maréchal est banni", fx: S => { const f = officier(S, "marechal"); if (f && f.id !== S.maitre) { libererPoste(S, f.id); f.lieu = "oc"; f.loy -= 12; } return "Sable chaud, silence. Le Maître a tendu le bord de son manteau au roi, qui l'a pris. La reine a demandé grâce pour le maréchal. Le roi l'a refusée."; } },
      { l: "Le Temple n'obéit qu'au pape", eff: { rel: { roi: -30 }, cohesion: 9, faveur: -3, accuse: "orgueil" } },
      { l: "Un seul ira, le Maître", eff: { rel: { roi: 6 }, cohesion: 2, prestige: 2 }, fx: () => "Il a marché seul, les pieds dans la braise du sable. Le roi a regardé longtemps, puis il a fait baisser les tentures." }],
  },
  // ---------- Mongols et mamelouks ----------
  sabas56: {
    titre: "Une église, deux républiques", img: "siege", statut: "avéré", codex: "sabas", quand: S => S.tour >= T(1256, 1) && S.tour < T(1258, 0) && tient(S, "acr"),
    texte: S => `Entre le quartier de Gênes et celui de Venise, il y a un monastère, Saint-Sabas, et chacun dit l'avoir acheté. Pour ce mur mitoyen, on se bombarde à travers les rues d'Acre avec des machines de siège. Vingt mille morts en deux ans, dira un chroniqueur.\n\nL'Hôpital est avec Gênes. Venise vous fait savoir qu'elle a toujours aimé le Temple.`,
    choix: () => [
      { l: "Prendre le parti de Venise", eff: { or: 60, rel: { jerusalem: -4 }, prestige: -4 }, d: "Ce qu'a fait le Temple", fx: S => { S.flags.sabas = "venise"; S.force.jerusalem -= 6; S.prov.acr.rav = 3; } },
      { l: "S'interposer entre les rues", eff: { ch: -4, se: -8, prestige: 9, faveur: 6 }, fx: S => { S.flags.sabas = "paix"; return "Une ligne de manteaux blancs entre deux barricades, trois jours. Les boulets passaient au-dessus. Puis quelqu'un, d'un côté, a eu honte."; } },
      { l: "Aller loger ailleurs jusqu'à la fin", eff: { cohesion: 2 }, d: "Chez les lépreux de Saint-Lazare, hors des murs", fx: S => { S.flags.sabas = "loin"; S.force.jerusalem -= 9; S.prov.acr.rav = 4; } }],
  },
  mongols60: {
    titre: "Ils ont pris Alep", img: "bataille", statut: "avéré", codex: "mongols", quand: S => S.tour >= T(1260, 0) && S.tour < T(1260, 2), avant: S => { for (const i in S.prov) if (["alep", "damas"].includes(S.prov[i].r)) S.prov[i].r = "mossoul"; S.force.mossoul = 150; S.rel.treve_mossoul = T(1262); noter(S, "Les Mongols prennent Alep, puis Damas.", "mauvais"); },
    texte: S => `Bagdad n'existe plus. Alep est tombée en six jours, Damas a ouvert ses portes. Hülegü, petit-fils de Gengis Khan, a des chevaux à perte de vue et une épouse chrétienne. Antioche et l'Arménie se sont soumises. ${tient(S, "ant") ? "Bohémond marche dans son cortège." : ""}\n\nThomas Bérard, à Acre, a écrit au roi d'Angleterre : sans secours, « une horrible destruction s'abattra bientôt sur le monde ». Le sultan du Caire, lui, demande le passage pour aller les combattre.`,
    choix: () => [
      { l: "Laisser passer les mamelouks", eff: { rel: { jerusalem: 6 }, accuse: "infideles" }, d: "Ce qu'a fait Acre. Ni alliés ni ennemis", fx: S => { S.flags.jalout = "passage"; retenir(S, "ayyoub", 20, "Vous avez laissé passer son armée en 1260", true); } },
      { l: "S'allier aux Mongols contre Le Caire", eff: { faveur: -6, prestige: 2, ch: -6 }, d: "Une chance sur trois", fx: S => { S.flags.jalout = "mongols"; } },
      { l: "Fermer les portes et regarder", eff: { cohesion: 3 }, fx: S => { S.flags.jalout = "murs"; } }],
  },
  sidonfeu: {
    titre: "Fumée sur Sidon", img: "flamme", statut: "avéré", codex: "sidonfeu", quand: S => S.tour >= T(1260, 1) && S.tour < T(1260, 3) && S.vus.mongols60 && S.flags.jalout !== "mongols" && tient(S, "sid"),
    texte: () => `Julien de Sidon s'ennuyait. Il est monté piller la Bekaa, qui est aux Mongols depuis ce printemps. Le neveu de Kitbuqa est venu demander des comptes avec quelques hommes. Julien les a tués.\n\nKitbuqa arrive avec les autres. Sidon n'a que des murs à demi relevés, et deux châteaux, l'un sur la colline, l'autre dans la mer.`,
    choix: S => [
      { l: "Tenir la chaussée pendant que la ville passe", d: H, fx: S => combat(S, "sidon", { ratio: 1.5 }) },
      { l: "Envoyer à Kitbuqa de l'or et des excuses", si: S.or.or >= 90, sinon: "Il faut 90 besants", eff: { or: -90, faveur: -3 }, d: "Une chance sur deux", fx: S => { if (rnd(S) < .5) { S.flags.sidonfeu = "payee"; noter(S, "Sidon est épargnée contre de l'or.", "bon"); return "Il a compté l'or, puis il a regardé la mer un long moment. « Dites à votre ami de rester chez lui. » Dans l'histoire, personne n'a proposé, et la ville a brûlé."; } S.prov.sid.rav = 5; S.flags.sidonfeu = "perdue"; noter(S, "Les Mongols de Kitbuqa brûlent Sidon.", "mauvais"); return "Il a pris l'or. Ensuite il a brûlé la ville."; } },
      { l: "C'est l'affaire de Julien", eff: { prestige: -5, rel: { jerusalem: -8 } }, fx: S => { S.prov.sid.rav = 5; S.flags.sidonfeu = "perdue"; noter(S, "Les Mongols de Kitbuqa brûlent Sidon.", "mauvais"); return "Ceux qui ont pu courir jusqu'aux châteaux ont vécu. Vos frères ont regardé la fumée depuis la route de Tyr."; } }],
  },
  jalout60: {
    titre: "La source de Goliath", img: "bataille", statut: "avéré", codex: "jalout", quand: S => S.tour >= T(1260, 2) && S.vus.mongols60 && S.tour < T(1261, 2) && adv(S), avant: jalout,
    texte: S => S.flags.jalout === "victoire" ? `3 septembre 1260, à Aïn Jalout, en Galilée. Vos chevaliers ont pris les mamelouks par le flanc au moment où ils feignaient de fuir. Pour la première fois, Le Caire est sans armée. Les Mongols, eux, ont déjà tourné bride : leur grand khan est mort et l'on se dispute l'empire.\n\nDans l'histoire, les mamelouks ont gagné ce jour-là, et la suite vous a coûté un siècle.` : `3 septembre 1260, à Aïn Jalout, en Galilée. Un émir nommé Baybars a fui devant les Mongols jusqu'au fond de la vallée. Toute l'armée du Caire attendait sur les collines. Personne, nulle part, n'avait encore arrêté ces cavaliers.\n\nSur le chemin du retour, Baybars a tué son sultan pendant une chasse au lièvre. Il est né dans la steppe, on l'a vendu sur un marché, il a un œil voilé de blanc. Il est sultan.`,
    choix: S => [
      { l: "Lui envoyer un présent avant tout le monde", eff: { or: -50 }, fx: S => { retenir(S, "ayyoub", 14, "Votre présent est arrivé le premier"); } },
      { l: "Réclamer les captifs qu'il avait promis", eff: { prestige: 4 }, d: "Il répondra", fx: S => { retenir(S, "ayyoub", -10, "Vous avez réclamé vos captifs"); return "« Nous avons vos hommes dans nos carrières, et vous les nôtres dans vos ateliers. Vous êtes riches de notre travail. Nous n'avons besoin de rien. »"; } },
      { l: "Ne pas perdre une minute : relever les murs", eff: { or: -90, prestige: 2 }, fx: S => { for (const i of maisons(S, estOr)) { S.prov[i].inf = Math.max(8, (S.prov[i].inf || 40) - 10); S.prov[i].maison.se += 5; } } }],
  },
  sidon60: {
    titre: "Un seigneur joueur", img: "tresor", statut: "avéré", codex: "sidon", quand: S => S.tour >= T(1260, 3) && S.tour < T(1262, 0) && tient(S, "sid") && !(S.prov.sid.maison?.niv >= 3),
    texte: () => `Julien de Sidon est grand, beau, brave et ruiné. Il a perdu aux dés de quoi armer cent chevaliers. Puis il a eu l'idée de piller une vallée tenue par les Mongols, qui sont venus brûler sa ville.\n\nIl vend tout : Sidon, son château de la mer, et Beaufort, sur sa falaise.`,
    choix: S => [
      { l: "Acheter Sidon et Beaufort", si: S.or.or >= 200, sinon: "Il faut 200 besants", eff: { or: -200, prestige: 6, rel: { jerusalem: -8 } }, d: "Un château, et la seigneurie au Temple", fx: S => { S.prov.sid.r = "temple"; maisonOffre(S, "sid", 3, 12, 30); noter(S, "Le Temple achète Sidon et Beaufort.", "bon"); } },
      { l: "Beaufort seulement", eff: { or: -100, prestige: 3 }, fx: S => { maisonOffre(S, "sid", 2, 8, 18); } },
      { l: "Il a perdu ? Qu'il apprenne", eff: { cohesion: 2, rel: { jerusalem: -4 } } }],
  },
  cesaree65: {
    titre: "Il a dit qu'il chassait le lion", img: "siege", statut: "avéré", codex: "baybars", quand: S => S.tour >= T(1265, 0) && S.tour < T(1266, 0) && adv(S) && tient(S, "ces"), avant: S => { delete S.rel.treve_ayyoub; assaut(S, "ces", 1.0); },
    texte: S => `${sult(S)} campait près d'Arsouf pour chasser. Les lions, disait-il. Un matin, ses machines étaient devant Césarée. Il était sur le mur le premier jour, à découvert, pour montrer où viser.\n\n${S.prov.ces.maison?.niv >= 3 ? "Château Pèlerin est à trois lieues. Vos hommes voient la fumée." : "La ville a une semaine de vivres."} L'attaque sera résolue à la fin de la saison : envoyez du secours si vous le pouvez.`,
    choix: () => [
      { l: "Sortir de nuit brûler ses pierrières", eff: { ch: -4, se: -6 }, d: "Son armée arrive amoindrie", fx: S => { const m = S.menaces.find(m => m.cible === "ces"); if (m) m.force = Math.round(m.force * .82); } },
      { l: "Évacuer les familles par la mer", eff: { or: -40, prestige: 5 } },
      { l: "Offrir de payer, comme d'habitude", eff: { or: -70 }, d: "Il prendra l'or. Pour le reste, on verra", fx: S => { const m = S.menaces.find(m => m.cible === "ces"); if (m && rnd(S) < .25) { S.menaces = S.menaces.filter(x => x !== m); return "Il a pris l'or et il est allé chasser plus loin. Pour cette fois."; } return "Il a pris l'or, remercié, et fait avancer les machines."; } }],
  },
  safed66: {
    titre: "Safed ne tombe pas", img: "chateau", statut: "avéré", codex: "safed66", quand: S => S.tour >= T(1266, 1) && S.tour < T(1267, 0) && adv(S) && tient(S, "gal") && S.prov.gal.maison?.niv >= 2,
    texte: S => `Trois assauts en juillet, trois échecs. ${sult(S)} a fait mettre ses propres émirs aux fers. Alors il a fait crier au pied du mur que les Syriens de la garnison auraient la vie sauve s'ils partaient. Ils sont partis.\n\nIl reste vos frères et un sergent, Léon le Casalier, qui parle arabe et propose d'aller négocier.`,
    choix: () => [
      { l: "N'envoyer personne, et tenir", d: H, fx: S => combat(S, "safed", { ratio: 1.45 }) },
      { l: "Envoyer Léon", eff: {}, d: "Il promet un sauf-conduit", fx: S => { S.flags.safed66 = "trahi"; ap(S, { ch: -14, se: -24, cohesion: -9, prestige: 4 }); perd(S, "gal"); noter(S, "Safed se rend sur une promesse. La garnison est décapitée.", "mauvais"); return "Le sultan avait dit à Léon qu'un autre homme jouerait son rôle pour jurer. Léon a eu le choix entre se taire et mourir. Il s'est tu.\n\nLes frères sont sortis en rang. On les a tués le lendemain, un par un, sur une colline. On leur avait proposé de vivre s'ils reniaient leur foi. Presque aucun n'a accepté, dit-on."; } },
      { l: "Sortir tous, une nuit sans lune", eff: { ch: -7, se: -20, cohesion: -2 }, d: "Le château est perdu, une partie des hommes passera", fx: S => { perd(S, "gal"); noter(S, "Safed est abandonné de nuit.", "mauvais"); } }],
  },
  antioche68: {
    titre: "La lettre à Bohémond", img: "flamme", statut: "avéré", codex: "antioche68", quand: S => S.tour >= T(1268, 0) && S.tour < T(1269, 0) && adv(S) && (tient(S, "ant") || tient(S, "jaf")), avant: S => { delete S.rel.treve_ayyoub; assaut(S, "jaf", .72); assaut(S, "ant", 1.05); },
    texte: S => `Jaffa et Antioche dans la même saison. ${sult(S)} avance si vite que ses lettres arrivent après lui.\n\nAu nord, votre petit château de Bagras n'a plus de vivres. Un frère a volé les clefs et les a portées au sultan. Le commandeur demande la permission de partir avant qu'on ne la lui refuse.`,
    choix: S => [
      { l: "Abandonner Bagras, renforcer Antioche", eff: { se: 6, cohesion: -3 }, fx: S => { if (S.prov.ama.maison) { if (S.prov.ant.maison) { S.prov.ant.maison.ch += S.prov.ama.maison.ch; S.prov.ant.maison.se += S.prov.ama.maison.se; } S.prov.ama.maison = null; } perd(S, "ama"); return "Ils ont brisé ce qu'ils ont pu et oublié les moulins. Dans l'histoire, on leur a infligé un an et un jour de pénitence, pour avoir eu raison trop tôt."; } },
      { l: "Tenir partout", eff: { cohesion: 4 } },
      { l: "Tout le couvent à Antioche", eff: { rel: { antioche: 16 } }, d: "La côte est découverte", fx: S => { const m = S.menaces.find(m => m.cible === "ant"); if (m) m.force = Math.round(m.force * .88); const j = S.menaces.find(m => m.cible === "jaf"); if (j) j.force = Math.round(j.force * 1.12); } }],
  },
  crac71: {
    titre: "Une lettre trop bien écrite", img: "chateau", statut: "avéré", codex: "crac71", quand: S => S.tour >= T(1271, 0) && S.tour < T(1272, 0) && adv(S) && tient(S, "cra"), avant: S => { S.force.ayyoub = Math.max(S.force.ayyoub, 110); },
    texte: S => `Saint Louis est mort devant Tunis l'été dernier. ${sult(S)} n'a plus personne à craindre. Il a pris votre Chastel Blanc en février : la garnison s'est retirée à Tortose sur ordre. Le voici devant le Crac, avec la moitié de la Syrie.\n\nUne lettre est arrivée au château, scellée, signée du maître de l'Hôpital : rendez-vous. Le secrétaire qui l'a lue trouve le latin trop bon.`,
    choix: S => [
      { l: "Prévenir le Crac que la lettre est fausse", d: "Il faudra se battre", eff: { prestige: 4, faveur: 3 }, fx: S => { assaut(S, "cra", .82); return "Un pigeon est passé. L'attaque sera résolue à la fin de la saison."; } },
      { l: "Laisser l'Hôpital se rendre", eff: { cohesion: 2 }, d: "Le Crac est perdu, les hommes sont saufs", fx: S => { perd(S, "cra"); noter(S, "Le Crac se rend sur une fausse lettre.", "mauvais"); return "Ils savaient, sans doute. Une fausse lettre est une raison honorable de vivre."; } },
      { l: "Traiter pour Tortose seule", eff: { or: -60, prestige: -5, rel: { tripoli: -10 } }, d: "Trêve pour vos terres, moitié du pays cédée", fx: S => { perd(S, "cra"); if (S.prov.tor.r !== "ayyoub") S.prov.tor.inf = 18; retenir(S, "ayyoub", 10, "Vous avez traité pour Tortose"); } }],
  },
  edouard72: {
    titre: "Le poignard et le prince", img: "cour", statut: "avéré", codex: "edouard", quand: S => S.tour >= T(1272, 0) && S.tour < T(1273, 0), avant: S => { if (adv(S)) S.rel.treve_ayyoub = T(1284, 3); },
    texte: S => `Édouard d'Angleterre est venu avec mille hommes et l'idée qu'il en faudrait cent fois plus. Il a tout de même obtenu une trêve : dix ans, dix mois, dix jours.\n\nLe 17 juin, un homme qu'il croyait son espion l'a frappé dans sa chambre avec une lame empoisonnée. Le prince l'a tué à coups de tabouret. On dit que sa femme a sucé la plaie. On dit aussi que c'est le Temple qui a envoyé le chirurgien, et une pierre contre les poisons.`,
    choix: () => [
      { l: "Envoyer le chirurgien", eff: { rel: { angleterre: 22 }, prestige: 3 }, d: "Il sera roi avant la fin de l'année" },
      { l: "Envoyer la pierre et la facture", eff: { or: 30, rel: { angleterre: 6 } } },
      { l: "Chercher qui a payé l'assassin", eff: { or: -30, prestige: 3 }, fx: S => { if (adv(S)) retenir(S, "ayyoub", -8, "Vous avez dit tout haut qui avait payé"); return "Tout le monde sait. Personne ne le dira, la trêve est trop bonne."; } }],
  },
  lyon74: {
    titre: "Un seul ordre ?", img: "concile", statut: "avéré", codex: "lyon74", quand: S => S.tour >= T(1274, 1) && S.tour < T(1275, 1),
    texte: S => `Le concile de Lyon cherche pourquoi l'on perd. Les uns accusent les rois, les autres les péchés. Une idée fait son chemin, si simple que tout le monde s'étonne de ne pas l'avoir eue plus tôt : fondre le Temple et l'Hôpital en un seul ordre, avec un seul trésor.\n\n${M(S)} est assis au premier rang. Le vieux roi Jacques d'Aragon${S.flags.jacques ? ", l'enfant de Monzón, vous cherche des yeux." : " se tourne vers vous."}`,
    choix: S => [
      { l: "Expliquer pourquoi c'est impossible", eff: { cohesion: 6, faveur: -4, prestige: 2 }, d: "L'idée reviendra, en 1291, puis en 1306" },
      { l: "Proposer une garnison permanente payée par l'Église", eff: { faveur: 7, oc: 80, renteOr: 5 }, fx: () => "Cinq cents hommes de métier à Acre toute l'année, plutôt qu'une croisade tous les vingt ans. Les évêques ont hoché la tête. Ils ont payé trois ans." },
      { l: "Accepter d'en parler", eff: { faveur: 12, cohesion: -12 }, d: "Vos frères vous en voudront", fx: S => { S.flags.union = 1; } }],
  },
  anjou77: {
    titre: "Une couronne d'occasion", img: "couronne", statut: "avéré", codex: "anjou77", quand: S => S.tour >= T(1277, 2) && S.tour < T(1279, 0) && tient(S, "acr"),
    texte: S => `Marie d'Antioche avait des droits sur la couronne de Jérusalem. Elle les a vendus à Charles d'Anjou, frère de Saint Louis et roi de Sicile, contre une rente. Son homme vient de débarquer à Acre avec des lettres scellées et quelques galères.\n\nLe roi de Chypre pense que la couronne est à lui. Guillaume de Beaujeu, dans l'histoire, était cousin des Capétiens.`,
    choix: () => [
      { l: "Ouvrir la citadelle à Charles d'Anjou", eff: { rel: { roi: 14, normands: 18, chypre: -26, jerusalem: -10 }, accuse: "couronne" }, d: "Ce qu'a fait le Temple", fx: S => { S.flags.couronne77 = "anjou"; return "Le roi de Chypre a brûlé vos maisons de Limassol. Cinq ans plus tard, un soir de vêpres à Palerme, Charles a tout perdu, et vous étiez du mauvais côté."; } },
      { l: "Rester fidèles au roi de Chypre", eff: { rel: { chypre: 20, jerusalem: 12, roi: -8 } }, fx: S => { S.flags.couronne77 = "chypre"; } },
      { l: "Tenir la citadelle au nom de personne", eff: { prestige: 4, cohesion: 3, accuse: "orgueil" } }],
  },
  // ---------- la fin ----------
  lattaquie87: {
    titre: "Un tremblement de terre et un sultan", img: "siege", statut: "avéré", codex: "qalawun", quand: S => S.tour >= T(1287, 0) && S.tour < T(1288, 2) && adv(S), avant: S => { if (S.prov.lat.r !== "ayyoub") perd(S, "lat"); S.force.ayyoub = Math.max(S.force.ayyoub, 120); },
    texte: S => `Margat est tombé il y a deux ans : la mine était prête, le sultan a invité les Hospitaliers à venir la visiter, et ils ont rendu la place. Au printemps, la terre a secoué Lattaquié. ${sult(S)} a envoyé quelqu'un finir le travail.\n\nIl a une trêve avec vous. Il en avait une avec eux.`,
    choix: () => [
      { l: "Renouveler la trêve, à son prix", eff: { or: -110 }, fx: S => { retenir(S, "ayyoub", 16, "Vous avez payé la trêve de 1287"); S.rel.treve_ayyoub = Math.max(S.rel.treve_ayyoub || 0, S.tour + 6); } },
      { l: "Écrire au khan des Mongols", eff: { or: -40, faveur: 4 }, fx: () => "Arghoun propose de se retrouver devant Damas au printemps 1291, et de nous donner Jérusalem. Les rois d'Occident ont trouvé la lettre très intéressante. Elle est toujours dans les archives." },
      { l: "Faire venir des hommes, tout de suite", eff: { oc: -120, rch: 14, rse: 30 } }],
  },
  tripoli89: {
    titre: "On ne vous croit pas", img: "scriptorium", statut: "avéré", codex: "tripoli89", quand: S => S.tour >= T(1289, 0) && S.tour < T(1290, 0) && adv(S) && tient(S, "tri"), avant: S => { delete S.rel.treve_ayyoub; assaut(S, "tri", 1.05); },
    texte: S => `Un émir du Caire est à votre solde depuis des années. Son billet tient en une ligne : l'armée marche sur Tripoli.\n\nVous avez prévenu la ville. Le conseil a ri. Le Temple, disent-ils, invente des sultans pour se rendre utile. Vous avez prévenu une seconde fois.`,
    choix: S => [
      { l: "Y envoyer le maréchal et cinquante chevaliers", eff: { rel: { tripoli: 20 }, prestige: 5 }, d: "Il faut encore envoyer du secours depuis la carte", fx: S => { const m = S.menaces.find(m => m.cible === "tri"); if (m) m.force = Math.round(m.force * .86); } },
      { l: "Envoyer des navires pour les femmes", eff: { or: -60, prestige: 7, cohesion: 3 }, fx: () => "Elles sont montées à bord en se plaignant. Le 26 avril, les murs du côté des Hospitaliers ont cédé. On a poursuivi les fuyards jusque sur l'île de Saint-Thomas, à la nage." },
      { l: "On les avait prévenus", eff: { rel: { tripoli: -20 }, prestige: -4 } }],
  },
  sequin90: {
    titre: "Un sequin par tête", img: "tresor", statut: "débattu", codex: "sequin90", quand: S => S.tour >= T(1290, 2) && S.tour < T(1291, 0) && adv(S) && tient(S, "acr"),
    texte: S => `Des croisés italiens, venus sans solde ni chef, ont égorgé des marchands musulmans dans les rues d'Acre, un jour d'août. On leur avait dit de tuer des infidèles. ${sult(S)} réclame les coupables. Le conseil hésite à livrer des chrétiens.\n\nVotre ami du Caire vous écrit : l'armée se rassemble, et ce n'est pas pour l'Afrique. Le sultan accepterait une amende. Un sequin de Venise par habitant.`,
    choix: S => [
      { l: "Demander la somme au peuple d'Acre", eff: { prestige: -3 }, d: "Ils vous hueront, sauf si l'on vous respecte assez", fx: S => { if (S.prestige >= 72 && rnd(S) < .6) { S.flags.acre91 = "retard"; S.rel.treve_ayyoub = S.tour + 12; ap(S, { prestige: 10 }); noter(S, "Acre paie. La trêve est prolongée de trois ans.", "bon"); return "Ils ont grondé, puis une veuve a posé sa pièce sur le tambour. Trente mille sequins en deux jours. Dans l'histoire, la foule a crié à la trahison, et le Maître est sorti sous les insultes."; } return "« Vendu ! » On vous a poursuivis jusqu'à la porte. Un gamin vous a lancé une pomme. Au printemps, le jeune sultan écrira lui-même : « Nous avons voulu vous avertir de nos intentions. »"; } },
      { l: "Payer pour toute la ville", si: S.or.or + S.or.oc >= 420 && S.or.or >= 300, sinon: "Il faut 300 besants en Orient, 420 en tout", eff: { or: -300, prestige: 8, cohesion: -3 }, d: "Trois ans de trêve", fx: S => { S.flags.acre91 = "retard"; S.rel.treve_ayyoub = S.tour + 12; noter(S, "Le Temple paie l'amende d'Acre.", "bon"); } },
      { l: "Livrer les coupables", eff: { rel: { jerusalem: -14 }, faveur: -14 }, d: "Une chance sur trois d'éviter la guerre", fx: S => { if (rnd(S) < .34) { S.flags.acre91 = "retard"; S.rel.treve_ayyoub = S.tour + 8; return "On les a remis à la porte Saint-Antoine, liés, au petit jour. Personne n'a protesté très fort."; } return "Il a pris les coupables, puis il a continué d'aiguiser ses pierrières."; } },
      { l: "Compter les murs et attendre", eff: { cohesion: 4, or: -40 }, fx: S => { if (S.prov.acr.maison) S.prov.acr.maison.se += 14; } }],
  },
  siege91: {
    titre: "Deux cent vingt mille hommes", img: "siege", statut: "avéré", codex: "acre91", quand: S => adv(S) && tient(S, "acr") && S.tour >= (S.flags.acre91 === "retard" ? T(1294, 0) : T(1291, 0)) && S.tour < T(1300, 0) && !(S.rel.treve_ayyoub > S.tour), avant: S => { S.menaces = []; S.force.ayyoub = Math.max(S.force.ayyoub, 140); if (!tient(S, "tri")) perd(S, "bey"); },
    texte: S => `${S.flags.acre91 === "retard" ? "Vous avez gagné trois ans. Il est venu quand même." : "Qalawun est mort en chemin. Son fils lui a juré de finir."} Le camp d'${sult(S).replace(/^al/, "al")} va d'un bout à l'autre de la plaine. Une centaine de machines, dont deux si grandes qu'elles ont un nom, la Victorieuse et la Furieuse. Acre a deux enceintes, quarante mille habitants et la mer.\n\nVos tentes sont au nord, près de l'eau. Il y a de la lune.`,
    choix: S => [
      { l: "Sortir cette nuit et brûler la Victorieuse", d: "60 % de chances", eff: { ch: -4, se: -5 }, fx: S => { S.flags.siege91 = rnd(S) < .6 ? 1 : 0; declencher(S, "assaut91"); return S.flags.siege91 ? "Un frère a lancé le feu trop court, puis trop long, puis juste. La Victorieuse a brûlé jusqu'au matin. Dans l'histoire, il a manqué son jet, et les chevaux se sont pris les pattes dans les cordes des tentes." : "Les chevaux se sont pris les pattes dans les cordes des tentes. Un chevalier est tombé dans la fosse des latrines d'un émir et s'y est noyé. On a ramené des tambours et des boucliers, pour les pendre au mur."; } },
      { l: "Tenir l'enceinte et dormir par tiers", eff: { cohesion: 3 }, fx: S => { S.flags.siege91 = 0; declencher(S, "assaut91"); } },
      { l: "Embarquer les archives et le trésor", eff: { cohesion: -4, prestige: -2 }, d: "Ce qui part maintenant sera sauvé", fx: S => { S.flags.archives91 = 1; S.flags.siege91 = 0; if (S.prov.chy.maison) S.prov.chy.maison.niv = Math.max(2, S.prov.chy.maison.niv); else S.prov.chy.maison = { niv: 1, ch: 2, se: 6, cmd: null }; declencher(S, "assaut91"); return "Douze coffres pour Chypre, la nuit. Vos sergents regardaient les coffres partir. Ils n'ont rien dit."; } }],
  },
  assaut91: {
    titre: "La Tour Maudite", img: "bataille", statut: "avéré", codex: "acre91",
    texte: S => `Vendredi 18 mai, avant l'aube. Trois cents tambours sur trois cents chameaux. La brume, la fumée, le feu grégeois. La Tour Maudite est tombée la première, et ils arrivent dans la ville par la rue des Teutoniques.\n\n${M(S)} se reposait. Il a mis son armure légère, sans prendre le temps de lacer l'épaule, et il est parti en courant vers la porte Saint-Antoine avec dix hommes.`,
    choix: () => [
      { l: "Tenir la porte Saint-Antoine", d: H, fx: S => combat(S, "acre91", { ratio: S.flags.siege91 ? 1.35 : 1.6 }) },
      { l: "Se replier sur la maison du Temple, sur la mer", eff: { cohesion: 2, prestige: -4, ch: -6, se: -14 }, d: "La ville est perdue. Il reste quelques jours", fx: S => { S.flags.acre91 = "perdue"; declencher(S, "voute91"); } }],
  },
  voute91: {
    titre: "Les voûtes de la mer", img: "chateau", statut: "avéré", codex: "voute91",
    texte: S => `La ville brûle. Au bout de la pointe, votre maison tient encore, avec ses murs de vingt pieds et ses lions dorés. Il y a là des frères, des femmes, des enfants, et des bateaux qui font la navette.\n\nLe sultan a offert un sauf-conduit, ses hommes ont touché aux femmes, on les a tués et l'on a refermé la porte. Il a offert un second sauf-conduit, et décapité ceux qui l'ont cru. Maintenant il mine.`,
    choix: S => [
      { l: "Embarquer le trésor avec Thibaut Gaudin, tenir avec le reste", eff: { ch: -12, se: -20, prestige: 14, or: 60 }, d: "Ce qu'ils ont fait", fx: S => { finAcre(S); return "28 mai. Deux mille mamelouks sont entrés par la brèche au moment où les étais brûlaient. Tout est tombé d'un coup, les lions, les voûtes, les frères et eux."; } },
      { l: "Faire embarquer tout le monde, en dernier les frères", eff: { ch: -4, se: -8, or: -80, prestige: 8, cohesion: 4 }, fx: S => { finAcre(S); return "On a laissé les coffres au fond de la citerne et pris les enfants. Le dernier bateau est parti avec de l'eau jusqu'au plat-bord. Derrière, la maison est tombée toute seule, sans personne dedans."; } },
      { l: "Sortir, bannière déployée", eff: { ch: -20, se: -26, prestige: 20, cohesion: -5 }, d: "Personne ne reviendra", fx: S => { finAcre(S); S.force.ayyoub *= .93; } }],
  },
  cote91: {
    titre: "Les portes laissées ouvertes", img: "nef", statut: "avéré", codex: "cote91", quand: S => S.flags.acre91 === "perdue" && !tient(S, "acr") && S.tour > (S.faits.perte_acre || 0) && !S.vus.cote91 && ["tor", "ces", "sid", "tyr", "bey"].some(i => tient(S, i)),
    texte: S => `Tyr s'est vidée sans qu'on tire une flèche. Sidon a tenu un mois, sur son rocher. Il vous reste ${["tor", "ces"].filter(i => tient(S, i)).map(i => i === "tor" ? "Tortose" : "Château Pèlerin").join(" et ") || "quelques murs"}. Vos ingénieurs jurent que ces murs peuvent tenir deux ans. Contre qui, demande quelqu'un, et pour qui ?`,
    choix: S => [
      { l: "Tout évacuer vers Chypre", eff: { cohesion: -4, prestige: -5 }, d: "Les garnisons sont sauves", fx: S => { evacuer(S, []); return "Tortose le 3 août, Château Pèlerin le 14. On a fermé les portes à clef, par habitude. Un frère a gardé la clef. Château Pèlerin est le seul de vos châteaux que personne n'ait jamais pris."; } },
      { l: "Garder Tortose et Château Pèlerin", eff: { or: -80, cohesion: 6, prestige: 9 }, d: "L'histoire ne l'a pas tenté", fx: S => { evacuer(S, ["tor", "ces"]); S.rel.treve_ayyoub = S.tour + 4; noter(S, "Le Temple garde deux rochers sur la côte de Syrie.", "bon"); } },
      { l: "Garder une seule clef : Tortose", eff: { or: -30, cohesion: 1, prestige: 3 }, fx: S => { evacuer(S, ["tor"]); S.rel.treve_ayyoub = S.tour + 4; } }],
  },
  chypre92: {
    titre: "Le chapitre de Nicosie", img: "conseil", statut: "avéré", codex: "molay92", quand: S => S.tour >= T(1292, 0) && S.tour < T(1293, 2) && !tient(S, "acr"),
    texte: S => `Quatre cents frères dans une salle trop petite. Jamais on ne s'était réuni sans une terre à défendre. Les uns veulent une flotte. D'autres, rentrer. Un chevalier de Bourgogne, Jacques de Molay, dit qu'il y a trop de choses à redresser dans la maison, et qu'il faut commencer par là.`,
    choix: S => [
      { l: "Armer dix galères contre les ports d'Égypte", eff: { or: -110, prestige: 7, faveur: 5, rel: { chypre: 6 } }, fx: S => { S.force.ayyoub -= 6; } },
      { l: "Réformer d'abord la maison", eff: { cohesion: 9, faveur: 4, oc: -30 }, fx: S => { for (const k in S.dossier) S.dossier[k].n = Math.max(0, S.dossier[k].n - 1); return "On a confisqué des gobelets d'argent, relu la Règle à voix haute et rappelé qu'un Templier dort habillé. Ce n'est pas glorieux. C'est utile."; } },
      { l: "Porter la moitié de l'Ordre en Espagne", eff: { rel: { barcelone: 18, portugal: 14, leon: 10 }, prestige: -4, cohesion: -3 }, d: "Là-bas, il reste une frontière", fx: S => { S.flags.espagne92 = 1; const g = S.regions.iberie; if (g) { g.or += 80; g.front = 60; } } }],
  },
  voyage95: {
    titre: "La tournée du Maître", img: "rome", statut: "avéré", codex: "voyage95", quand: S => S.tour >= T(1294, 3) && S.tour < T(1297, 0),
    texte: S => `Rome, Paris, Londres, Barcelone. ${M(S)} fait le tour des rois pour demander de l'aide. Il a assisté, à Naples, à une chose que personne n'avait vue : un pape qui démissionne. Le suivant, Boniface VIII, est un vieil ami du Temple et un mauvais ennemi des rois.\n\nPartout, on vous reçoit bien. Partout, on vous demande ce que vous faites de tout cet argent.`,
    choix: () => [
      { l: "Obtenir du pape des franchises de port", eff: { faveur: 9, renteOc: 7, accuse: "privileges" } },
      { l: "Rassurer le roi de France", eff: { oc: -120, rel: { roi: 18 } }, d: "Philippe le Bel compte beaucoup", fx: S => { S.envie.roi = Math.max(0, (S.envie.roi || 0) - 25); } },
      { l: "Recruter en Angleterre et en Aragon", eff: { rch: 16, rse: 24, rel: { angleterre: 6, barcelone: 6 } } }],
  },
  ruad00: {
    titre: "L'île en face de Tortose", img: "nef", statut: "avéré", codex: "ruad", quand: S => S.tour >= T(1300, 2) && S.tour < T(1302, 0) && !tient(S, "tor") && !!S.prov.chy.maison,
    texte: S => `Ghazan, le khan de Perse, a battu les mamelouks et traversé la Syrie jusqu'à Gaza. L'Occident a cru Jérusalem délivrée et chanté des messes. Il propose de recommencer cet hiver, ensemble.\n\nRouad est un rocher sans eau, à une demi-lieue de Tortose. On peut y attendre les Mongols.`,
    choix: () => [
      { l: "Y mettre cent vingt chevaliers", eff: { or: -90, ch: -10, se: -20, prestige: 9 }, d: "Et attendre le khan", fx: S => { S.flags.ruad = 2; noter(S, "Le Temple tient l'île de Rouad.", "bon"); } },
      { l: "Débarquer, piller, repartir", eff: { or: 50, prestige: 3, se: -5 }, fx: S => { S.flags.ruad = 1; } },
      { l: "Attendre de voir un seul Mongol", eff: { cohesion: 2, prestige: -3 }, fx: S => { S.flags.ruad = 0; return "Ils ne sont pas venus. L'hiver était froid, les chevaux mouraient. L'an prochain, a écrit le khan."; } }],
  },
  ruad02: {
    titre: "Seize galères", img: "siege", statut: "avéré", codex: "ruad", quand: S => S.tour >= T(1302, 2) && S.flags.ruad === 2 && S.tour < T(1303, 2),
    texte: () => `Le khan n'est pas venu, ni cet hiver ni le précédent. Une flotte égyptienne a débarqué des deux côtés de l'île. Le maréchal Barthélemy de Quincy n'a presque plus d'eau. On lui promet la vie sauve.\n\nOn connaît maintenant la valeur de cette phrase.`,
    choix: S => { const p = Math.min(.6, .25 + (S.prov.chy.maison?.ch || 0) / 90); return [
      { l: "Envoyer la flotte de Chypre", eff: { or: -70 }, d: pct(p) + " d'arriver à temps", fx: S => { if (rnd(S) < p) { ap(S, { ch: 8, se: 10, prestige: 10, cohesion: 6 }); S.flags.ruad = 3; noter(S, "La garnison de Rouad est ramenée à Chypre.", "bon"); return "On les a pris à bord sous les flèches, l'un après l'autre, le maréchal en dernier. Dans l'histoire, la flotte est partie trop tard."; } S.flags.ruad = 4; ap(S, { cohesion: -5 }); return "En vue de l'île, on a compté les bannières. Il n'y en avait plus une seule à nous. Les frères ont fini dans les prisons du Caire. On leur offrait des terres et des femmes s'ils abjuraient. Ils sont morts de faim."; } },
      { l: "Leur ordonner de tenir", eff: { prestige: 6, cohesion: -4 }, fx: S => { S.flags.ruad = 4; noter(S, "Rouad est perdue. C'était le dernier rocher.", "mauvais"); } }]; },
  },
  fusion05: {
    titre: "Deux questions du pape", img: "scriptorium", statut: "avéré", codex: "fusion05", quand: S => S.tour >= T(1306, 1),
    texte: S => `Le nouveau pape est gascon et n'a pas envie d'aller à Rome. Il demande au Maître son avis sur deux points : comment préparer la croisade, et faut-il unir le Temple et l'Hôpital ?\n\nIl le prie aussi de venir en France, « aussi secrètement que possible », avec peu de monde.\n\n${S.flags.union ? "À Lyon, trente ans plus tôt, l'Ordre avait accepté d'en parler. On vous le rappelle." : "Un chevalier chassé de l'Ordre, Esquieu de Floyran, raconte depuis quelque temps de drôles d'histoires à qui veut l'entendre."}`,
    choix: S => [
      { l: "Répondre que l'union n'apporterait que des querelles", eff: { cohesion: 5, faveur: -4 }, d: "La réponse de Molay, mot pour mot ou presque" },
      { l: "Répondre oui, à nos conditions", eff: { faveur: 10, cohesion: -8, rel: { roi: 6 } } },
      { l: "Répondre sur la croisade, oublier l'autre question", eff: { prestige: 3, faveur: 1 } }],
  },
};
for (const k in SIECLE) { SIECLE[k].suite = 1; SIECLE[k].siecle = 1; }
export const CHRONIQUE3 = ["tortose88", "deuxrois", "acre89", "rois91", "autre91", "arsouf", "chypre91", "beitnuba", "paques92", "jaffa92", "saladin93", "teutons98", "cple04", "innocent07", "beziers09", "bagras11", "navas12", "monzon14", "charte15", "pelerin18", "damiette18", "offre19", "nil21", "frederic28", "jaffa29", "adieu29", "barons39", "safed40", "rues42", "esplanade44", "khwarezm44", "forbie44", "louis48", "damiette49", "mansourah", "rancon50", "jouy52", "sabas56", "mongols60", "sidonfeu", "jalout60", "sidon60", "cesaree65", "safed66", "antioche68", "crac71", "edouard72", "lyon74", "anjou77", "lattaquie87", "tripoli89", "sequin90", "siege91", "cote91", "chypre92", "voyage95", "ruad00", "ruad02", "fusion05"];

// ---------- effets ----------
function acrePrise(S, f) { S.flags.rois91 = 1; gagne(S, "jerusalem", "acr"); S.prov.acr.rav = 1; S.prov.acr.inf = 34; maisonOffre(S, "acr", 2, 8, 18); croise(S, "Richard Cœur de Lion", f, T(1192, 3)); S.force.jerusalem += 10; S.force.ayyoub *= .9; ap(S, { prestige: 10, cohesion: 5 }); noter(S, "Acre est reprise, le 12 juillet 1191.", "bon"); declencher(S, "otages91"); return "Le 12 juillet, les bannières sont montées sur les tours. Il y en avait trop. On en a jeté une dans le fossé, celle du duc d'Autriche, et l'on n'a pas fini d'en parler. Votre maison d'Acre vous est rendue."; }
function navas(S, p, sans) { if (rnd(S) < p) { const L = ["tol", "cor2", "bad", "vlc"].filter(i => S.prov[i]?.r === "almoravides"); if (L.length) { if (sans) S.prov[L[0]].r = "leon"; else prendreFront(S, L[0]); } if (!sans) { ap(S, { prestige: 10, faveur: 6, oc: 60, rel: { leon: 14, barcelone: 12 } }); if (S.regions.iberie) S.regions.iberie.front = 60; } noter(S, "Victoire de Las Navas de Tolosa. La puissance almohade est brisée.", "bon"); return sans ? "On a pris la tente rouge sans vous. Cela se saura." : "Les chaînes de la garde ont sauté sous les chevaux. Le maître de l'Ordre en Castille est mort de ses blessures. En une génération, tout le sud va tomber."; } ap(S, { prestige: -4 }); if (S.regions.iberie) S.regions.iberie.front = -40; noter(S, "Les rois d'Espagne sont battus à Las Navas.", "mauvais"); return "Le sentier du berger menait à un ravin. Dans l'histoire, il menait à la victoire."; }
function fievre(S, p) { const f = maitre(S); if (la(S) && f.nom === "Guillaume de Chartres" && rnd(S) < .6 || la(S) && rnd(S) < p * .4) mourir(S, f, "est mort de la fièvre au camp de Damiette"); }
function finDamiette(S) { if (S.prov.dmt.r === "jerusalem") changerMain(S, "dmt", "ayyoub"); S.flags.damiette = 8; delete S.croise; S.rel.treve_ayyoub = T(1228, 1); noter(S, "Damiette est rendue contre huit ans de trêve."); }
function chuteJer(S) { perd(S, "jer"); S.flags.khwarezm = 1; ap(S, { faveur: 4, prestige: -8 }); noter(S, "Les Khwarezmiens prennent Jérusalem.", "mauvais"); }
function jalout(S) { const A = S.flags.jalout === "mongols" && rnd(S) < .34; S.flags.jalout = A ? "victoire" : "mamelouks"; const o = A ? "alep" : "ayyoub"; for (const i of ["ale", "ham", "maa", "har", "tur", "lat", "hom", "baa", "dam", "hau", "gal", "nap"]) if (S.prov[i].r === "mossoul" || !A && ["alep", "damas"].includes(S.prov[i].r)) S.prov[i].r = o; if (!A) for (const i of ["mon", "jeri"]) if (["alep", "damas"].includes(S.prov[i].r)) S.prov[i].r = "ayyoub"; S.force.mossoul = 95; if (A) { S.force.ayyoub = 40; S.force.alep = 48; ap(S, { prestige: 20 }); noter(S, "Aïn Jalout : les mamelouks sont écrasés.", "bon"); } else { S.force.ayyoub = Math.max(S.force.ayyoub, 88); delete S.rel.treve_alep; noter(S, "Aïn Jalout : les mamelouks arrêtent les Mongols.", ""); } delete S.rel.treve_ayyoub; installer(S, "ayyoub", "Baybars"); }
export function finAcre(S) { if (tient(S, "acr")) { const m = S.prov.acr.maison; if (m) { const c = ["chy", "tor", "ces"].find(i => S.prov[i].maison); if (c) { S.prov[c].maison.ch += m.ch; S.prov[c].maison.se += m.se; } } changerMain(S, "acr", "ayyoub"); } S.flags.acre91 = "perdue"; ap(S, { cohesion: -6, faveur: 5 }); noter(S, "Acre est tombée.", "mauvais"); perd(S, "tyr", "bey", "jaf", "jer", "asc"); }
function evacuer(S, garde) { for (const i in S.prov) if (estOr(i) && tient(S, i) && !["chy", "cil"].includes(i) && S.prov[i].r !== "armenie" && !garde.includes(i)) { const m = S.prov[i].maison; if (m) { const c = S.prov.chy.maison ||= { niv: 1, ch: 0, se: 0, cmd: null }; c.ch += m.ch; c.se += m.se; S.prov[i].maison = null; } changerMain(S, i, "ayyoub"); } if (!garde.length) noter(S, "Les derniers châteaux de Terre sainte sont évacués.", "mauvais"); }

// ---------- fiches ----------
Object.assign(CODEX, {
  treves: ["Les longues trêves", "avéré", "Après 1192, on se bat bien moins qu'on ne signe. Trois ans, cinq ans, dix ans, dix mois et dix jours : le chiffre est souvent bizarre parce que chaque camp compte dans son calendrier. Pendant ces années, les pèlerins et les marchands circulent, et les ordres bâtissent."],
  terric: ["Frère Terric", "avéré", "Grand précepteur du Temple à Jérusalem, il échappe à Hattin et dirige l'Ordre pendant que le Maître est prisonnier. Ses lettres au pape et au roi d'Angleterre, en 1187 et 1188, sont parmi les premiers récits du désastre."],
  tortose88: ["Le donjon de Tortose, 1188", "avéré", "En juillet 1188, Saladin prend la ville et brûle la cathédrale, mais le donjon tenu par les Templiers résiste. L'île en face, Rouad, servira de dernier refuge un siècle plus tard."],
  conrad: ["Conrad et Guy", "avéré", "Arrivé par hasard en juillet 1187, Conrad de Montferrat sauve Tyr. Il en refuse l'entrée à Guy de Lusignan, libéré par Saladin. Deux nizârites poignardent Conrad à Tyr en avril 1192, quelques jours après qu'on l'a choisi pour roi."],
  acre89: ["Le siège d'Acre, 1189 à 1191", "avéré", "Il dure près de deux ans. Gérard de Ridefort y meurt le 4 octobre 1189. Un chroniqueur anglais, qui l'admire, lui prête un refus de fuir. D'autres jugent que c'est bien le moins, après Hattin. L'Ordre reste ensuite longtemps sans Maître."],
  croisade3: ["La troisième croisade", "avéré", "Frédéric Barberousse se noie en Anatolie en juin 1190. Philippe Auguste et Richard Cœur de Lion prennent Acre le 12 juillet 1191. Philippe repart aussitôt. Robert de Sablé, un vassal de Richard, devient Maître du Temple cette année-là."],
  otages91: ["Le massacre d'Ayyadieh", "avéré", "Le 20 août 1191, Richard fait tuer les prisonniers d'Acre, environ deux mille sept cents selon les sources, parce que la rançon tarde. Le rôle des ordres militaires ce jour-là n'est pas précisé. Le choix proposé ici est inventé."],
  arsouf: ["Arsouf", "avéré", "Le 7 septembre 1191, Richard bat Saladin sur la route de Jaffa. Les Templiers marchent à l'avant-garde, les Hospitaliers à l'arrière. Harcelés, ces derniers chargent avant le signal, et tout le monde suit."],
  chypre: ["L'année chypriote", "avéré", "Le Temple achète Chypre à Richard en 1191 pour cent mille besants, dont quarante mille payés d'avance. À Pâques 1192, Nicosie se soulève, les frères répriment la révolte dans le sang, puis rendent l'île. Guy de Lusignan la reprend. Sa famille y règne jusqu'à la fin du XVe siècle."],
  beitnuba: ["Beit Nouba", "avéré", "Deux fois, en janvier et en juin 1192, l'armée de Richard s'arrête à une vingtaine de kilomètres de Jérusalem. Les ordres militaires et les barons du pays conseillent de renoncer : on prendrait peut-être la ville, mais personne ne resterait pour la garder."],
  jaffa92: ["Le traité de Jaffa", "avéré", "Signé le 2 septembre 1192. Les Francs gardent la côte de Tyr à Jaffa, Ascalon est rasée, Jérusalem reste à Saladin et s'ouvre aux pèlerins. Richard est arrêté près de Vienne en décembre. Qu'il ait voyagé déguisé en Templier est une tradition, pas une certitude."],
  saladin93: ["La mort de Saladin", "avéré", "Il meurt à Damas le 4 mars 1193. Son secrétaire Baha ad-Din rapporte qu'on ne trouva dans son trésor que quarante-sept dirhams et une pièce d'or. Ses fils se partagent l'empire, puis son frère al-Adil le reprend morceau par morceau."],
  adil: ["Al-Adil", "avéré", "Frère de Saladin, il négociait déjà avec Richard, qui proposa même de lui donner sa sœur Jeanne en mariage. Maître de l'Égypte en 1200, il préfère presque toujours une trêve à une guerre."],
  teutons: ["Les Teutoniques", "avéré", "Né d'un hôpital de campagne au siège d'Acre, l'ordre devient militaire en mars 1198, lors d'une assemblée tenue dans la maison du Temple. Les Templiers se plaindront à Rome de leur voir porter le manteau blanc."],
  cple04: ["La quatrième croisade", "avéré", "Endettés envers Venise, les croisés prennent Constantinople le 13 avril 1204. L'Ordre reçoit des terres en Grèce. L'idée que les Templiers auraient gardé le suaire de Turin est moderne et ne repose sur aucun document solide."],
  innocent07: ["La colère d'Innocent III", "avéré", "En 1207, le pape, d'ordinaire favorable à l'Ordre, lui reproche d'enrôler n'importe qui contre quelques deniers et d'abuser de ses privilèges d'enterrement. Cent ans plus tard, on se souviendra de cette lettre."],
  albigeois: ["La croisade contre les Albigeois", "avéré", "Commencée en 1209, elle dure vingt ans et ruine le Midi. Le Temple y participe peu. Ses maisons servent surtout de coffre pour l'impôt de croisade. « Tuez-les tous » est attribué au légat par un moine allemand qui écrit plus de dix ans après."],
  bagras11: ["La querelle de Bagras", "avéré", "Léon d'Arménie occupe le château après le départ des troupes de Saladin et refuse de le rendre. En 1211, ses hommes attaquent un convoi, et le Maître Guillaume de Chartres est gravement blessé. L'Ordre récupère Bagras vers 1216."],
  navas: ["Las Navas de Tolosa", "avéré", "Le 16 juillet 1212, les rois de Castille, d'Aragon et de Navarre écrasent l'armée almohade. Les ordres militaires tiennent le centre et perdent beaucoup d'hommes. En moins de quarante ans, Cordoue, Valence et Séville tombent."],
  monzon14: ["Jacques d'Aragon chez les Templiers", "avéré", "Orphelin après la bataille de Muret en 1213, le futur Jacques le Conquérant est élevé à Monzón, sous la garde de Guillaume de Montredon, maître du Temple en Aragon. Il le raconte dans le livre de ses faits. Il prendra Majorque et Valence avec l'aide de l'Ordre."],
  charte15: ["Le Temple et la Grande Charte", "avéré", "Jean sans Terre négocie avec ses barons depuis le Temple de Londres en janvier 1215. Aimery de Sainte-Maure, maître en Angleterre, figure parmi les conseillers nommés en tête de la charte du 15 juin."],
  pelerin: ["Château Pèlerin", "avéré", "Bâti à Athlit pendant l'hiver 1217 à 1218 avec l'aide de pèlerins. Un visiteur raconte la découverte de monnaies inconnues et d'une source en creusant. Attaqué plusieurs fois, il n'est jamais pris. L'Ordre l'évacue le 14 août 1291."],
  damiette: ["Damiette, 1218", "avéré", "La tour de la Chaîne tombe le 24 août 1218, grâce à un engin flottant imaginé par le chroniqueur Olivier de Paderborn. Le Maître Guillaume de Chartres meurt au camp, sans doute de l'épidémie. Un navire du Temple abordé par l'ennemi est coulé par son propre équipage."],
  kamil: ["Al-Kamil", "avéré", "Neveu de Saladin, sultan d'Égypte de 1218 à 1238. Il reçoit François d'Assise en 1219, nourrit une armée croisée vaincue en 1221 et échange avec Frédéric II des questions de mathématiques autant que des ambassades."],
  offre19: ["L'offre d'al-Kamil", "avéré", "En 1219, le sultan propose de rendre Jérusalem contre le départ des croisés. Le légat Pélage et les ordres militaires refusent : sans les châteaux d'Outre-Jourdain, la ville leur paraît indéfendable. Damiette tombe le 5 novembre."],
  nil21: ["Noyés par le Nil", "avéré", "En août 1221, l'armée en marche vers Le Caire est piégée par la crue près de la Mansourah. Damiette est rendue contre la liberté et huit ans de trêve. Une lettre du Maître Pierre de Montaigu raconte l'affaire."],
  frederic: ["La croisade de l'excommunié", "avéré", "Frédéric II débarque à Acre le 7 septembre 1228, excommunié pour avoir trop attendu. Le Temple et l'Hôpital refusent d'obéir à ses ordres et suivent l'armée à distance, jusqu'à ce qu'on les donne au nom de Dieu et de la chrétienté."],
  jaffa29: ["Le traité du 18 février 1229", "avéré", "Jérusalem, Bethléem et Nazareth reviennent aux Francs pour dix ans et cinq mois. L'esplanade du Temple reste aux musulmans, et les châteaux des ordres sont exclus de l'accord. Les deux camps crient à la trahison."],
  adieu29: ["Le départ de Frédéric", "avéré", "L'empereur fait garder la maison du Temple à Acre et tente de prendre Château Pèlerin. Le 1er mai 1229, il s'embarque sous les jets de tripes du quartier des bouchers. La lettre des Templiers au sultan est racontée par Matthieu Paris, qui aime les bonnes histoires."],
  barons39: ["La croisade des barons", "avéré", "Le 13 novembre 1239, une troupe partie sans ordre est anéantie près de Gaza. Les années suivantes, en jouant Damas contre Le Caire, les Francs retrouvent sur le papier presque tout l'ancien royaume. Le Temple penche pour Damas, l'Hôpital pour l'Égypte."],
  safed: ["Safed relevé", "avéré", "Un récit du temps raconte comment l'évêque de Marseille, Benoît d'Alignan, pousse l'Ordre à rebâtir le château à partir de 1240. Il aurait coûté plus d'un million de besants et abrité jusqu'à deux mille deux cents personnes en temps de guerre."],
  rues42: ["La guerre des ordres", "avéré", "En 1241 et 1242, Templiers et Hospitaliers s'affrontent dans Acre. Matthieu Paris parle de frères empêchés de sortir enterrer leurs morts. La rivalité est réelle, mais les deux ordres combattent côte à côte deux ans plus tard."],
  esplanade: ["Le retour à al-Aqsa", "avéré", "Début 1244, le Maître Armand de Périgord écrit en Occident que l'esplanade du Temple est redevenue chrétienne, grâce à l'alliance avec les princes de Syrie. Cela dure quelques mois."],
  khwarezm: ["Les Khwarezmiens", "avéré", "Chassés d'Asie centrale par les Mongols, ces cavaliers prennent Jérusalem en juillet et août 1244 pour le compte du sultan d'Égypte. La citadelle se rend le 23 août. La ville ne reverra pas d'armée chrétienne avant décembre 1917."],
  forbie: ["La Forbie", "avéré", "Les 17 et 18 octobre 1244, l'armée franque et ses alliés musulmans de Syrie sont détruits près de Gaza. Trente-trois Templiers en reviennent. Armand de Périgord est tué ou pris, on ne sait pas. Beaucoup d'historiens y voient une catastrophe égale à Hattin."],
  louis48: ["Louis IX à Chypre", "avéré", "Le roi y passe l'hiver 1248. Le Maître Guillaume de Sonnac lui transmet une proposition de négociation venue d'Égypte. Louis lui interdit de recevoir d'autres messages. La saignée dans la même coupe est un ragot rapporté par Matthieu Paris."],
  damiette49: ["Damiette, 1249", "avéré", "Le débarquement a lieu le 5 juin 1249, et la ville est abandonnée dans la nuit. Le sultan as-Salih Ayyub meurt en novembre. Sa veuve, Chajar ad-Durr, cache sa mort et gouverne quelque temps. C'est le début du pouvoir des mamelouks."],
  mansourah: ["La Mansourah", "avéré", "Le 8 février 1250, Robert d'Artois passe le gué avec l'avant-garde du Temple et entre dans la ville malgré l'avis du Maître. Environ deux cent quatre-vingts Templiers y meurent. Guillaume de Sonnac y perd un œil, puis le second et la vie trois jours plus tard."],
  rancon50: ["La rançon du roi", "avéré", "Joinville raconte la scène lui-même. Il manque trente mille livres, le commandeur Étienne d'Otricourt refuse au nom du serment fait aux déposants, et le maréchal Renaud de Vichiers trouve la sortie : que l'on fasse semblant de le forcer."],
  jouy52: ["L'humiliation du Temple", "avéré", "Joinville raconte aussi que Louis IX obligea le Maître et le couvent à venir déchaussés désavouer un accord passé avec Damas, et fit bannir le négociateur, le maréchal Hugues de Jouy."],
  sabas: ["La guerre de Saint-Sabas", "avéré", "De 1256 à 1258, puis par à-coups, Venise et Gênes se battent dans Acre pour un monastère. Le Temple soutient plutôt Venise, l'Hôpital Gênes. Le chiffre de vingt mille morts vient d'un chroniqueur et paraît très exagéré."],
  mongols: ["Les Mongols en Syrie", "avéré", "Bagdad tombe en février 1258, Alep en janvier 1260, Damas en mars. Antioche et l'Arménie se soumettent. Thomas Bérard écrit à Londres pour demander du secours. Acre choisit de laisser passer l'armée d'Égypte."],
  jalout: ["Aïn Jalout", "avéré", "Le 3 septembre 1260, les mamelouks de Qutuz et Baybars battent l'armée mongole laissée en Syrie. Baybars tue Qutuz en octobre et prend le trône. Il est né vers 1223 au nord de la mer Noire et a été vendu comme esclave."],
  sidonfeu: ["Le sac de Sidon", "avéré", "En 1260, Julien de Sidon pille la Bekaa, tenue par les Mongols, et tue le neveu de leur général Kitbuqa. Kitbuqa saccage la ville en août. Les châteaux tiennent. Le combat sur la chaussée est une reconstitution. Quelques semaines plus tard, Kitbuqa meurt à Aïn Jalout."],
  sidon: ["Sidon et Beaufort", "avéré", "Couvert de dettes, Julien de Sidon vend sa seigneurie au Temple vers 1260. Beaufort tombe en 1268. Le château de la mer, à Sidon, tient jusqu'à l'été 1291."],
  baybars: ["Baybars", "avéré", "Sultan de 1260 à 1277. En dix ans, il prend Césarée, Arsouf, Safed, Jaffa, Beaufort, Antioche et le Crac. Il se déguise, tend des pièges, écrit des lettres moqueuses et entretient un service de pigeons entre Le Caire et Damas."],
  safed66: ["La chute de Safed", "avéré", "Le siège dure du 13 juin au 23 juillet 1266. Après l'échec des assauts, Baybars détache les Syriens de la garnison, puis trompe un sergent du Temple envoyé négocier. Les Templiers sont décapités après leur sortie. Le nombre exact varie selon les récits."],
  antioche68: ["La fin d'Antioche", "avéré", "Jaffa tombe en mars 1268, Beaufort en avril, Antioche le 18 mai. Baybars écrit à Bohémond, absent, une lettre célèbre où il lui décrit sa ville en flammes. Les Templiers de Bagras abandonnent leur château sans ordre et sont punis."],
  crac71: ["Le Crac et la fausse lettre", "avéré", "Chastel Blanc, au Temple, se rend en février 1271. Le Crac des Chevaliers capitule le 8 avril, sur la foi d'une lettre du maître de l'Hôpital, probablement fabriquée. La garnison part libre."],
  edouard: ["Le prince Édouard", "avéré", "Arrivé en mai 1271, il obtient une trêve l'année suivante et échappe à un assassin le 17 juin 1272. L'histoire d'Aliénor suçant le poison apparaît bien plus tard. Un chroniqueur parle d'une pierre envoyée par le Maître du Temple."],
  lyon74: ["Le concile de Lyon", "avéré", "En 1274, on y propose de fondre les ordres militaires en un seul. Guillaume de Beaujeu y défend l'idée de petites troupes permanentes en Terre sainte plutôt que de grandes croisades. Rien n'est décidé."],
  anjou77: ["Charles d'Anjou, roi de Jérusalem", "avéré", "Il achète les droits de Marie d'Antioche en 1277. Guillaume de Beaujeu soutient son représentant à Acre. Les Vêpres siciliennes, en mars 1282, ruinent ses projets. Le parti pris du Temple lui coûte cher auprès des Lusignan de Chypre."],
  qalawun: ["Qalawun", "avéré", "Ancien esclave, sultan de 1279 à 1290. Il prend Margat en 1285, Lattaquié en 1287, Tripoli en 1289. Il meurt en novembre 1290 au moment de marcher sur Acre."],
  tripoli89: ["La chute de Tripoli", "avéré", "Guillaume de Beaujeu, averti par un émir qu'il payait, prévient la ville deux fois. On ne le croit pas. Tripoli tombe le 26 avril 1289. Le récit vient de son propre secrétaire, que l'on appelle le Templier de Tyr, et qui n'était sans doute pas Templier."],
  sequin90: ["Le sequin par habitant", "débattu", "Le massacre de marchands musulmans à l'été 1290 est attesté. L'offre d'une amende d'une pièce de Venise par personne, et le Maître hué par la foule, viennent d'un voyageur allemand, Ludolf de Sudheim, qui écrit cinquante ans après."],
  acre91: ["La chute d'Acre", "avéré", "Le siège commence le 5 avril 1291, l'assaut final a lieu le 18 mai. Blessé sous l'aisselle, Guillaume de Beaujeu recule. On lui crie de rester. Il répond : « Je ne m'enfuis pas, je suis mort. Voici le coup. » Le mot vient de son secrétaire, qui était là."],
  voute91: ["Les derniers jours du Temple d'Acre", "avéré", "La maison fortifiée tient dix jours de plus. Thibaut Gaudin part de nuit pour Sidon avec le trésor. Le 28 mai 1291, les murs minés s'écroulent sur les défenseurs et les assaillants. On peut visiter aujourd'hui un tunnel du quartier des Templiers."],
  cote91: ["L'évacuation", "avéré", "Tyr est abandonnée le 19 mai, Sidon à la mi-juillet, Tortose le 3 août, Château Pèlerin le 14 août 1291. Deux siècles d'États latins se terminent sans bataille."],
  molay92: ["Jacques de Molay", "avéré", "Né en Franche-Comté vers 1245, entré dans l'Ordre à Beaune en 1265, il est élu Maître à Chypre en 1292. L'élection fut peut-être disputée. Il essaie de réformer la maison et de monter une nouvelle expédition."],
  voyage95: ["Le voyage d'Occident", "avéré", "Entre 1293 et 1296, Molay va à Marseille, à Rome, à Paris, à Londres et en Aragon. Il assiste à l'abdication de Célestin V et obtient de Boniface VIII et d'Édouard Ier des facilités pour ravitailler Chypre."],
  ruad: ["L'île de Rouad", "avéré", "En novembre 1300, une petite armée attend en vain les Mongols en face de Tortose. Le Temple garde l'île avec cent vingt chevaliers, cinq cents archers et quatre cents servants. Elle se rend le 26 septembre 1302. Les survivants meurent en prison au Caire."],
  fusion05: ["Le mémoire de Molay", "avéré", "Consulté par Clément V en 1306, Molay répond par écrit. Il refuse l'union des ordres, avec des arguments qu'on a jugés faibles, et recommande une grande croisade plutôt qu'une petite. Il débarque en France à la fin de 1306 ou au début de 1307."],
});
CODEX.ayyoubides = ["Les héritiers de Saladin", "avéré", "Pendant un demi-siècle, l'Égypte, Damas, Alep et leurs voisines obéissent à des frères, des neveux et des cousins de Saladin, qui se font la guerre plus souvent qu'aux Francs. En 1250, les esclaves soldats de la garde, les mamelouks, prennent le pouvoir au Caire."];
