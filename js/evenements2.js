// Second chapitre, 1152 à 1187, et tout ce qui touche aux adversaires, aux dettes et aux provinces lointaines.
// Même format que evenements.js. "suite" marque les événements du second chapitre.
import { T, ROYAUMES, HISTORIQUES, enProv, aVille, laVille, deVille } from "./donnees.js";
import { PROV, maitre, souverain, maisons, estOr, estOc, ami, hommesOrient, vivants, val, tire, rnd, entre, creerMenace, changerMain, plusGrande, noter, appliquer, nomRoyaume, repOccident, declencher, mettreEnAttente, mourir, libererPoste, chefGuerre, valide, memoire, annee, officier, accuser, borneR, lier } from "./moteur.js";
import { tete, retenir, avis, succession, installer, vifR, capturer, presentsR, souvenirsR } from "./rivaux.js";
import { du, devoir, envie, ACCUS } from "./dettes.js";
import { REGIONS, ouverte, maitreR, maisonsR, prendreFront } from "./provinces.js";
import { maisonOffre, prelever } from "./evenements.js";
import { desastre } from "./historiques.js";

const M = S => maitre(S).nom, tient = (S, i) => ami(S.prov[i].r), roiJ = S => souverain(S, "jerusalem");
const nurLa = S => S.tetes?.alep?.id === "nur" && vifR(S, "nur"), salaLa = S => S.tetes?.ayyoub?.id === "saladin" && vifR(S, "saladin") && presentsR(S).includes("ayyoub");
const combat = (S, id, x = {}) => { mettreEnAttente(S, "scene", { id, ...x }); S.file.splice(0, 0, S.file.pop()); };
const pct = p => `Environ ${Math.round(p * 100)} % de chances`;
const perdre = (S, t, p) => { const h = prelever(S, t); for (const i in h.de) { const m = S.prov[i].maison; m.ch += Math.round(h.de[i][0] * (1 - p)); m.se += Math.round(h.de[i][1] * (1 - p)); } };
const prendre = (S, f, r) => { if (!f || f.id === S.maitre) return; libererPoste(S, f.id); f.captif = { r, t: S.tour }; noter(S, `${f.nom} est fait prisonnier.`, "mauvais"); };
const nommeOu = (S, n, sinon) => Object.values(S.freres).some(f => f.nom === n && f.vif) ? n : sinon;
const H = "Combat historique";

export const SUITE = {
  reprise52: {
    titre: "Le second âge", img: "sceau", statut: "avéré", codex: "barres",
    texte: S => `Édesse est perdue depuis huit ans. La croisade des rois a échoué devant Damas. À Alep, Nur ad-Din attend son heure.\n\nÉvrard des Barres vient de rendre son manteau pour finir ses jours à Clairvaux. Bernard de Tramelay, un Jurassien au sang vif, lui succède. L'Ordre a des maisons dans toute la France, une province en Angleterre, une autre en Espagne, et garde Gaza face à l'Égypte.`,
    choix: () => [
      { l: "Regarder d'abord vers Ascalon", eff: { rel: { jerusalem: 8 }, prestige: 2 }, d: "Le roi en rêve depuis l'enfance" },
      { l: "Regarder d'abord vers Alep", eff: { rel: { antioche: 10 }, se: 10 } },
      { l: "Remplir les coffres", eff: { oc: 60, or: 30 } }],
  },
  tortose: {
    titre: "Tortose en cendres", img: "tour", statut: "avéré", codex: "tortose", quand: S => S.tour >= T(1152, 2) && tient(S, "tor") && nurLa(S) && S.prov.tor.r === "tripoli",
    texte: S => `Nur ad-Din a pris Tortose par surprise, l'a brûlée et s'est retiré. L'évêque n'a plus de murs ni de fidèles. Il propose de confier le château et la garde de la ville à l'Ordre.`,
    choix: S => [
      { l: "Relever Tortose", eff: { or: -60, rel: { tripoli: 14 }, prestige: 4 }, d: "Une tour à Tortose", fx: S => maisonOffre(S, "tor", 2, 6, 12) },
      { l: "Accepter, si la ville entière est à nous", si: S.prestige >= 50, sinon: "Il faut 50 de prestige", eff: { or: -40, rel: { tripoli: -14 }, accuse: "orgueil" }, d: "La province devient terre du Temple", fx: S => { S.prov.tor.r = "temple"; maisonOffre(S, "tor", 2, 6, 12); } },
      { l: "Décliner, nous sommes trop peu", eff: { rel: { tripoli: -8 }, cohesion: 2 } }],
  },
  siegeascalon: {
    titre: "Devant Ascalon", img: "tour", statut: "avéré", codex: "ascalon", quand: S => S.tour >= T(1153, 0) && S.prov.asc.r === "fatimides" && tient(S, "jer"),
    texte: S => `${roiJ(S)} a mis le siège devant Ascalon en janvier, avec tout ce que le royaume compte d'hommes. La ville reçoit des vivres par la mer. On a bâti une tour roulante plus haute que les remparts, et il faut quelqu'un pour la tenir.`,
    choix: S => [
      { l: "Le Temple tiendra la tour, face au mur", si: hommesOrient(S).ch >= 10, sinon: "Il faut 10 chevaliers", eff: { rel: { jerusalem: 12 } }, d: "La suite cet été", fx: S => { S.flags.ascalon = 1; } },
      { l: "Payer les machines, garder nos hommes", eff: { or: -60, rel: { jerusalem: 6 } }, fx: S => siegeRoi(S, .75) },
      { l: "Notre place est à Gaza", eff: { rel: { jerusalem: -10 }, cohesion: 3 }, fx: S => siegeRoi(S, .55) }],
  },
  breche: {
    titre: "Le mur s'est ouvert", img: "flamme", statut: "débattu", codex: "ascalon", quand: S => S.tour >= T(1153, 1) && S.flags.ascalon === 1 && S.prov.asc.r === "fatimides",
    texte: S => `Nuit du 15 au 16 août. La garnison a mis le feu à la tour. Le vent a tourné, les flammes ont léché le rempart et, à l'aube, un pan entier s'est écroulé. Quarante frères sont déjà dans les décombres.\n\nGuillaume de Tyr dira que le Maître écarta les autres pour garder le butin. D'autres diront que l'armée n'a pas suivi.`,
    choix: () => [
      { l: "Tenir la brèche et appeler l'armée", eff: { rel: { jerusalem: 6 } }, d: H + ". Des renforts viendront", fx: S => { S.flags.ascalon = 2; combat(S, "ascalon", { armee: 1 }); } },
      { l: "Entrer seuls, la ville sera à nous", eff: { accuse: "breche" }, d: H + ". Un gros butin, aucun renfort", fx: S => { S.flags.ascalon = 2; combat(S, "ascalon", { seuls: 1 }); } },
      { l: "Ressortir et attendre le roi", eff: { cohesion: -4 }, fx: S => { S.flags.ascalon = 2; siegeRoi(S, .8); } }],
  },
  damas54: {
    titre: "Damas ouvre ses portes", img: "couronne", statut: "avéré", codex: "nuraddin", avant: damasNur, quand: S => S.tour >= T(1154, 0) && nurLa(S) && S.prov.dam.r === "damas",
    texte: S => `Nur ad-Din a coupé le blé à Damas, puis promis du pain. Une femme juive a lancé une corde du haut du rempart, dit-on, et la ville s'est rendue presque sans combat. D'Alep à Bosra, la Syrie n'a plus qu'un seul maître.`,
    choix: () => [
      { l: "Traiter avec lui tout de suite", eff: { rel: { alep: 10 }, faveur: -2 }, d: "Trêve d'un an et demi", fx: S => { S.rel.treve_alep = S.tour + 6; } },
      { l: "Fortifier la Galilée", eff: { or: -40, force: { jerusalem: 10 }, rel: { jerusalem: 8 } } },
      { l: "Recueillir l'émir chassé et ses fidèles", eff: { se: 14, rel: { alep: -8 }, accuse: "infideles" } }],
  },
  nasr: {
    titre: "L'homme du Caire", img: "desert", statut: "débattu", codex: "nasr", quand: S => S.tour >= T(1154, 1) && S.prov.cai.r === "fatimides" && (S.prov.gaz.maison || S.prov.asc.maison),
    texte: S => `Le calife du Caire a été assassiné. Le meurtrier, Nasr, fils du vizir, fuyait vers la Syrie avec son père et son trésor. Vos hommes ont pris le convoi dans le désert.\n\nLa sœur du calife offre soixante mille pièces d'or pour l'avoir vivant. Lui demande un prêtre et apprend ses prières en latin.`,
    choix: () => [
      { l: "Le livrer dans une cage de fer", eff: { or: 170, faveur: -5, accuse: "nasr" } },
      { l: "Le garder et le faire instruire", eff: { faveur: 7, prestige: 2, rel: { fatimides: -14 } } },
      { l: "L'échanger contre des captifs francs", eff: { ch: 4, se: 12, prestige: 3, rel: { fatimides: 8 } } }],
  },
  plantagenet: {
    titre: "Un seul homme, de l'Écosse aux Pyrénées", img: "couronne", statut: "avéré", codex: "plantagenet", avant: plantagenet, quand: S => S.tour >= T(1154, 3),
    texte: S => `Henri Plantagenêt a vingt et un ans. Il tenait déjà l'Anjou, la Normandie et, par sa femme Aliénor, l'Aquitaine. Le voici roi d'Angleterre. Louis VII, dont il est le vassal, règne sur moins de terres que lui.`,
    choix: () => [
      { l: "Envoyer nos frères au couronnement", eff: { rel: { angleterre: 14, roi: -5 }, prestige: 2 } },
      { l: "Servir les deux rois, sans choisir", eff: { rel: { angleterre: 5, roi: 5 }, cohesion: 3 } },
      { l: "Rester fidèles au roi de France", eff: { rel: { roi: 14, angleterre: -10 } } }],
  },
  houle: {
    titre: "L'embuscade du lac Houlé", img: "epees", statut: "avéré", codex: "houle", quand: S => S.tour >= T(1157, 1) && nurLa(S) && tient(S, "gal") && S.prov.dam.r === "alep",
    texte: S => `L'armée rentrait de Banyas en ordre dispersé, les hommes à moitié désarmés. Nur ad-Din l'attendait au gué. ${roiJ(S)} a fui vers une tour. Autour de vous, on se rend par dizaines.\n\nCe jour-là, dans l'histoire, le Maître Bertrand de Blanquefort est pris.`,
    choix: S => { const c = chefGuerre(S), g = c ? val(c, "G") : 4, p = Math.min(.6, .12 + g * .045); return [
      { l: "Couvrir la fuite du roi", eff: { rel: { jerusalem: 18 }, prestige: 3, ch: -5, se: -8 }, d: "Un frère peut être pris", fx: S => { const f = chefGuerre(S); if (rnd(S) < .55 && f && f.id !== S.maitre) { prendre(S, f, "alep"); return `${f.nom} est resté le dernier. Il part pour Alep, attaché sur un chameau.`; } return "L'arrière-garde a tenu jusqu'à la nuit. On compte les absents."; } },
      { l: "Se replier en ordre, chacun pour soi", eff: { rel: { jerusalem: -8 }, ch: -2, cohesion: 2 } },
      { l: "Charger au centre, vers sa bannière", d: pct(p), fx: S => { if (rnd(S) < p) { appliquer(S, { prestige: 10, rel: { jerusalem: 12 } }); S.force.alep *= .88; retenir(S, "alep", 6, "Vous avez chargé quand tous fuyaient"); capturer(S, "alep", "Banyas"); return "Surpris à son tour, il recule. Personne n'attendait plus rien de cette journée."; } appliquer(S, { ch: -10, se: -12, prestige: -2 }); prendre(S, chefGuerre(S), "alep"); return "Ils se sont refermés sur vous comme une porte."; } }]; },
  },
  calatrava: {
    titre: "Calatrava est trop loin", img: "tour", statut: "avéré", codex: "calatrava", quand: S => S.tour >= T(1157, 3) && ouverte(S, "iberie"),
    texte: S => `Le roi de Castille a confié à l'Ordre la forteresse de Calatrava, au milieu de rien, face aux Almohades. On annonce une grande armée au printemps. Votre garnison compte trente hommes et un puits.`,
    choix: () => [
      { l: "Rendre la place au roi", eff: { rel: { leon: -8 }, cohesion: 3 }, d: "Dans l'histoire, un abbé la reprend et fonde son propre ordre" },
      { l: "La tenir, avec des renforts", eff: { oc: -70, rch: -4, prestige: 5, rel: { leon: 16 } }, d: "La frontière d'Espagne avance", fx: S => { const g = S.regions.iberie; g.front += 30; g.renfort = 4; if (!S.prov.tol.maison) S.prov.tol.maison = { niv: 2, ch: 0, se: 0, cmd: null }; noter(S, "Calatrava reste au Temple.", "bon"); } },
      { l: "La raser avant de partir", eff: { rel: { leon: -18 }, oc: 20 }, fx: S => { S.regions.iberie.front -= 10; } }],
  },
  schisme: {
    titre: "Deux papes", img: "clefs", statut: "avéré", codex: "schisme", avant: S => { S.flags.schisme = 1; }, quand: S => S.tour >= T(1159, 3),
    texte: S => `À Rome, deux cardinaux se sont arraché le même manteau. Alexandre III a l'appui des rois de France et d'Angleterre. Victor IV a celui de Frédéric Barberousse et de ses lances. L'Ordre n'a qu'un maître sur terre : le pape. Lequel ?`,
    choix: () => [
      { l: "Reconnaître Alexandre III", eff: { faveur: 12, rel: { roi: 6, angleterre: 6, empire: -26 } } },
      { l: "Reconnaître Victor IV", eff: { faveur: -22, rel: { empire: 32, roi: -8, angleterre: -8 }, accuse: "privileges" } },
      { l: "Attendre de voir qui reste debout", eff: { faveur: -7, cohesion: -2 } }],
  },
  tomar: {
    titre: "Un château au-dessus du Nabão", img: "tour", statut: "avéré", codex: "tomar", quand: S => S.tour >= T(1160, 0) && ouverte(S, "iberie") && S.prov.por.r === "portugal",
    texte: S => `${nommeOu(S, "Gualdim Pais", "Le commandeur du Portugal")} a rapporté de Terre sainte des idées de murs talutés et de donjon isolé. Il a trouvé une colline au bord du Nabão et demande de l'or, des maçons et la paix.`,
    choix: () => [
      { l: "Qu'il bâtisse Tomar", eff: { oc: -60, prestige: 6, rel: { portugal: 18 } }, d: "Un château au Portugal", fx: S => { S.prov.por.maison = { niv: 3, ch: 0, se: 0, cmd: null }; S.regions.iberie.front += 20; noter(S, "Le Temple commence le château de Tomar.", "bon"); } },
      { l: "Qu'il envoie plutôt ses hommes en Orient", eff: { rch: 6, rse: 10, rel: { portugal: -10 } }, fx: S => { S.regions.iberie.front -= 15; } }],
  },
  gisors: {
    titre: "Deux châteaux, deux rois", img: "tour", statut: "avéré", codex: "gisors", quand: S => S.tour >= T(1160, 2) && S.flags.plantagenet,
    texte: S => `Trois Templiers gardent Gisors et Néaufles, en dépôt, jusqu'au mariage de Marguerite de France et d'Henri, fils du roi d'Angleterre. Henri II vient de marier les enfants. Elle a deux ans, il en a cinq. Il réclame les clefs. Louis VII crie à la trahison.`,
    choix: () => [
      { l: "Rendre les châteaux, le mariage est valable", eff: { rel: { angleterre: 24, roi: -28 }, envie: { roi: 20 }, oc: 40 }, d: "Louis VII chasse les trois frères" },
      { l: "Les garder jusqu'à l'accord des deux rois", eff: { rel: { angleterre: -10, roi: -6 }, prestige: 4, accuse: "coffres" } },
      { l: "Les remettre à Louis VII", eff: { rel: { roi: 24, angleterre: -26 }, envie: { angleterre: 16 } } }],
  },
  boqaa: {
    titre: "Le camp de Nur ad-Din", img: "desert", statut: "avéré", codex: "boqaa", quand: S => S.tour >= T(1163, 1) && nurLa(S) && tient(S, "cra") && !(S.rel.treve_alep > S.tour),
    texte: S => `Nur ad-Din assiège les alentours du Crac. Des pèlerins d'Aquitaine viennent de débarquer, des Grecs aussi. ${nommeOu(S, "Gilbert de Lacy", "Le commandeur de Tripoli")} revient d'une reconnaissance : à midi, le camp dort. Pas un garde sur la crête.`,
    choix: () => [
      { l: "Frapper à l'heure la plus chaude", d: H + ". Nur ad-Din peut être pris", fx: S => combat(S, "boqaa", { ratio: .9 }) },
      { l: "Laisser les princes mener l'attaque", eff: { rel: { tripoli: 10, antioche: 6 }, prestige: 2, force: { alep: -10 } } },
      { l: "Le faire prévenir discrètement", eff: { accuse: "infideles", rel: { tripoli: -10 } }, d: "Il saura qui l'a sauvé", fx: S => { retenir(S, "alep", 26, "Vous l'avez averti à la Bocquée", true); } }],
  },
  harim: {
    titre: "La retraite était feinte", img: "epees", statut: "avéré", codex: "harim", quand: S => S.tour >= T(1164, 1) && nurLa(S) && tient(S, "ant") && S.prov.ant.r === "antioche",
    texte: S => `Nur ad-Din assiège Harim. À l'approche des princes, il a levé le camp. Bohémond d'Antioche, Raymond de Tripoli et le duc grec de Cilicie galopent derrière lui en désordre. Un vieux chevalier supplie qu'on s'arrête. Personne n'écoute.`,
    choix: S => { const p = Math.min(.45, .08 + hommesOrient(S).ch / 500); return [
      { l: "Suivre les princes", d: pct(p), fx: S => { if (rnd(S) < p) { appliquer(S, { prestige: 12, rel: { antioche: 16, tripoli: 12 } }); S.force.alep *= .75; return "Le piège se referme trop tard. Vos escadrons, restés groupés, ouvrent la nasse et la poursuite devient victoire."; } perdre(S, .35, .8); harim(S); return "Ils les ont massacrés comme on abat des arbres. Soixante Templiers sont tombés au centre. Sept reviennent."; } },
      { l: "Retenir nos escadrons", eff: { rel: { antioche: -14, tripoli: -10 }, cohesion: 5, accuse: "abandon" }, fx: S => { harim(S); } },
      { l: "Couvrir leur retraite", eff: { ch: -8, se: -10, rel: { antioche: 18 } }, fx: S => { harim(S, 1); return "Bohémond a été pris, mais une partie de l'armée a pu rentrer dans Antioche."; } }]; },
  },
  grotte: {
    titre: "Douze hommes à la corde", img: "sceau", statut: "avéré", codex: "grotte", quand: S => S.tour >= T(1166, 1) && tient(S, "jer") && hommesOrient(S).ch >= 14,
    texte: S => `Des Templiers gardaient une grotte fortifiée au-delà du Jourdain. Assiégés, ils l'ont rendue. ${roiJ(S)} arrivait à leur secours. Fou de rage, il a fait dresser une potence et parle d'y pendre douze frères.\n\nSelon vos privilèges, seul le pape peut les juger.`,
    choix: () => [
      { l: "En appeler à Rome", eff: { rel: { jerusalem: -20 }, faveur: 4, cohesion: 8, ch: -2 }, d: "Le roi en pend quand même deux" },
      { l: "Laisser faire la justice du roi", eff: { rel: { jerusalem: 14 }, cohesion: -12, ch: -6, se: -6 } },
      { l: "Les juger nous-mêmes, devant lui", eff: { rel: { jerusalem: -4 }, prestige: 3, ch: -3 } }],
  },
  calife: {
    titre: "Le gant du calife", img: "couronne", statut: "avéré", codex: "foucher", quand: S => S.tour >= T(1167, 0) && S.prov.cai.r === "fatimides" && tient(S, "jer"),
    texte: S => `Chawar, le vizir, a peur de Chirkouh et paie les Francs pour le défendre. Hugues de Césarée et ${nommeOu(S, "Geoffroy Foucher", "un frère du Temple")} traversent des cours de marbre, des jardins, des oiseaux inconnus, jusqu'à un rideau d'or. Le calife a seize ans. Il tend une main gantée. Hugues exige la main nue.`,
    choix: () => [
      { l: "Attendre qu'il ôte son gant", eff: { prestige: 6, rel: { fatimides: 20 }, renteOr: 5 }, d: "Après un long silence, il sourit et accepte" },
      { l: "Se contenter du gant", eff: { rel: { fatimides: 28 }, or: 80 } },
      { l: "Compter les gardes et les portes", eff: { force: { fatimides: -8 }, rel: { fatimides: 6 } }, d: "Cela pourrait servir au roi", fx: S => { S.flags.portes = 1; } }],
  },
  egypte: {
    titre: "Le roi veut l'Égypte", img: "epees", statut: "avéré", codex: "egypte", quand: S => S.tour >= T(1168, 2) && S.prov.cai.r === "fatimides" && tient(S, "jer") && tient(S, "jaf"),
    texte: S => `${roiJ(S)} a juré la paix au vizir. Il veut maintenant rompre et prendre Le Caire. L'Hôpital marche avec lui. Il attend la réponse du Temple.\n\nDans l'histoire, l'Ordre refuse, l'expédition échoue et l'Égypte appelle à l'aide le général de Nur ad-Din.`,
    choix: S => { const p = Math.min(.62, .16 + hommesOrient(S).ch / 480 + (S.flags.portes ? .12 : 0) + (S.croise ? .15 : 0)); return [
      { l: "Refuser : un serment est un serment", eff: { rel: { jerusalem: -18, fatimides: 14 }, prestige: 5, cohesion: 4 } },
      { l: "Marcher sur Le Caire avec le roi", eff: { rel: { jerusalem: 18 }, accuse: "parjure" }, d: pct(p) + ". L'histoire peut basculer", fx: S => { if (rnd(S) < p) { perdre(S, .5, .25); for (const i of ["cai", "dmt"]) changerMain(S, i, "jerusalem"); S.flags.egypte = 1; S.force.fatimides *= .4; appliquer(S, { prestige: 22, or: 260 }); if (!S.prov.dmt.maison) maisonOffre(S, "dmt", 1, 6, 12); noter(S, "Le Caire est pris. Un roi franc règne sur le Nil.", "bon"); return "Le Caire brûle trois jours, puis se rend. Chirkouh, arrivé trop tard, regarde la fumée depuis le désert. À ses côtés, son neveu Yusuf ne dit rien."; } perdre(S, .45, .5); appliquer(S, { prestige: -6 }); return "Bilbeis est prise et massacrée. Après cela, tout le pays préfère n'importe quel maître aux Francs. L'armée rentre les mains vides."; } },
      { l: "Lui prêter l'or, pas les hommes", eff: { or: -120, rel: { jerusalem: 8 } }, d: "160 besants à rendre dans deux ans", fx: S => { devoir(S, "jerusalem", 160); } }]; },
  },
  chirkouh: {
    titre: "Un Kurde au Caire", img: "couronne", statut: "avéré", codex: "saladin", avant: saladin, quand: S => S.tour >= T(1169, 0) && S.prov.cai.r === "fatimides" && vifR(S, "saladin"),
    texte: S => `Chirkouh est entré au Caire. Chawar a perdu la tête, au sens propre. Deux mois plus tard, Chirkouh meurt d'avoir trop mangé et le calife choisit pour vizir son neveu, qu'il croit faible : Yusuf, trente et un ans, qu'on appelle Salah ad-Din.\n\nVos marchands le disent généreux, timide et bon joueur de polo.`,
    choix: S => { const p = Math.min(.4, .1 + hommesOrient(S).ch / 700 + S.rel.byzance / 300); return [
      { l: "Lui envoyer un présent et un homme qui sait écouter", eff: { or: -30 }, d: "Vous serez les premiers Francs qu'il connaîtra", fx: S => { retenir(S, "ayyoub", 16, "Vous l'avez traité en prince quand on le croyait faible", true); (S.sait ||= {}).ayyoub = S.tour + 12; return "Votre envoyé rentre songeur. « Il pose peu de questions, dit-il, mais il se souvient de toutes les réponses. »"; } },
      { l: "Attaquer Damiette avec la flotte grecque", eff: { or: -60, rel: { byzance: 10 } }, d: pct(p), fx: S => { if (rnd(S) < p) { changerMain(S, "dmt", "jerusalem"); maisonOffre(S, "dmt", 1, 5, 10); appliquer(S, { prestige: 14 }); retenir(S, "ayyoub", -10, "Vous lui avez pris Damiette", true); return "La chaîne du port cède au cinquantième jour. Damiette est franque."; } perdre(S, .35, .3); appliquer(S, { prestige: -3 }); return "Les Grecs ont des vivres pour trois mois, les Francs pour la vie entière. On se dispute, il pleut, on rentre."; } },
      { l: "Doubler les murs de Gaza", eff: { or: -50, se: 10 }, fx: S => { const m = S.prov.gaz.maison; if (m) m.niv = Math.min(3, m.niv + 1); } },
      { l: "Attendre. Il ne durera pas", eff: { cohesion: 1 } }]; },
  },
  gaza70: {
    titre: "Saladin devant Gaza", img: "epees", statut: "avéré", codex: "saladin", quand: S => S.tour >= T(1170, 3) && salaLa(S) && tient(S, "gaz") && S.prov.gaz.maison && !(S.rel.treve_ayyoub > S.tour),
    texte: S => `Il a d'abord frappé Daron, puis il est monté vers Gaza. Pour la première fois, vos guetteurs voient ses étendards jaunes. Les gens de la ville basse supplient qu'on leur ouvre la citadelle. Il n'y a pas de place pour tous.`,
    choix: () => [
      { l: "Ouvrir la citadelle à tous", eff: { prestige: 6, se: -6 }, d: "Il attaque cette saison", fx: S => { gazaAttaque(S, .85); retenir(S, "ayyoub", 6, "Vous avez ouvert vos portes aux petites gens"); } },
      { l: "Garder les portes closes", eff: { prestige: -7, cohesion: -3 }, d: "Il attaque cette saison", fx: S => gazaAttaque(S, .7) },
      { l: "Sortir et brûler ses vivres", eff: { ch: -4, se: -4 }, d: "Il renonce, furieux", fx: S => { S.force.ayyoub -= 6; retenir(S, "ayyoub", -6, "Vous avez brûlé ses vivres devant Gaza"); } }],
  },
  becket: {
    titre: "La pénitence du roi Henri", img: "coffre", statut: "avéré", codex: "becket", quand: S => S.tour >= T(1172, 1) && S.flags.plantagenet,
    texte: S => `Quatre chevaliers d'Henri II ont tué l'archevêque Thomas Becket dans sa cathédrale. Pour être pardonné, le roi promet de payer au Temple l'entretien de deux cents chevaliers pendant un an. Les premiers coffres arrivent à Jérusalem. Ils portent son sceau, et une consigne : n'y toucher qu'avec son accord.`,
    choix: () => [
      { l: "Garder les coffres scellés", eff: { rel: { angleterre: 8 }, prestige: 2 }, d: "Un trésor en réserve pour les mauvais jours", fx: S => { S.flags.tresorHenri = 1; } },
      { l: "Armer des hommes tout de suite", eff: { ch: 12, se: 24, rel: { angleterre: -8 } } },
      { l: "Exiger qu'il vienne en personne", eff: { faveur: 4, rel: { angleterre: -12 }, envie: { angleterre: 8 } } }],
  },
  mesnil: {
    titre: "L'envoyé du Vieux de la Montagne", img: "epees", statut: "avéré", codex: "mesnil", quand: S => S.tour >= T(1173, 2) && tient(S, "tri") && tient(S, "jer"),
    texte: S => `Le chef des Assassins négociait avec ${roiJ(S)} et parlait même de baptême. Il aurait cessé de payer tribut au Temple. Son envoyé rentrait avec un sauf-conduit royal. ${nommeOu(S, "Gautier du Mesnil", "Un frère borgne nommé Gautier")} l'a tué dans un défilé.\n\nLe roi exige le coupable.`,
    choix: () => [
      { l: "Il a déjà reçu sa pénitence. Le reste regarde le pape", eff: { rel: { jerusalem: -24 }, cohesion: 6, accuse: "envoye" }, d: "Le roi le fera enlever de force" },
      { l: "Le livrer au roi", eff: { rel: { jerusalem: 14 }, cohesion: -9, faveur: -4 }, fx: livrerGautier },
      { l: "Payer le prix du sang et envoyer des excuses", eff: { or: -70, rel: { jerusalem: 4 }, prestige: 2 }, d: "Le Vieux acceptera l'or" }],
  },
  nur74: {
    titre: "Deux morts en un été", img: "couronne", statut: "avéré", codex: "lepreux", ctx: S => ({ nur: nurLa(S) }), avant: finNur, quand: S => S.tour >= T(1174, 1) && tient(S, "jer"),
    texte: (S, c) => `${c.nur ? "Nur ad-Din est mort en mai d'une angine. " : ""}Amaury est mort en juillet d'une fièvre. ${c.nur ? "Son ennemi laissait un fils de onze ans. Lui aussi laisse un enfant" : "Il laisse un fils de treize ans"}, Baudouin. Il est vif, têtu, excellent cavalier. Son bras droit ne sent plus la douleur : son maître, Guillaume de Tyr, a compris avant les autres. Le roi est lépreux.`,
    choix: () => [
      { l: "Jurer fidélité à l'enfant", eff: { rel: { jerusalem: 18 }, cohesion: 3 } },
      { l: "Pousser Raymond de Tripoli à la régence", eff: { rel: { tripoli: 20, jerusalem: 4 } }, fx: S => { delete S.flags.captif_tripoli; } },
      { l: "Profiter du deuil à Alep et à Damas", eff: { or: 60, force: { alep: -14 }, prestige: 2 } }],
  },
  damas74: {
    titre: "Sept cents cavaliers pour une capitale", img: "couronne", statut: "avéré", codex: "saladin", avant: damasSaladin, quand: S => S.tour >= T(1174, 2) && salaLa(S) && S.prov.dam.r === "alep" && S.tetes.alep?.id !== "nur",
    texte: S => `Saladin a quitté Le Caire avec sept cents cavaliers et autant de sacs d'or. Damas lui a ouvert ses portes. Il dit agir au nom du jeune fils de Nur ad-Din. À Alep, on n'en croit pas un mot. Le royaume est pris entre l'Égypte et la Syrie, et c'est le même homme des deux côtés.`,
    choix: () => [
      { l: "Aider Alep contre lui", eff: { or: -50, force: { alep: 16 } }, d: "Alep respectera l'Ordre", fx: S => { retenir(S, "alep", 20, "Vous l'avez aidé contre Saladin"); retenir(S, "ayyoub", -10, "Vous avez soutenu Alep"); } },
      { l: "Traiter avec Saladin", eff: { or: -30, faveur: -3 }, d: "Trêve de deux ans", fx: S => { S.rel.treve_ayyoub = S.tour + 8; retenir(S, "ayyoub", 10, "Une trêve jurée"); } },
      { l: "Laisser les loups se mordre", eff: { cohesion: 3 }, fx: S => { S.force.ayyoub -= 8; } }],
  },
  montgisard: {
    titre: "Le roi lépreux sort d'Ascalon", img: "couronne", statut: "avéré", codex: "montgisard", quand: S => S.tour >= T(1177, 2) && salaLa(S) && tient(S, "asc") && tient(S, "jer") && !(S.rel.treve_ayyoub > S.tour),
    texte: S => `Toute l'armée est partie dans le nord. Saladin l'a su et monte d'Égypte droit sur Jérusalem. Il a laissé derrière lui ${roiJ(S)}, enfermé dans Ascalon avec quelques centaines de chevaliers. Une erreur.\n\nLe roi vous écrit de quitter Gaza et de le rejoindre. Il a signé de la main gauche.`,
    choix: () => [
      { l: "Rejoindre le roi et charger", eff: { rel: { jerusalem: 10 } }, d: H, fx: S => combat(S, "montgisard", { ratio: 1.3 }) },
      { l: "Rentrer défendre Jérusalem", eff: { rel: { jerusalem: -12 }, accuse: "abandon" }, d: "Il attaquera la ville cette saison", fx: S => { creerMenace(S, "ayyoub", "jer", "campagne", S.force.ayyoub * 1.15).tete = 1; } },
      { l: "Tenir Gaza sans bouger", eff: { rel: { jerusalem: -18 }, prestige: -5, accuse: "abandon" }, fx: S => { S.prov.jaf.rav = 4; S.prov.jer.inf = Math.min(96, S.prov.jer.inf + 20); return "Le roi l'a emporté sans vous, à un contre dix. On raconte la bataille devant vos frères en les regardant."; } }],
  },
  gue78: {
    titre: "Un château au gué de Jacob", img: "tour", statut: "avéré", codex: "chastellet", quand: S => S.tour >= T(1178, 2) && salaLa(S) && tient(S, "gal") && S.prov.dam.r === "ayyoub",
    texte: S => `Le gué de Jacob est à une journée de Damas. Qui le tient tient la route. Le roi et l'Ordre y montent un mur de dix pas d'épaisseur. Saladin a d'abord offert soixante mille dinars pour qu'on s'arrête. Il en propose maintenant cent mille.`,
    choix: () => [
      { l: "Bâtir, quoi qu'il offre", eff: { or: -90, prestige: 7, rel: { jerusalem: 12 } }, d: "Il viendra lui-même l'an prochain", fx: S => { S.flags.chastellet = "bati"; maisonOffre(S, "gal", 2, 8, 16); retenir(S, "ayyoub", -10, "Vous avez bâti au gué de Jacob"); } },
      { l: "Prendre les cent mille dinars", eff: { or: 280, rel: { jerusalem: -14 }, accuse: "infideles" }, fx: S => { retenir(S, "ayyoub", 16, "Vous avez accepté son offre et tenu parole", true); } },
      { l: "Bâtir ailleurs, en silence", eff: { or: -50 }, d: "Une maison en Galilée", fx: S => maisonOffre(S, "gal", 1, 5, 10) }],
  },
  lombers: {
    titre: "Bons hommes et évêques", img: "sceau", statut: "avéré", codex: "lombers", quand: S => S.tour >= T(1165, 1) && S.tour <= T(1167, 0),
    texte: S => `À Lombers, près d'Albi, on a fait asseoir face à face des évêques et des gens que l'on appelle ici les bons hommes. Toute la noblesse du pays était là pour entendre. Les évêques posaient les questions. Les autres ont répondu par l'Évangile, en langue d'oc, et la foule comprenait tout.\n\nQuand on leur a demandé de jurer qu'ils disaient vrai, ils ont refusé : il est écrit de ne pas jurer. ${S.faits.tisserands ? "Votre frère quêteur a reconnu deux des tisserands d'autrefois." : "Le vicomte Trencavel a fait semblant de regarder ailleurs."}`,
    choix: () => [
      { l: "Témoigner pour les évêques", eff: { faveur: 6, lien: { toul: -8, car: -8 } } },
      { l: "Rappeler que les Templiers non plus n'aiment pas les serments", eff: { lien: { toul: 8, car: 9, lan: 4 }, faveur: -4 }, d: "On sourit dans les bancs" },
      { l: "Ne rien dire, et noter qui était assis où", eff: { oc: 25, cohesion: 2 }, d: "Des deux côtés, des donateurs" }],
  },
  felix: {
    titre: "Un évêque venu de Constantinople", img: "livre", statut: "débattu", codex: "felix", quand: S => S.tour >= T(1167, 1) && S.tour <= T(1169, 0),
    texte: () => `Un marchand jure avoir vu, à Saint-Félix, entre Toulouse et Castelnaudary, une assemblée immense. Un homme venu d'Orient, Niquinta, y aurait donné le baptême de l'Esprit et tracé les limites d'évêchés, comme on borne des champs.\n\n« Une Église entière, frère. Avec ses évêques. Dans vos vignes. »`,
    choix: () => [
      { l: "Prévenir Rome", eff: { faveur: 5, lien: { toul: -6 } } },
      { l: "Demander d'abord une preuve", eff: { cohesion: 3 }, fx: () => "Il a promis un parchemin. On l'attendra cinq cents ans : le seul texte qui raconte cette assemblée paraît en 1660." },
      { l: "Demander à Niquinta des nouvelles de Constantinople", eff: { rel: { byzance: 4 }, faveur: -3 } }],
  },
  maurand: {
    titre: "Pierre Maurand, bourgeois et pénitent", img: "clefs", statut: "avéré", codex: "maurand", quand: S => S.tour >= T(1178, 2) && S.tour <= T(1180, 0),
    texte: S => `Le cardinal de Saint-Chrysogone et l'abbé de Clairvaux sont entrés à Toulouse sous les sifflets. Il leur fallait un nom : ce fut Pierre Maurand, l'un des hommes les plus riches de la ville, une tour, des moulins, et de drôles d'idées sur l'hostie. On l'a fouetté d'église en église.\n\nSa peine : trois ans à servir les pauvres à Jérusalem. C'est au Temple de l'y conduire.${S.prov.jer?.r === "ayyoub" ? " Sauf que Jérusalem n'est plus à nous." : ""}`,
    choix: () => [
      { l: "L'embarquer, et le traiter en pèlerin", eff: { lien: { toul: 12 }, prestige: 2 }, fx: () => "Il a lavé des pieds pendant trois ans sans se plaindre. On dit qu'à son retour, Toulouse l'a élu consul." },
      { l: "Lui proposer d'acheter sa peine", eff: { oc: 90, accuse: "avarice" }, d: "On finira par le savoir" },
      { l: "Le livrer à la garde du cardinal", eff: { faveur: 7, lien: { toul: -10 } } }],
  },
  latran: {
    titre: "Le procès du Latran", img: "clefs", statut: "avéré", codex: "latran", quand: S => S.tour >= T(1179, 0) && S.priv.omne,
    texte: S => `Trois cents évêques sont réunis à Rome. L'archevêque Guillaume de Tyr est venu de loin pour vous accuser. Vos chapelains disent la messe dans des villes interdites, vos sonneurs couvrent les siennes, vos quêteurs enterrent des excommuniés contre un don.`,
    choix: () => [
      { l: "Céder sur les églises et les sépultures", eff: { faveur: 8, renteOc: -4, cohesion: -3 } },
      { l: "Défendre chaque ligne de nos bulles", eff: { faveur: -8, cohesion: 6, accuse: "privileges" } },
      { l: "Offrir une rente à chaque cardinal qui bâille", eff: { oc: -90, faveur: 3 }, d: "Le canon est adouci", fx: S => { if (rnd(S) < .35) { accuser(S, "privileges"); return "L'un d'eux a parlé. On rit de vous dans les couloirs, mais le texte est passé, bien rogné."; } } }],
  },
  litani: {
    titre: "Trop tôt, trop vite", img: "epees", statut: "avéré", codex: "litani", quand: S => S.tour >= T(1179, 1) && salaLa(S) && tient(S, "gal") && S.prov.dam.r === "ayyoub" && !(S.rel.treve_ayyoub > S.tour),
    texte: S => `Marj Ayoun, 10 juin. Vos éclaireurs ont balayé un parti de fourrageurs. Le comte de Tripoli s'arrête sur une hauteur pour souffler. Au bout de la plaine, une poussière monte. ${M(S)} voit l'occasion d'en finir.`,
    choix: S => { const p = Math.min(.5, .1 + hommesOrient(S).ch / 600 + (S.force.ayyoub < 60 ? .12 : 0)); return [
      { l: "Charger sans attendre le roi", d: pct(p) + ". Le Maître est en première ligne", fx: S => { if (rnd(S) < p) { S.force.ayyoub *= .82; appliquer(S, { prestige: 11, rel: { jerusalem: 8 } }); capturer(S, "ayyoub", "Marj Ayoun"); return "Ils n'ont pas eu le temps de se former. La plaine est à vous et le butin déborde des chariots."; } perdre(S, .4, .6); appliquer(S, { prestige: -6 }); if (S.lieu === "or" && !(S.voyage > S.tour)) { declencher(S, "refus", { f: S.maitre }); S.file.unshift(S.file.pop()); } else prendre(S, chefGuerre(S), "ayyoub"); return "Ce n'était pas des fourrageurs. C'était toute l'armée."; } },
      { l: "Attendre l'infanterie", eff: { cohesion: 3, ch: -2, se: -3 } },
      { l: "Se replier sur le Chastellet", eff: { rel: { jerusalem: -6 }, prestige: -1 } }]; },
  },
  refus: {
    titre: "Le Maître est pris", img: "sceau", statut: "avéré", codex: "litani",
    texte: (S, c) => `${S.freres[c.f].nom} est dans une cellule de Damas. Saladin propose de l'échanger contre un de ses neveux. La réponse du Maître tient en une ligne : un Templier ne donne pour rançon que sa ceinture et son couteau.`,
    choix: (S, c) => [
      { l: "Respecter sa volonté", eff: { prestige: 9, cohesion: 6 }, d: "Il ne reviendra pas. Une élection suivra", fx: S => { retenir(S, "ayyoub", 8, "Votre Maître a refusé d'être échangé"); mourir(S, S.freres[c.f], "est mort en captivité à Damas"); } },
      { l: "L'échanger malgré lui", eff: { or: -140, cohesion: -7, prestige: -4 }, d: "Il revient, amer", fx: S => { const f = S.freres[c.f]; f.blesse = S.tour + 3; memoire(S, f, "Racheté contre sa volonté."); } }],
  },
  mine: {
    titre: "La mine sous le Chastellet", img: "flamme", statut: "avéré", codex: "chastellet", quand: S => S.tour >= T(1179, 2) && S.flags.chastellet === "bati" && salaLa(S) && tient(S, "gal"),
    texte: S => `Saladin est là. Ses sapeurs ont creusé vingt coudées sous la tour, puis le feu s'est éteint et il a offert un dinar par seau d'eau pour noyer les braises et recommencer. Le roi réunit l'armée à Tibériade. Il lui faut encore quelques jours.`,
    choix: () => [
      { l: "Tenir jusqu'au dernier", d: H, fx: S => combat(S, "chastellet", { ratio: 1.3 }) },
      { l: "Sortir de nuit et brûler ce qui reste", eff: { prestige: -5, cohesion: -4, ch: -4 }, fx: S => { S.flags.chastellet = "brule"; const m = S.prov.gal.maison; if (m) m.niv = 1; } },
      { l: "Rendre la place contre la vie sauve", eff: { prestige: -8, cohesion: -8 }, fx: S => { S.flags.chastellet = "rendu"; const m = S.prov.gal.maison; if (m) m.niv = 1; retenir(S, "ayyoub", 8, "Vous avez rendu le Chastellet sans verser plus de sang"); } }],
  },
  treve80: {
    titre: "La trêve du roi", img: "sceau", statut: "avéré", codex: "lepreux", quand: S => S.tour >= T(1180, 0) && salaLa(S) && tient(S, "jer") && !(S.rel.treve_ayyoub > S.tour),
    texte: S => `La sécheresse a vidé les greniers des deux côtés. ${roiJ(S)} et Saladin ont signé deux ans de trêve, d'égal à égal. C'est la première fois qu'un roi de Jérusalem n'obtient aucun avantage. Le Temple n'est lié que s'il jure lui aussi.`,
    choix: () => [
      { l: "Jurer avec le roi", eff: { rel: { jerusalem: 8 }, faveur: -2 }, d: "Trêve de deux ans", fx: S => { S.rel.treve_ayyoub = S.tour + 8; retenir(S, "ayyoub", 10, "Une trêve jurée"); } },
      { l: "Le Temple ne jure qu'au pape", eff: { rel: { jerusalem: -12 }, cohesion: 4, prestige: 2 } }],
  },
  merrouge: {
    titre: "Des navires dans le désert", img: "nef", statut: "avéré", codex: "renaud", quand: S => S.tour >= T(1182, 3) && salaLa(S) && tient(S, "mon"),
    texte: S => `Renaud de Châtillon, seigneur d'Outre-Jourdain, a fait porter des galères en pièces détachées, à dos de chameau, jusqu'à la mer Rouge. Ses équipages brûlent les bateaux des pèlerins de La Mecque et parlent de marcher sur Médine. Saladin a juré de le tuer de sa main.`,
    choix: () => [
      { l: "Le condamner à voix haute", eff: { rel: { jerusalem: -8 }, prestige: 2 }, fx: S => { retenir(S, "ayyoub", 12, "Vous avez condamné le raid de Renaud"); } },
      { l: "Lui avancer de l'or contre une part", eff: { or: 70 }, d: "Saladin l'apprendra", fx: S => { retenir(S, "ayyoub", -28, "Vous avez payé les galères de Renaud", true); } },
      { l: "Ne rien dire", eff: {}, d: "Le silence sera remarqué", fx: S => { retenir(S, "ayyoub", -6, "Vous vous êtes tus sur la mer Rouge"); } }],
  },
  verone: {
    titre: "Les clefs de Jérusalem", img: "clefs", statut: "avéré", codex: "londres", quand: S => S.tour >= T(1184, 1) && tient(S, "jer"),
    texte: S => `Le roi est presque aveugle et son héritier a sept ans. Le patriarche Héraclius part pour l'Occident avec les Maîtres des deux ordres. Il emporte les clefs du Saint-Sépulcre et celles de la ville, pour les offrir au roi qui voudra venir.\n\nDans l'histoire, Arnaud de Torroja meurt en chemin, à Vérone.`,
    choix: S => { const m = maitre(S), a = annee(S) - m.ne, p = Math.min(.6, .1 + Math.max(0, a - 50) * .018); return [
      { l: "Le Maître ira", eff: { prestige: 5, faveur: 6 }, d: `Voyage dangereux pour un homme de ${a} ans`, fx: S => { S.flags.ambassade = 2; if (rnd(S) < p) { mourir(S, m, "est mort en ambassade à Vérone"); return `${m.nom} tombe malade en Lombardie. On l'enterre à Vérone.`; } } },
      { l: "Envoyer le plus éloquent des frères", eff: { prestige: 2, faveur: 3 }, fx: S => { S.flags.ambassade = 1; } },
      { l: "Garder tout le monde ici", eff: { cohesion: 3, faveur: -3 } }]; },
  },
  londres: {
    titre: "La rotonde de Londres", img: "tour", statut: "avéré", codex: "londres", quand: S => S.tour >= T(1185, 0) && S.flags.ambassade && S.flags.plantagenet,
    texte: S => `Le patriarche a consacré l'église ronde du Temple de Londres, puis il a posé les clefs de Jérusalem aux pieds d'Henri II. Le roi l'a relevé, très ému, puis il a consulté ses barons. Il ne viendra pas. Il donnera de l'argent.`,
    choix: S => [
      { l: "Prendre l'argent, le sceller avec le reste", eff: { rel: { angleterre: 10 } }, d: "Le trésor d'Henri grossit", fx: S => { S.flags.tresorHenri = (S.flags.tresorHenri || 0) + 1; } },
      { l: "Lui rappeler devant tous le sang de Becket", eff: { or: 120, rel: { angleterre: -18 }, envie: { angleterre: 14 }, prestige: 3 } },
      { l: "Recruter dans ses comtés", eff: { rch: 12, rse: 20, rel: { angleterre: -6 } } }],
  },
  guy: {
    titre: "La couronne de Sibylle", img: "couronne", statut: "avéré", codex: "guy", quand: S => S.tour >= T(1186, 2) && tient(S, "jer"),
    texte: S => `Baudouin IV est mort l'an passé, l'enfant Baudouin V cet été. Les insignes royaux dorment dans un coffre à trois clefs. L'une est à l'Hôpital, l'une au patriarche, l'une à vous. Sibylle, sœur du roi lépreux, attend dans l'église. Elle promet d'écarter son mari Guy de Lusignan, que personne ne veut, puis de choisir librement un époux. Tout le monde a compris.`,
    choix: () => [
      { l: "Tourner la clef pour Guy et Sibylle", eff: { rel: { jerusalem: 24, tripoli: -30 }, accuse: "couronne" }, fx: S => { S.flags.parti = "guy"; } },
      { l: "Soutenir Raymond de Tripoli", eff: { rel: { tripoli: 26, jerusalem: -22 } }, d: "Il connaît Saladin et parle sa langue", fx: S => { S.flags.parti = "raymond"; } },
      { l: "Jeter la clef par la fenêtre, comme l'Hospitalier", eff: { rel: { jerusalem: -6 }, prestige: 3, faveur: 3 }, d: "Ils forceront le coffre", fx: S => { S.flags.parti = "aucun"; } }],
  },
  caravane: {
    titre: "La caravane de trop", img: "desert", statut: "avéré", codex: "renaud", quand: S => S.tour >= T(1186, 3) && salaLa(S) && tient(S, "mon"),
    texte: S => `Trêve ou pas, Renaud de Châtillon a pris une grande caravane sur la route du Caire à Damas, marchands et escorte. Saladin réclame justice au roi. Le roi réclame à Renaud. Renaud répond qu'il est maître chez lui.`,
    choix: S => [
      { l: "Reprendre le butin par la force et le rendre", eff: { ch: -4, rel: { jerusalem: -6 }, prestige: 5 }, fx: S => { retenir(S, "ayyoub", 24, "Vous avez rendu sa caravane", true); return "Renaud a cédé devant vos bannières en crachant par terre. Le convoi repart pour Damas, presque complet."; } },
      { l: "Payer le dommage nous-mêmes", eff: { or: -130 }, fx: S => { retenir(S, "ayyoub", 16, "Vous avez payé pour la caravane"); } },
      { l: "Un infidèle n'a pas de justice à demander", eff: { rel: { jerusalem: 8 }, cohesion: 3 }, fx: S => { delete S.rel.treve_ayyoub; retenir(S, "ayyoub", -24, "Vous avez couvert Renaud", true); } }],
  },
  cresson: {
    titre: "Des milliers de cavaliers en Galilée", img: "epees", statut: "avéré", codex: "cresson", quand: S => S.tour >= T(1187, 0) && salaLa(S) && tient(S, "gal") && !(S.rel.treve_ayyoub > S.tour) && avis(S, tete(S, "ayyoub")) < 40,
    texte: S => `1er mai. Une grande troupe traverse la Galilée avec l'accord de Raymond de Tripoli : une journée, sans toucher un village. Votre ambassade se trouve sur sa route, avec cent trente chevaliers. Le Maître de l'Hôpital veut se retirer. ${nommeOu(S, "Jacques de Mailly", "Votre maréchal")} aussi.\n\nGérard de Ridefort lui aurait répondu : « Vous tenez trop à cette tête blonde. »`,
    choix: () => [
      { l: "Charger", d: H, fx: S => combat(S, "cresson", { ratio: 1.6 }) },
      { l: "Se retirer sans un mot", eff: { cohesion: -5, prestige: -2 }, d: "Cent trente chevaliers de plus pour l'été", fx: S => { S.flags.sages = 1; } },
      { l: "Fermer Nazareth et les regarder passer", eff: { prestige: 2, rel: { tripoli: 8 } }, fx: S => { S.flags.sages = 1; } }],
  },
  hattin: {
    titre: "Le conseil de Séphorie", img: "couronne", statut: "avéré", codex: "hattin", quand: S => S.tour >= T(1187, 1) && salaLa(S) && tient(S, "gal") && tient(S, "jer") && !(S.rel.treve_ayyoub > S.tour),
    texte: S => `Nuit du 2 juillet. Saladin assiège Tibériade, où se trouve la femme de Raymond de Tripoli. L'armée du royaume campe à Séphorie, près des sources : douze cents chevaliers, la Vraie Croix. Raymond lui-même conseille de ne pas bouger : « Tibériade est à moi, ma femme aussi. Mieux vaut les perdre que perdre le royaume. »\n\nLe roi hésite. Tout le monde regarde le Temple.${S.flags.tresorHenri ? "\n\nLes coffres d'Henri II sont ouverts. Ils ont payé des centaines de sergents." : ""}`,
    choix: S => { const e = avis(S, tete(S, "ayyoub")), p = Math.min(.88, .5 + (S.flags.sages ? .12 : 0) + (S.rel.tripoli || 0) / 400 + (S.flags.tresorHenri ? .08 : 0)); return [
      { l: "Marcher sur Tibériade dès cette nuit", eff: { rel: { jerusalem: 10, tripoli: -14 } }, d: H + ". Une soif terrible", fx: S => { tresor(S); combat(S, "hattin", { ratio: 1.6 }); } },
      { l: "Marcher par la vallée, outres pleines", eff: { or: -80 }, d: H + ". La soif est moindre", fx: S => { tresor(S); combat(S, "hattin", { ratio: 1.5, eau: 1 }); } },
      { l: "Rester près de l'eau", eff: { rel: { tripoli: 18, jerusalem: -8 } }, d: pct(p) + " qu'il reparte", fx: S => { tresor(S); if (rnd(S) < p) { S.force.ayyoub *= .78; S.flags.hattin = "evite"; S.prov.gal.rav = 5; appliquer(S, { prestige: 10, cohesion: 6 }); noter(S, "L'armée reste à Séphorie. Saladin prend Tibériade, puis doit disperser ses hommes.", "bon"); return "Tibériade brûle, mais la moisson appelle les émirs chez eux. En août, Saladin lève le camp. L'armée du royaume est intacte. Dans l'histoire, elle est morte de soif le 4 juillet."; } S.flags.hattin = "attaque"; changerMain(S, "gal", "ayyoub"); creerMenace(S, "ayyoub", tient(S, "acr") ? "acr" : "jer", "campagne", S.force.ayyoub * 1.25).tete = 1; return "Il prend Tibériade et ne repart pas. Il descend vers la côte avec tous ses hommes."; } },
      { l: "Lui proposer de parler", si: e >= 25, sinon: "Il faut 25 d'estime chez Saladin", eff: { or: -150, faveur: -8, accuse: "infideles" }, d: "Trêve de quatre ans", fx: S => { S.rel.treve_ayyoub = S.tour + 16; S.flags.hattin = "paix"; retenir(S, "ayyoub", 14, "Vous avez choisi de parler à Séphorie", true); appliquer(S, { prestige: 6 }); noter(S, "Trêve de Séphorie entre Saladin et le royaume.", "bon"); return "Il reçoit vos envoyés sous une tente ouverte au vent du lac et leur fait servir de l'eau glacée. « Je ne voulais pas de cette guerre avec vous, dit-il. Renaud, c'est autre chose. »"; } }]; },
  },
  apres87: {
    titre: "La Ville sainte", img: "tour", statut: "avéré", codex: "hattin", quand: S => S.tour >= T(1187, 2) && S.flags.hattin === "perdu" && !tient(S, "jer"),
    texte: S => `2 octobre 1187. Balian d'Ibelin a tenu Jérusalem douze jours avec des bourgeois et des écuyers armés à la hâte. Saladin n'a pas massacré. Il a fixé une rançon par tête, et des colonnes entières descendent vers la mer. Des milliers de pauvres ne peuvent pas payer.\n\nIl reste des coffres dans vos caves.`,
    choix: () => [
      { l: "Tout vider pour les racheter", eff: { or: -200, prestige: 14, cohesion: 8 } },
      { l: "Payer pour les malades et les enfants", eff: { or: -70, prestige: 5 } },
      { l: "Garder l'or, il faudra reprendre la guerre", eff: { prestige: -10, accuse: "avarice" } }],
  },

  // ---------- adversaires ----------
  merci: {
    titre: "À votre merci", img: "couronne", statut: "fiction", codex: "rancon",
    texte: (S, c) => { const R = S.rivaux[c.id]; return `Son cheval s'est abattu, ses gardes sont morts autour de lui. ${R.n} est assis sur une selle, les mains liées, et demande de l'eau. ${avis(S, R) > 15 ? "Il vous reconnaît et incline la tête." : "Il ne baisse pas les yeux."}\n\nPersonne au camp n'est d'accord sur ce qu'il faut faire.`; },
    choix: (S, c) => { const R = S.rivaux[c.id], or = Math.round(130 + (S.force[c.r] || 50) * 2.2); return [
      { l: "Lui rendre son épée", eff: { prestige: 5, faveur: -4, accuse: "infideles" }, d: "Trêve de quatre ans. Il n'oubliera jamais", fx: S => { retenir(S, c.r, 40, "Vous lui avez rendu son épée", true); S.rel["treve_" + c.r] = S.tour + 16; noter(S, `${R.n}, prisonnier, est libéré sur parole.`, "bon"); return `Il remonte à cheval sans un mot. Le lendemain, un esclave apporte une jument grise et une lettre : ${R.t.includes("genereux") ? "« Je vous dois une vie. Demandez-la un jour. »" : "« Quatre ans. Pas une nuit de plus. »"}`; } },
      { l: `Le vendre très cher`, eff: { or }, d: "Son royaume paie", fx: S => { retenir(S, c.r, -6, "Vous l'avez vendu comme un cheval", true); S.force[c.r] *= .9; } },
      { l: "Le garder", d: "Son royaume se déchire, mais il a des amis", fx: S => { R.vif = false; R.prison = S.tour; S.force[c.r] *= .72; const N = succession(S, c.r); noter(S, `${R.n} est enfermé dans nos murs. ${N.n} prend sa place.`, "bon"); return `On l'installe dans la tour la plus sèche. Il demande des livres. Déjà, ${N.n} s'assied à sa place.`; } },
      { l: "Le mettre à mort", eff: { prestige: 4, accuse: "sang" }, d: "Tous ses voisins vous haïront", fx: S => { R.vif = false; for (const h of presentsR(S)) if (h !== c.r) retenir(S, h, -20, `Vous avez tué ${R.n} désarmé`, true); S.force[c.r] *= .75; const N = succession(S, c.r); retenir(S, c.r, -45, `Vous avez tué ${R.n} désarmé`, true); noter(S, `${R.n} est exécuté. ${N.n} jure de le venger.`, "mauvais"); } }]; },
  },
  lettre: {
    titre: "Une lettre de l'ennemi", img: "livre", statut: "fiction", codex: "entente", poids: 10, pause: 26, suite: 1, quand: S => S.tour > 40 && presentsR(S).some(r => avis(S, tete(S, r)) >= 28), ctx: S => ({ r: presentsR(S).filter(r => avis(S, tete(S, r)) >= 28)[0] }),
    texte: (S, c) => `${tete(S, c.r).n} écrit lui-même, sans secrétaire. Un de ses émirs prépare un coup contre vous sans son ordre. Il vous donne le jour et le lieu. « Ne me remerciez pas, ajoute-t-il. Je n'aime pas qu'on se batte à ma place. »`,
    choix: (S, c) => [
      { l: "Tendre l'embuscade à l'émir", eff: { prestige: 3, or: 30 }, fx: S => { capturer(S, c.r); } },
      { l: "Répondre par un présent", eff: { or: -20 }, fx: S => { retenir(S, c.r, 10, "Vous avez répondu à sa lettre"); } },
      { l: "Brûler la lettre", eff: { cohesion: 2 }, fx: S => { retenir(S, c.r, -5, "Sa lettre est restée sans réponse"); } }],
  },
  defi: {
    titre: "Une tête dans un sac", img: "flamme", statut: "fiction", poids: 9, pause: 26, suite: 1, quand: S => S.tour > 30 && presentsR(S).some(r => avis(S, tete(S, r)) <= -48), ctx: S => ({ r: presentsR(S).filter(r => avis(S, tete(S, r)) <= -48)[0] }),
    texte: (S, c) => `Un cavalier a jeté un sac devant la porte et tourné bride. C'était le frère qui portait vos messages. Un mot est cousu à son manteau, signé ${tete(S, c.r).n} : « Le prochain sera plus grand. »`,
    choix: (S, c) => [
      { l: "L'enterrer et doubler les gardes", eff: { cohesion: 5, se: 4, or: -15 } },
      { l: "Rendre la pareille", eff: { cohesion: 3, accuse: "sang" }, fx: S => { retenir(S, c.r, -8, "Le sang a répondu au sang"); S.force[c.r] *= .97; } },
      { l: "Lui faire demander ce qu'il veut", eff: { prestige: -2, or: -25 }, fx: S => { retenir(S, c.r, 12, "Vous avez choisi de lui parler"); } }],
  },
  medecin: {
    titre: "Deux médecins", img: "livre", statut: "avéré", codex: "usama", poids: 7, unique: true, suite: 1, quand: S => S.tour > 60 && tient(S, "jer"),
    texte: S => `Un chevalier a un abcès à la jambe. Un médecin syrien pose un emplâtre et le mal se vide. Arrive un praticien franc : « Préfères-tu vivre avec une jambe ou mourir avec deux ? » Il fait apporter une hache. L'histoire est racontée par Usama, qui la trouve moins drôle que son auditoire.`,
    choix: () => [
      { l: "Garder le Syrien à l'infirmerie", eff: { cohesion: 4, faveur: -2, or: -10 }, d: "Vos frères blessés guérissent", fx: S => { for (const f of vivants(S)) if (f.blesse > S.tour) f.blesse = S.tour + 1; } },
      { l: "S'en remettre à Dieu et à la hache", eff: { faveur: 3, ch: -1 } }],
  },

  // ---------- dettes et rois ----------
  compter: {
    titre: "Le roi fait compter vos coffres", img: "coffre", statut: "fiction", codex: "dossier", suite: 1,
    texte: (S, c) => `Des clercs de ${souverain(S, c.r) || ROYAUMES[c.r].nom} sont à la porte de votre maison avec des tablettes. On s'étonne à la cour. Tant d'or chez des hommes qui ont fait vœu de pauvreté, et ${du(S, c.r) ? `le roi qui vous doit ${du(S, c.r)} besants` : "le roi qui emprunte aux marchands"}.`,
    choix: (S, c) => [
      { l: "Ouvrir les coffres et les livres", eff: { oc: -40, rel: { [c.r]: 8 } }, d: "Sa jalousie retombe", fx: S => { S.envie[c.r] = Math.max(0, envie(S, c.r) - 28); } },
      { l: "Invoquer nos privilèges et fermer la porte", eff: { rel: { [c.r]: -14 }, cohesion: 3, accuse: "coffres" }, fx: S => { S.envie[c.r] = Math.min(100, envie(S, c.r) + 10); } },
      ...(du(S, c.r) ? [{ l: "Oublier la moitié de sa dette", eff: { rel: { [c.r]: 18 } }, d: `${Math.round(du(S, c.r) / 2)} besants effacés`, fx: S => { for (const d of S.dettes) if (d.r === c.r) d.n = Math.round(d.n / 2); S.envie[c.r] = Math.max(0, envie(S, c.r) - 40); } }] : [{ l: "Lui offrir un prêt sans intérêt", eff: { oc: -90, rel: { [c.r]: 14 } }, d: "90 besants à rendre dans deux ans", fx: S => { devoir(S, c.r, 90); S.envie[c.r] = Math.max(0, envie(S, c.r) - 20); } }])],
  },
  saisie: {
    titre: "Les sceaux du roi sur vos portes", img: "coffre", statut: "fiction", codex: "dossier", suite: 1,
    texte: (S, c) => `À l'aube, les hommes de ${souverain(S, c.r) || ROYAUMES[c.r].nom} sont entrés dans toutes vos maisons à la fois. Ils ont mis les scellés, emporté les coffres et déchiré les billets de dette.\n\nCe n'est pas encore 1307. Mais quelqu'un, à la cour, a gardé le plan de la journée.`,
    choix: (S, c) => { const n = Math.round(S.or.oc * .4), p = Math.min(.9, S.faveur / 90); return [
      { l: "En appeler au pape", d: pct(p) + " de récupérer les trois quarts", fx: S => { saisir(S, c.r); if (rnd(S) < p) { S.or.oc += Math.round(n * .75); appliquer(S, { faveur: -8 }); return "Le pape menace d'interdit. Les coffres reviennent, moins lourds qu'avant."; } return "Rome compatit longuement."; } },
      { l: "Plier, et attendre un autre roi", eff: { cohesion: -4 }, fx: S => { saisir(S, c.r); S.rel[c.r] = borneR((S.rel[c.r] || 0) + 20); S.envie[c.r] = 5; } },
      { l: "Fermer nos ponts et armer nos sergents", eff: { prestige: 4, faveur: -10, accuse: "coffres" }, d: "Il ne prend rien, et n'oubliera rien", fx: S => { S.rel[c.r] = borneR((S.rel[c.r] || 0) - 45); S.envie[c.r] = 60; accuser(S, "orgueil"); } }]; },
  },
  chezlui: {
    titre: "Il règne chez lui", img: "sceau", statut: "fiction", codex: "maitresprov", suite: 1,
    texte: (S, c) => `${S.freres[c.f].nom}, ${REGIONS[c.k].titre.toLowerCase()}, n'a pas écrit depuis un an. Il chasse avec les barons, marie des nièces et parle de « sa » province. L'or arrive en retard et le compte est rond, trop rond.`,
    choix: (S, c) => [
      { l: "Le rappeler", d: "La charge devient vacante", fx: S => { libererPoste(S, c.f); S.freres[c.f].loy -= 6; } },
      { l: "Fermer les yeux, il est efficace", eff: { cohesion: -4 }, fx: S => { S.freres[c.f].loy += 12; S.regions[c.k].or += 20; } },
      { l: "Aller le voir, avec dix sergents et un notaire", eff: { oc: -20 }, fx: S => { if (rnd(S) < .6) { S.freres[c.f].loy += 28; appliquer(S, { oc: 50 }); return "Il a pâli, puis rendu les clefs du second coffre. On dîna en silence. Depuis, il écrit tous les mois."; } S.freres[c.f].loy -= 15; return "Il vous a reçus sur le pont-levis, et vous n'êtes pas allés plus loin."; } }],
  },
  frontiere: {
    titre: "La frontière cède", img: "tour", statut: "fiction", codex: "tomar", suite: 1,
    texte: (S, c) => `${maitreR(S, "iberie")?.nom || "Votre maître en Espagne"} écrit que le moment est venu. Les murs ${deVille(PROV[c.p].ville)} sont mal gardés et la ville a faim. Il lui faut des hommes résolus pour l'échelle, et quelqu'un pour les mener.`,
    choix: (S, c) => { const L = vivants(S).filter(f => valide(S, f) && f.lieu === "oc" && !(f.route > S.tour)); return [
      { l: "Mener l'assaut avec nos frères d'Occident", si: L.length > 0, sinon: "Aucun frère disponible en Occident", d: "Combat à jouer", fx: S => combat(S, "frontiere", { p: c.p }) },
      { l: "Laisser faire le maître d'Espagne", d: "Environ 65 % de chances", fx: S => { if (rnd(S) < .65) prendreFront(S, c.p); else { S.regions.iberie.front = 45; noter(S, `L'assaut ${deVille(PROV[c.p].ville)} échoue.`, "mauvais"); return "Les échelles étaient trop courtes d'une coudée."; } } }]; },
  },
};
for (const k in SUITE) SUITE[k].suite = 1;

export const CHRONIQUE2 = ["tortose", "siegeascalon", "breche", "damas54", "nasr", "plantagenet", "houle", "calatrava", "schisme", "tomar", "gisors", "boqaa", "harim", "grotte", "calife", "egypte", "chirkouh", "gaza70", "lombers", "felix", "becket", "mesnil", "nur74", "damas74", "montgisard", "gue78", "maurand", "latran", "litani", "mine", "treve80", "merrouge", "verone", "londres", "guy", "caravane", "cresson", "hattin", "apres87"];

// ---------- effets ----------
function siegeRoi(S, p) { S.flags.ascalon = 2; if (rnd(S) < p) { changerMain(S, "asc", "jerusalem"); S.prov.asc.rav = 1; noter(S, "Ascalon se rend au roi le 19 août 1153.", "bon"); return "Ascalon se rend. La garnison sort en bon ordre, et le royaume n'a plus d'ennemi sur sa côte."; } noter(S, "Le siège d'Ascalon est levé.", "mauvais"); return "La flotte d'Égypte a ravitaillé la ville. Le roi lève le siège en pleurant de colère."; }
function damasNur(S) { S.flags.damasNur = S.tour; for (const i in S.prov) if (S.prov[i].r === "damas") S.prov[i].r = "alep"; S.force.alep += 14; delete S.rel.treve_damas; noter(S, "Nur ad-Din entre dans Damas. La Syrie est unie.", "mauvais"); }
function plantagenet(S) { S.flags.plantagenet = S.tour; S.rel.angleterre = borneR(((S.rel.angleterre || 0) * 2 + (S.rel.anjou || 0) + (S.rel.aquitaine || 0)) / 4 + (S.rel.angleterre || 0) * .2); for (const i in S.prov) if (["anjou", "aquitaine"].includes(S.prov[i].r)) S.prov[i].r = "angleterre"; for (const d of S.dettes) if (["anjou", "aquitaine"].includes(d.r)) d.r = "angleterre"; noter(S, "Henri Plantagenêt réunit l'Angleterre, la Normandie, l'Anjou et l'Aquitaine."); }
function harim(S, doux) { if (S.prov.har.r === "antioche") changerMain(S, "har", "alep"); S.flags.captif_antioche = S.tour; S.flags.captif_tripoli = S.tour; S.force.antioche -= doux ? 10 : 18; S.force.tripoli -= 10; noter(S, "Désastre de Harim : Bohémond d'Antioche et Raymond de Tripoli sont prisonniers.", "mauvais"); }
export function saladin(S) { S.flags.saladin = S.tour; for (const i in S.prov) if (S.prov[i].r === "fatimides") S.prov[i].r = "ayyoub"; S.force.ayyoub = 62; delete S.rel.treve_fatimides; installer(S, "ayyoub", "Saladin"); noter(S, "Saladin devient vizir d'Égypte.", "mauvais"); }
function gazaAttaque(S, k) { S.menaces = S.menaces.filter(m => m.cible !== "gaz"); const m = creerMenace(S, "ayyoub", "gaz", "campagne", S.force.ayyoub * k); m.tete = 1; }
function livrerGautier(S) { const f = Object.values(S.freres).find(f => f.nom === HISTORIQUES.mesnil[0] && f.vif); if (f) { libererPoste(S, f.id); f.vif = false; f.mort = S.tour; f.cause = "a été livré au roi"; } }
function finNur(S) { if (nurLa(S)) { S.rivaux.nur.vif = false; S.flags.gumus = S.tour; installer(S, "alep", "Gumuchtekin, régent"); S.force.alep *= .7; delete S.rel.treve_alep; noter(S, "Nur ad-Din est mort. Son fils a onze ans.", "bon"); } delete S.flags.captif_antioche; }
function damasSaladin(S) { for (const i of ["dam", "hau", "baa", "hom", "ham"]) if (S.prov[i].r === "alep") S.prov[i].r = "ayyoub"; S.force.ayyoub += 12; S.force.alep *= .8; noter(S, "Saladin entre dans Damas.", "mauvais"); }
function tresor(S) { if (S.flags.tresorHenri) { const k = S.flags.tresorHenri; appliquer(S, { ch: 6 * k, se: 20 * k, accuse: "coffres" }); delete S.flags.tresorHenri; noter(S, "Le trésor d'Henri II est dépensé pour l'armée."); } }
function saisir(S, r) { const n = Math.round(S.or.oc * .4); S.or.oc -= n; S.dettes = S.dettes.filter(d => d.r !== r); for (const k in REGIONS) if (REGIONS[k].r === r && S.regions?.[k]) S.regions[k].gel = S.tour + 6; S.envie[r] = 25; noter(S, `${souverain(S, r)} saisit ${n} besants et efface ses dettes.`, "mauvais"); }
// ce que la saison règle d'elle-même
export function saison2(S) {
  if (S.flags.captif_antioche && S.flags.captif_antioche > 1 && S.tour - S.flags.captif_antioche >= 5) { delete S.flags.captif_antioche; noter(S, "Bohémond d'Antioche est libéré.", "bon"); } if (S.flags.captif_tripoli && S.tour - S.flags.captif_tripoli >= 38) { delete S.flags.captif_tripoli; noter(S, "Raymond de Tripoli retrouve la liberté contre une lourde rançon.", "bon"); }
  if (S.tour === T(1171, 2) && salaLa(S)) noter(S, "Au Caire, Saladin fait dire la prière au nom du calife de Bagdad. Le califat fatimide s'éteint sans bruit."); if (S.tour === T(1183, 1) && salaLa(S) && S.prov.ale.r === "alep") { for (const i in S.prov) if (S.prov[i].r === "alep") S.prov[i].r = "ayyoub"; S.force.ayyoub += 8; noter(S, "Alep se donne à Saladin. Il tient désormais tout, du Nil à l'Euphrate.", "mauvais"); }
}
