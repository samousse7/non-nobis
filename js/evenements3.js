// Les scènes du procès, 1306 à 1314. Même format que les autres événements ; les effets sont dans eff.proc.
import * as M from "./moteur.js";
import { declencher, rnd, val, noter, mettreEnAttente, age } from "./moteur.js";
import { ACCUS } from "./dettes.js";
import { ROYP, GENS, NIDS } from "./proces-donnees.js";
import * as X from "./proces.js";

const P = S => S.proces, pris = (S, c) => X.etat(S, c) === "pris", nom = (S, c) => X.frere(S, c).nom, pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
const suite = (id, t) => S => { declencher(S, id); return t; };
const H = "C'est ce qui s'est passé", E = (o, d) => ({ eff: { proc: o }, ...(d ? { d } : {}) });
const combat = (S, id) => { mettreEnAttente(S, "scene", { id }); S.file.splice(0, 0, S.file.pop()); };
const pct = p => `Environ ${Math.round(p * 100)} % de chances`;
const pire = S => P(S).passe[0];

export const PROCES = {
  // ---------- l'année d'avant ----------
  p_debarquement: {
    titre: "Celui qui vient de Chypre", img: "nef", statut: "avéré", codex: "p_molay",
    texte: S => { const s = P(S).suite; return `${!s ? "" : s.an >= 1300 ? `Vous avez mené l'Ordre jusqu'ici. ${s.acre || s.jer ? `Dans votre partie, ${s.jer ? "Jérusalem" : "Acre"} tenait encore. Le procès, lui, repart de la carte de l'histoire. ` : "Les Maîtres se sont succédé, et l'on récite leurs noms en novembre. "}` : `${1306 - (s.an || 1187)} ans ont passé depuis ${s.an || 1187}. Les Maîtres se sont succédé, et vos frères ne sont plus que des noms que l'on récite en novembre. ${s.jer ? "Votre Jérusalem a fini par tomber, elle aussi." : "Jérusalem n'est jamais vraiment revenue."} `}Acre est perdue depuis quinze ans. L'Ordre n'a plus un mur en Terre sainte.\n\nLe pape Clément V a convoqué Jacques de Molay pour parler de croisade. Le vieux Maître débarque en France. Il a passé plus de trente ans en Orient et comprend mal ce pays où l'on compte tout.${s && P(S).passe.length ? `\n\nDans les écoles, on parle encore de choses anciennes. ${ACCUS[pire(S).k].n}, vers ${pire(S).an}. Les clercs du roi aussi savent lire.` : ""}`; },
    choix: () => [
      { l: "Entrer dans Paris de nuit, sans escorte", ...E({ bruit: -4, roi: -2 }) },
      { l: "Traverser la ville, bannières au vent", ...E({ espoir: 7, vent: -3, bruit: 8 }) },
      { l: "Aller d'abord saluer le pape", ...E({ pape: 6, roi: 3 }) }],
  },
  p_emeute: {
    titre: "Le roi frappe à la porte", img: "couronne", statut: "avéré", codex: "p_tresorroi",
    texte: S => `Le roi a changé la valeur de la monnaie. Les loyers ont triplé en une nuit et Paris est dans la rue. Philippe le Bel vient se réfugier au Temple, derrière vos murs.\n\nIl y reste deux jours. Il regarde tout. Votre tour contient ${P(S).or.paris} besants.`,
    choix: S => [
      { l: "Lui ouvrir, et garder la tour fermée", ...E({ roi: -2, bruit: 3 }, "Il a remarqué le verrou") },
      { l: "Lui montrer les coffres et les comptes", ...E({ roi: 8, vent: -5, bruit: -8 }, "Il compte vite") },
      { l: "Déchirer ce qu'il nous doit, devant lui", ...E({ or: -120, roi: -10, bruit: -10 }) },
      { l: "Laisser la porte close", ...E({ roi: 13, espoir: 4, bruit: 10 }, "Un roi n'oublie pas cela") }],
  },
  p_agen: {
    titre: "L'homme qui vend un secret", img: "livre", statut: "avéré", codex: "p_esquieu",
    texte: () => `Un certain Esquieu de Floyran, de Béziers, raconte qu'un frère renégat lui a tout dit en prison. Le reniement, la tête, le reste. Il a proposé l'histoire au roi d'Aragon, qui a ri.\n\nÀ Paris, on n'a pas ri. On l'a payé.`,
    choix: S => [
      { l: "Le faire suivre", ...E({ or: -20, indices: 1, piece: "denonciateur" }) },
      { l: "Racheter son silence", eff: { proc: { or: -60 } }, d: "Une chance sur deux qu'il se taise", fx: S => { if (rnd(S) < .5) { X.appliquerP(S, { vent: -9 }); return "Il a pris l'or et il est parti pour l'Espagne. On n'entend plus parler de lui pendant quelques mois."; } X.appliquerP(S, { vent: 6, bruit: 8 }); return "Il a pris l'or, puis il a raconté que vous l'aviez payé. L'histoire est meilleure ainsi."; } },
      { l: "Hausser les épaules", ...E({ vent: 7 }, H) }],
  },
  p_poitiers: {
    titre: "Deux questions du pape", img: "clefs", statut: "avéré", codex: "p_union",
    texte: S => `À Poitiers, Clément V est malade et reçoit couché. Il veut deux avis par écrit. Comment reprendre la Terre sainte ? Et faut-il fondre le Temple et l'Hôpital en un seul ordre ?\n\n${X.etat(S, "molay") === "libre" ? "Jacques de Molay dicte. Il n'aime ni les plumes ni les fusions." : "Le Maître est loin. C'est à vous de dicter la réponse."}`,
    choix: () => [
      { l: "Refuser l'union, proposer une grande croisade", ...E({ pape: -3, espoir: 5, piece: "croisade" }, H) },
      { l: "Accepter l'union, à égalité avec l'Hôpital", eff: { proc: { pape: 10, espoir: -9, roi: 4 } }, d: "Une porte de sortie, plus tard", fx: S => { P(S).faits.union = 1; return "Le pape a levé un sourcil. Il s'attendait à un vieux soldat têtu. À l'Hôpital aussi, on relit la lettre deux fois."; } },
      { l: "Offrir nos navires pour le printemps", ...E({ or: -110, pape: 8, roi: -4, piece: "croisade" }) }],
  },
  p_chapitre: {
    titre: "Ce qu'on dit dans les tavernes", img: "sceau", statut: "fiction", codex: "p_molay",
    texte: () => `Les frères venus de tout le royaume sont réunis à Paris. Ils ont entendu les mêmes histoires que vous. Au réfectoire, un jeune sergent a demandé s'il devait avoir peur.\n\nToute la table a cessé de manger.`,
    choix: S => [
      { l: "Dire à tous ce que l'on sait", eff: { proc: { espoir: 5, bruit: 11 } }, d: "Chaque frère se prépare", fx: S => { for (const c of X.enFrance(S)) { const F = X.fiche(S, P(S).id[c]); F.prep = Math.min(2, F.prep + (F.prep ? 0 : 1)); } return "Vous avez parlé une heure. À la fin, quelqu'un a demandé qu'on ouvre les fenêtres. Le lendemain, toute la rue du Temple savait."; } },
      { l: "Ne parler qu'aux dignitaires", eff: { proc: { bruit: 4 } }, d: "Le Maître, le visiteur et le trésorier se préparent", fx: S => { for (const c of ["molay", "pairaud", "tour"]) if (X.etat(S, c) === "libre") { const F = X.fiche(S, P(S).id[c]); F.prep = Math.min(2, F.prep + 1); } return "Ils ont écouté debout, dans la petite salle du trésor. Le trésorier a refait deux fois ses additions en sortant."; } },
      { l: "Rassurer tout le monde", ...E({ espoir: 3, bruit: -9 }) }],
  },
  p_enquete: {
    titre: "Une lettre du 24 août", img: "clefs", statut: "avéré", codex: "p_enquete",
    texte: () => `Le pape écrit au roi. Il a peine à croire ce qu'on raconte, mais il ouvrira une enquête à l'automne, après sa cure. Il précise que ce sont les chefs du Temple qui la réclament.\n\nUne enquête du pape, lente, à huis clos. C'est peut-être ce qui pouvait vous arriver de mieux. Le roi le pense aussi.`,
    choix: S => [
      { l: "La réclamer haut et fort", ...E({ pape: 5, roi: 6, bruit: 6, piece: "enquete" }, H) },
      { l: "Exiger des juges venus d'ailleurs", si: P(S).pape >= 48, sinon: "Il faut 48 de courage du pape", ...E({ pape: -3, roi: 4, piece: "enquete", appui: { tous: 4 } }) },
      { l: "Prier le pape d'attendre un peu", ...E({ pape: -4, roi: -4, bruit: -10 }) }],
  },
  p_maubuisson: {
    titre: "Des lettres closes", img: "sceau", statut: "avéré", codex: "p_maubuisson",
    texte: S => P(S).indices >= 3 ? `Votre homme à la chancellerie a recopié la première ligne avant qu'on ne le chasse. « Une chose amère, une chose déplorable. » C'est un ordre d'arrestation. Il porte la date du 14 septembre.\n\nIl concerne tous les Templiers du royaume.` : `Près de Pontoise, l'abbaye de Maubuisson n'a jamais vu passer autant de courriers. Ils emportent des lettres cachetées pour chaque bailli du royaume, avec défense de les ouvrir avant un certain jour.\n\nPersonne ne sait ce qu'elles contiennent. Guillaume de Nogaret, lui, vient d'être nommé garde du sceau.`,
    choix: S => P(S).indices >= 3 ? [
      { l: "Porter la copie au pape", ...E({ pape: 13, roi: 6, bruit: 14 }) },
      { l: "Prévenir les princes amis", ...E({ appui: { tous: 7 }, bruit: 9 }) },
      { l: "Ne rien montrer, et se préparer", ...E({ indices: 1, bruit: -10 }) }] : [
      { l: "Faire boire un courrier", eff: { proc: { or: -30, bruit: 5 } }, d: "Une chance sur deux", fx: S => { if (rnd(S) < .5) { X.appliquerP(S, { indices: 1 }); return "Il ne sait pas lire, mais il a vu une liste. « Des moines », dit-il. « Beaucoup de moines. »"; } return "Il tient mieux le vin que votre homme."; } },
      { l: "Demander audience au roi", ...E({ roi: -3, bruit: -8 }, "Il vous reçoit très aimablement") },
      { l: "Continuer comme si de rien n'était", ...E({ bruit: -12, espoir: 2 }, H) }],
  },
  p_funerailles: {
    titre: "La main sur le cordon", img: "flamme", statut: "avéré", codex: "p_funerailles",
    texte: S => X.etat(S, "molay") === "libre" ? `On enterre Catherine de Courtenay, la belle-sœur du roi. Philippe a fait savoir que le Maître du Temple porterait l'un des cordons du drap, avec les princes.\n\nC'est un grand honneur. Le roi vous a salué de la tête, à deux pas du cercueil.` : `On enterre Catherine de Courtenay, la belle-sœur du roi. Une place est restée vide parmi ceux qui tiennent les cordons du drap. Philippe l'a regardée longtemps, puis il a dit un mot à Nogaret.`,
    choix: S => { const nuit = t => S => { X.nuitCommence(S); return t; }; return X.etat(S, "molay") === "libre" ? [
      { l: "Tenir le cordon jusqu'au bout", d: H, eff: { proc: { roi: -1 } }, fx: nuit("Le soir, vous rentrez au Temple à pied. Il fait doux. Les rues sont très calmes, avec beaucoup d'hommes aux carrefours.") },
      { l: "Se dire malade et rester au Temple", d: "Une heure de plus cette nuit", eff: { proc: { roi: 3 } }, fx: S => { P(S).faits.absent = 1; X.nuitCommence(S); return "Le roi a envoyé son médecin. On l'a fait attendre, puis on l'a remercié. L'après-midi a été bien employé."; } },
      { l: "Parler au roi, devant le cercueil", eff: { proc: {} }, d: "Une chance de l'ébranler", fx: S => { const ok = rnd(S) < .25 + val(X.frere(S, "molay"), "D") * .04 + (55 - P(S).roi) / 200; X.appliquerP(S, { roi: ok ? -8 : 4 }); X.nuitCommence(S); return ok ? "« Sire, si vous avez quelque chose à nous reprocher, dites-le-moi. » Philippe a baissé les yeux le premier. Il n'annulera rien, mais il dormira mal." : "« Sire, si vous avez quelque chose à nous reprocher, dites-le-moi. » Philippe a répondu qu'il faisait bien froid pour un mois d'octobre."; } }] : [
      { l: "Rentrer au Temple et compter les heures", eff: { proc: {} }, fx: nuit("Il reste peu de monde au réfectoire. Chacun a remarqué qui n'était plus là.") }]; },
  },
  // ---------- les cellules ----------
  p_serment: {
    titre: "Devant les maîtres de l'Université", img: "livre", statut: "avéré", codex: "p_aveux",
    texte: S => `On conduit Jacques de Molay au Temple, dans sa propre salle, devant les docteurs de Paris. Il a ${age(S, X.frere(S, "molay"))} ans et n'a pas dormi depuis des jours. On lui demande de répéter ce qu'il a dit, à voix haute, pour tous les autres.\n\nCe qu'il va dire partira dans toutes les cours d'Europe.`,
    choix: S => { const F = X.fiche(S, P(S).id.molay), av = F.aveu > 0; return [
      { l: av ? "Répéter les aveux et demander pardon" : "Céder ici, devant tous", eff: { proc: { aveux: 7, espoir: -9, roi: -3 } }, d: av ? H : undefined, fx: S => { F.tenue = Math.min(100, F.tenue + 10); F.aveu = Math.max(2, F.aveu); declencher(S, "p_pastoralis"); return "Il a parlé d'une voix que personne ne lui connaissait. Les docteurs ont signé. Dans la cour, des frères ont pleuré de l'avoir entendu."; } },
      { l: "Parler si bas qu'on n'entende rien", eff: { proc: { aveux: 3, espoir: -2 } }, fx: suite("p_pastoralis", "« Plus fort », a dit Nogaret, trois fois. Le procès-verbal est très clair. Les gens présents, beaucoup moins.") },
      { l: "Nier, devant tous les docteurs", si: F.tenue >= 42, sinon: "Il faut 42 de tenue", eff: { proc: { vent: -9, espoir: 12, roi: 7, aveux: -6, piece: "retractation" } }, d: "Il le paiera", fx: S => { F.tenue = Math.max(5, F.tenue - 26); F.nie++; declencher(S, "p_pastoralis"); return "« Tout cela est faux, et vous le savez. » Il y a eu un grand bruit de bancs. On l'a emmené très vite, mais cent personnes l'ont entendu."; } }]; },
  },
  p_pastoralis: {
    titre: "La lettre aux princes", img: "clefs", statut: "avéré", codex: "p_pastoralis", ctx: S => ({ L: X.reactions(S) }),
    texte: (S, c) => { const g = s => c.L.filter(x => x[1] === s).map(x => ROYP[x[0]].n), l = L => L.length > 1 ? L.slice(0, -1).join(", ") + " et " + L[L.length - 1] : L[0]; return `Clément V a crié qu'on l'avait trompé. Puis il a cédé. Pour reprendre l'affaire en main, il demande à tous les princes d'arrêter les Templiers en son nom.\n\nChacun répond à sa façon. ${[["protege", "On protège les frères"], ["attend", "On gagne du temps"], ["arrete", "On les enferme"]].filter(([s]) => g(s).length).map(([s, t]) => `${t} : ${l(g(s))}.`).join(" ")}`; },
    choix: () => [
      { l: "Écrire à tous les princes", eff: { proc: { appui: { tous: 4 } } }, fx: suite("p_cardinaux", "Sept lettres, la même main, le même jour. Certaines sont arrivées avant celles du pape.") },
      { l: "Tout miser sur le Portugal et l'Aragon", eff: { proc: { appui: { portugal: 11, aragon: 11 } } }, fx: suite("p_cardinaux", "Au sud des Pyrénées, on a encore besoin de moines qui savent se battre. Vous le leur avez rappelé.") },
      { l: "Supplier le pape de se faire amener les prisonniers", eff: { proc: { pape: 8, roi: 3 } }, fx: suite("p_cardinaux", "Il a promis d'y penser. De sa part, c'est presque du courage.") }],
  },
  p_cardinaux: {
    titre: "Une heure avec deux cardinaux", img: "clefs", statut: "avéré", codex: "p_cardinaux", avant: S => X.appliquerP(S, {}),
    texte: S => pris(S, "molay") || pris(S, "pairaud") ? `Autour de Noël, deux cardinaux entrent dans la prison. Pour la première fois depuis octobre, il n'y a pas d'homme du roi dans la pièce.\n\n${pris(S, "molay") ? "Jacques de Molay" : "Hugues de Pairaud"} les regarde longtemps avant de parler.` : `Autour de Noël, deux cardinaux entrent dans la prison. Aucun des grands dignitaires n'est là pour leur parler. On leur amène un sergent de vingt ans, qui tremble.`,
    choix: S => { const fin = t => S => { X.entrerRois(S); return t; }, haut = pris(S, "molay") || pris(S, "pairaud"); return haut ? [
      { l: "Tout retirer, et dire ce qu'on lui a fait", eff: { proc: { pape: 9, espoir: 9, roi: 6, vent: -4, aveux: -8, piece: "retractation" } }, d: H, fx: fin("Le plus vieux des cardinaux s'est mis à pleurer. L'autre a tout noté. Le soir même, dans les couloirs, on se répétait : le Maître s'est dédit.") },
      { l: "Retirer les aveux sans accuser le roi", eff: { proc: { pape: 6, espoir: 5, roi: 1, aveux: -5, piece: "retractation" } }, fx: fin("« J'ai parlé par peur. » Il n'a pas dit la peur de qui. Tout le monde a compris.") },
      { l: "Confirmer ce qui est signé", eff: { proc: { pape: -7, espoir: -9, roi: -5 } }, fx: S => { for (const c of ["molay", "pairaud"]) if (pris(S, c)) X.fiche(S, P(S).id[c]).tenue += 15; X.entrerRois(S); return "Les cardinaux sont repartis soulagés. Lui aussi, une heure ou deux."; } }] : [
      { l: "Lui souffler de dire la vérité", eff: { proc: { pape: 6, espoir: 6, roi: 3 } }, fx: fin("Il a tout raconté, d'une traite. Un cardinal lui a demandé son nom, puis son âge, et n'a plus rien demandé.") },
      { l: "Lui conseiller la prudence", eff: { proc: { pape: 2, roi: -2 } }, fx: fin("Il a répondu par oui et par non. Les cardinaux ont l'habitude de ces silences.") }]; },
  },
  // ---------- les rois et le pape ----------
  p_suspend: {
    titre: "Le pape arrête les juges", img: "clefs", statut: "avéré", codex: "p_cardinaux",
    texte: S => `Clément V suspend l'inquisiteur de France et tous ses hommes. Pendant quelques mois, plus personne n'a le droit d'interroger un Templier.\n\nLes prisons restent les mêmes, avec les mêmes portes et les mêmes gardiens. Mais on y respire. Il faut décider quoi faire de ce silence.`,
    choix: S => [
      { l: "Exiger que l'Église garde les prisonniers", ...E({ pape: 6, roi: 5, espoir: 4 }) },
      { l: "Faire désigner deux prêtres comme avocats", eff: { proc: { or: -30 } }, d: "Pierre de Bologne et Renaud de Provins pourront parler", fx: S => { P(S).avocats = 1; return `${["bologne", "provins"].filter(c => X.vivant(S, c)).map(c => nom(S, c)).join(" et ") || "Deux clercs"} ont désormais une table, de l'encre et une fenêtre.`; } },
      { l: "Remercier et attendre", ...E({ espoir: 3, roi: -3 }) }],
  },
  p_tours: {
    titre: "Sept cents députés", img: "couronne", statut: "avéré", codex: "p_tours", avant: S => X.appliquerP(S, { vent: 5, roi: 3 }),
    texte: () => `Le roi convoque à Tours des nobles, des évêques et des bourgeois de tout le royaume. Ils viennent approuver. On leur lit les aveux, dans l'ordre, d'une belle voix.\n\nEnsuite, Guillaume de Plaisians part pour Poitiers expliquer au pape qu'un roi peut se passer de lui.`,
    choix: S => [
      { l: "Faire courir une réponse sans signature", ...E({ or: -40, vent: -11, roi: 2 }) },
      { l: "Parler aux nobles qui ont des cousins chez nous", ...E({ vent: -5, espoir: 2 }) },
      { l: "Aider le pape à tenir tête", ...E({ or: -35, pape: 7 }) },
      { l: "Laisser passer l'orage", ...E({ pape: -4 }) }],
  },
  p_soixante: {
    titre: "Soixante-douze voix choisies", img: "livre", statut: "avéré", codex: "p_soixante",
    texte: () => `Le pape veut entendre des Templiers de ses propres oreilles. Le roi accepte et lui en envoie soixante-douze. Il les a choisis un par un.\n\nLe convoi descend vers Poitiers, enchaîné deux par deux.`,
    choix: S => { const p = .5 + P(S).indices * .05; return [
      { l: "Glisser trois fidèles dans le convoi", eff: { proc: { or: -50 } }, d: pct(p), fx: S => { if (rnd(S) < p) { X.appliquerP(S, { pape: 11, espoir: 5, piece: "contradictions" }); return "Devant le pape, le trente et unième n'a pas dit ce qu'on attendait. Le quarantième non plus. Clément V a fait relire les premiers témoignages, tout pâle."; } X.appliquerP(S, { pape: -3, roi: 3 }); return "On a recompté les prisonniers à Étampes. Il en manquait trois, il y en avait trois de trop. Vos hommes sont restés sur le bord de la route."; } },
      { l: "Leur faire passer un mot", ...E({ espoir: 4, pape: 2 }) },
      { l: "Ne rien tenter", ...E({ pape: -5, vent: 4 }, H) }]; },
  },
  p_chinon: {
    titre: "Trois cardinaux à Chinon", img: "sceau", statut: "avéré", codex: "p_chinon",
    texte: S => { const L = ["molay", "charnay", "pairaud", "gonneville", "caron"].filter(c => pris(S, c)); return L.length ? `Les dignitaires devaient voir le pape. Le roi les a fait arrêter en chemin et les garde au château de Chinon. Trois cardinaux viennent donc à eux.\n\nIls entendent ${L.map(c => nom(S, c)).join(", ")}. Ils proposent une chose simple : une confession, une pénitence, l'absolution. Avec un parchemin qui le dira.` : `Trois cardinaux arrivent à Chinon pour y entendre les dignitaires du Temple. Le château est vide. Ceux qu'on leur avait promis courent encore.\n\nIls rentrent faire leur rapport au pape, qui rit pour la première fois depuis un an.`; },
    choix: S => ["molay", "charnay", "pairaud", "gonneville", "caron"].some(c => pris(S, c)) ? [
      { l: "Accepter l'absolution", ...E({ pape: 4, espoir: 2, piece: "chinon" }, H) },
      { l: "L'accepter et payer une copie du parchemin", eff: { proc: { or: -40, pape: 4, piece: "chinon" } }, d: "Une copie vaut mieux qu'un souvenir", fx: S => { X.piece(S, "chinon"); return "Le copiste a travaillé deux nuits. Le premier exemplaire part au trésor du pape, où l'on perd si facilement les choses. Le second ne quittera plus l'Ordre."; } },
      { l: "Refuser : seul le pape doit nous juger", ...E({ pape: 1, espoir: 8, roi: 4 }) }] : [
      { l: "Écrire au pape que nous l'attendons", ...E({ pape: 8, roi: 4 }) },
      { l: "Se faire oublier", ...E({ roi: -4 }) }],
  },
  p_miravet: {
    titre: "Les châteaux de l'Èbre", img: "tour", statut: "avéré", codex: "p_aragon",
    texte: S => P(S).R.aragon.sort === "protege" ? `En Aragon, le roi Jacques protège vos frères, mais il voudrait bien leurs châteaux. ${X.vivant(S, "saguardia") ? "Raimond de Saguardia" : "Le commandeur de Miravet"} ne les donnera pas. Une petite armée royale est venue camper au pied de Miravet, « pour discuter ».` : `Quand l'ordre d'arrestation est arrivé en Aragon, les frères ont fermé les portes. ${X.vivant(S, "saguardia") ? "Raimond de Saguardia" : "Leur commandeur"} tient Miravet depuis des mois, au-dessus de l'Èbre, avec peu d'hommes et peu de pain. Les machines du roi sont arrivées par le fleuve.`,
    choix: S => [
      { l: "Combattre sur les murs", eff: { proc: {} }, d: "Combat historique", fx: S => { combat(S, "miravet"); return null; } },
      { l: "Négocier une reddition honorable", eff: { proc: { appui: { aragon: 8 }, espoir: -3 } }, d: H, fx: S => { P(S).R.aragon.ferme = 0; P(S).nids.aragon = Math.max(P(S).nids.aragon || 0, 20); return "Ils sont sortis à cheval, sans chaînes, avec une pension écrite et signée. Le roi a gardé les murs. Eux ont gardé leurs noms."; } },
      { l: "Payer pour qu'on les laisse tranquilles", ...E({ or: -90, appui: { aragon: 13 }, espoir: 3 }) }],
  },
  p_avignon: {
    titre: "Un pape sans maison", img: "clefs", statut: "avéré", codex: "p_anagni",
    texte: () => `Clément V s'installe à Avignon. La ville n'est pas au roi de France, mais elle est de l'autre côté du pont. Il loge chez les dominicains et manque de tout.\n\nUn pape qui doit de l'argent à tout le monde écoute surtout celui qui ne réclame rien.`,
    choix: S => [
      { l: "Lui avancer cent besants, sans papier", ...E({ or: -100, pape: 13, vent: 3 }) },
      { l: "Lui envoyer des évêques d'Espagne et de Mayence", ...E({ or: -30, pape: 6, appui: { empire: 4, castille: 4 } }) },
      { l: "Lui rappeler qu'il n'est plus à Poitiers", ...E(P(S).pape >= 45 ? { pape: 7 } : { pape: -3 }, P(S).pape >= 45 ? "Il se redresse" : "Il a trop peur pour l'entendre") }],
  },
  p_commission: {
    titre: "« Je suis un chevalier pauvre et sans lettres »", img: "livre", statut: "avéré", codex: "p_commission",
    texte: S => pris(S, "molay") ? `Une commission du pape s'ouvre enfin à Paris. Elle ne juge pas les hommes, elle juge l'Ordre. Qui veut le défendre ?\n\nOn fait entrer Jacques de Molay. Des gens du roi se sont assis au premier rang. Il les regarde, puis il regarde les évêques, et il cherche ses mots.` : `Une commission du pape s'ouvre enfin à Paris. Elle ne juge pas les hommes, elle juge l'Ordre. Qui veut le défendre ?\n\nLa chaise du Maître reste vide. Au fond de la salle, un frère sergent lève la main pour demander s'il a le droit de s'asseoir.`,
    choix: S => { const F = X.fiche(S, P(S).id.molay), m = pris(S, "molay"), f = m && F.tenue >= 45; return [
      ...(m ? [{ l: "Demander à parler au pape, et à lui seul", ...E({ pape: 3, espoir: -6 }, H) }, { l: "Défendre l'Ordre, ici et maintenant", si: f, sinon: "Il faut 45 de tenue", eff: { proc: { espoir: 14, roi: 6, vent: -7, pape: 4 } }, fx: S => { F.tenue = Math.max(5, F.tenue - 24); F.nie++; X.piece(S, "retractation"); return "« J'ai porté cet habit quarante-quatre ans. Je n'y ai vu ni idole ni mensonge. » Nogaret a pris la parole aussitôt. Trop tard : les copistes avaient fini la phrase."; } }] : []),
      { l: "Laisser parler les deux prêtres", si: ["bologne", "provins"].some(c => X.vivant(S, c)), sinon: "Ils ne sont plus là", eff: { proc: { espoir: 7 } }, fx: S => { P(S).avocats = 1; return `${["bologne", "provins"].filter(c => X.vivant(S, c)).map(c => nom(S, c)).join(" et ")} ont demandé une copie de l'acte d'accusation. On a mis trois jours à en trouver une.`; } },
      { l: "Ne pas reconnaître ces juges", ...E({ espoir: 3, pape: -7, roi: 2 }) }]; },
  },
  p_defenseurs: {
    titre: "Ils lèvent la main", img: "sceau", statut: "avéré", codex: "p_defenseurs", avant: S => { P(S).defenseurs += Math.round(260 + P(S).espoir * 4); },
    texte: S => `Cela a commencé avec trois frères, puis seize. On amène maintenant les prisonniers de toute la France à Paris, et presque tous disent la même chose : « Je veux défendre l'Ordre. »\n\nIls sont ${P(S).defenseurs}. Dans le verger de l'évêque, faute de salle assez grande, on leur lit les accusations en latin. Ils crient qu'on arrête.`,
    choix: () => [
      { l: "Qu'ils viennent tous, noms à l'appui", ...E({ defenseurs: 170, espoir: 8, roi: 5, vent: -4 }, H) },
      { l: "Ne garder que ceux qui n'ont jamais avoué", eff: { proc: { defenseurs: -140, espoir: 1, vent: -5 } }, d: "On ne pourra pas les dire relaps", fx: S => { P(S).surs = 1; return "La liste est plus courte. Elle est aussi beaucoup plus difficile à attaquer."; } },
      { l: "Les retenir, tant que le roi est si près", ...E({ defenseurs: -260, espoir: -7, roi: -3 }) }],
  },
  p_memoire: {
    titre: "Le mémoire de Pierre de Bologne", img: "livre", statut: "avéré", codex: "p_defenseurs",
    texte: S => { const c = ["bologne", "provins"].find(c => X.vivant(S, c)); return c ? `${nom(S, c)} se lève devant la commission. Il est prêtre et connaît le droit mieux que ses juges. Il n'a plus de manteau, on le lui a pris.\n\nIl a une heure. Il faut choisir par où commencer.` : `Il n'y a plus de prêtre pour parler devant la commission. Un frère sergent déplie une feuille écrite par un autre, et lit lentement, un doigt sous chaque ligne.`; },
    choix: S => [
      { l: "Attaquer la procédure : la peur ne prouve rien", ...E({ vent: -7, roi: 5, espoir: 5, piece: "contradictions" }, H) },
      { l: "Répondre à chaque article, un par un", ...E({ pape: 5, vent: -4, piece: "articles" }) },
      { l: "Demander que les gens du roi sortent", ...E({ pape: 6, roi: 3, espoir: 6 }) }],
  },
  // ---------- ce que votre propre partie a laissé dans les coffres ----------
  p_papiers: {
    titre: "Un registre venu d'Acre", img: "livre", statut: "fiction", codex: "p_bouche",
    texte: S => { const f = P(S).suite.fils, s = f.secret, L = f.lignee, V = { enfant: "une bourse portée chaque mois dans une maison du port, et le prénom d'un garçon", fuite: "un écu jeté au bord d'un gué", dette: "une somme perdue aux dés, avec les intérêts", reniement: "une prison, une croix de bois, et la phrase : « de la bouche, pas du cœur »", ravin: "six hommes laissés dans un ravin, et l'heure exacte où l'on aurait pu partir", lettre: "une lettre retrouvée trop tard dans un psautier" }; return `Le chapelain Pierre de Bologne a ouvert un coffre qui a fait trois voyages : Acre, Chypre, Paris. Dessous, il y avait un registre que personne n'avait relu.${L ? `\n\nUne page dit seulement qui a formé qui : ${L.join(", puis ")}.` : ""}${s ? `\n\nUne autre est collée à la cire. On y lit un nom, ${s.nom}, l'an ${s.an}, et ${V[s.k] || "une faute"}.` : ""}${f.bouche ? `\n\nLa dernière est une leçon pour les novices, datée de ${f.bouche} : si l'on te tend la croix en prison, renie de la bouche et garde le cœur. Pierre de Bologne la lit deux fois. « Si Nogaret trouve cette page, il n'a plus besoin de témoins. »` : "\n\n« Un accusateur aimerait beaucoup ce livre », dit Pierre de Bologne."}`; },
    choix: S => { const f = P(S).suite.fils, g = (f.bouche ? 2 : 0) + (f.secret ? 1 : 0), d = f.dernier, L = [
      { l: "Brûler le registre", ...E({ bruit: -4 - g, espoir: -3 }, "Et les noms avec"), fx: S => { f.page = "brule"; return "Il a fallu souffler dessus. Les noms sont partis en dernier. L'encre d'Acre tenait bien."; } },
      { l: "Le porter au pape, ouvert à la bonne page", ...E({ pape: 3 + g * 2, vent: g ? 3 : 0, piece: "enquete" }, "On ne cache que ce que l'on n'explique pas"), fx: S => { f.page = "pape"; return f.bouche ? "Clément V a lu la leçon, puis il a demandé combien d'hommes en étaient revenus. On le lui a dit. Il a hoché la tête, lentement." : "Le pape a lu, a soupiré et a rendu le livre. « Si tous les couvents tenaient ce registre », a-t-il dit. Il n'a pas fini."; } },
      { l: "Le recoudre sous le coffre", ...E({ espoir: 3 }, "Rien n'est perdu. Rien n'est réglé"), fx: S => { f.page = "cache"; return "Le sellier a fait du bon travail. On ne sent rien en passant la main. On le sait seulement."; } }];
      if (d?.vif && d.age < 74) L.push({ l: `Faire venir ${d.nom}, le dernier de ce livre`, ...E({ espoir: 4, bruit: 2 }, "Il se battra à vos côtés la nuit du 12 octobre"), fx: S => { f.page = "cache"; const n = M.creerFrere(S, [d.nom, d.terre, 1307 - Math.min(66, d.age), d.G, d.A, d.D, d.P, d.traits], false); n.xp = Math.max(130, d.xp || 0); n.lieu = "oc"; n.lieuP = "porte"; P(S).rang.push(n.id); return `${d.nom} a mis onze jours. Il a posé son sac, il a regardé la page, et il a corrigé une date.`; } });
      return L; },
  },
  p_page: {
    titre: "Le sellier a parlé", img: "sceau", statut: "fiction",
    texte: S => { const f = P(S).suite.fils; return `Un coffre de cuir, ouvert au couteau, est posé devant la commission. Le registre d'Acre est dedans. ${f.bouche ? "Un clerc lit la leçon de la prison à voix haute, très lentement, en s'arrêtant avant « et garde le cœur »." : f.secret ? `Un clerc lit le nom ${/^[AEIOUÉÈÊH]/.test(f.secret.nom) ? "d'" : "de "}${f.secret.nom} et ce qu'il a fait. L'homme est mort depuis longtemps. Cela ne gêne personne.` : "Un clerc cherche une faute pendant une heure. Il ne trouve que des noms, et des dates."}\n\nLes commissaires se tournent vers les prisonniers.`; },
    choix: S => { const f = P(S).suite.fils, o = X.orateur(S), mot = f.bouche || f.secret?.k === "reniement", p = Math.min(.8, .34 + (o ? val(o, "D") * .05 : 0) + (P(S).pape - 40) / 200); return [
      { l: mot ? "Demander qu'on lise la phrase jusqu'au bout" : "Demander qu'on lise aussi la page d'après", d: pct(p), fx: S => { if (rnd(S) < p) { X.appliquerP(S, { vent: -6, espoir: 5, pape: 3 }); return mot ? "« Et garde le cœur », a lu le clerc. Il y a eu un silence. L'évêque de Limoges a noté quelque chose, et il a souligné." : "La page d'après disait la pénitence, jour par jour, pendant un an. Il y a eu un silence. L'évêque de Limoges a noté quelque chose, et il a souligné."; } X.appliquerP(S, { vent: 6, espoir: -3 }); return mot ? "Le clerc a dit que l'encre était effacée à cet endroit. Elle ne l'était pas." : "Le clerc a dit que la page d'après manquait. Il avait le pouce dessus."; } },
      { l: "Dire que ce livre est à nous, et tout ce qu'il contient", ...E({ espoir: 6, vent: 3, defenseurs: 14 }) },
      { l: "Se taire", ...E({ vent: 4, espoir: -2 }) }]; },
  },
  p_autier: {
    titre: "Un autre bûcher, à Toulouse", img: "flamme", statut: "avéré", codex: "p_autier",
    texte: () => `Une lettre du Midi, glissée dans un pain. Le 10 avril, devant la cathédrale de Toulouse, on a brûlé Pierre Autier, vieux notaire d'Ax, le dernier grand prêcheur des bons hommes. Il a dit, à ce qu'on raconte, que si on le laissait parler, il convertirait toute la place.\n\nL'inquisiteur Bernard Gui, qui l'a jugé, a aussi votre dossier sur sa table. Les mêmes questions, les mêmes cachots, et le même mot, déjà, pour ceux qui reviennent sur leurs aveux : relaps.`,
    choix: () => [
      { l: "Lire la lettre aux prisonniers", ...E({ espoir: -4, vent: -4, piece: "contradictions" }) , d: "Qu'ils sachent ce que veut dire « relaps »" },
      { l: "Se tenir le plus loin possible de ces hérétiques", ...E({ pape: 4, espoir: -2 }) },
      { l: "Écrire que l'on brûle décidément beaucoup", ...E({ vent: -6, roi: 3 }) }],
  },
  p_mai: {
    titre: "L'archevêque de Sens", img: "flamme", statut: "avéré", codex: "p_mai",
    ctx: S => { const p = P(S); return { D: p.roi * .6 + p.vent * .25 - p.pape * .35 + Math.min(30, p.defenseurs / 24) - (p.surs ? 13 : 0) }; },
    texte: (S, c) => `Philippe de Marigny est archevêque depuis peu. Son frère conseille le roi. Il réunit son concile en deux jours et trouve la phrase qui manquait : celui qui retire ses aveux est retombé dans l'erreur. Et pour cela, il n'y a qu'une peine.\n\nIl a ${pl(Math.min(54, Math.max(12, Math.round(P(S).defenseurs / 9))), "nom")} sur sa liste. ${c.D >= 52 ? "Rien ni personne ne semble pouvoir l'arrêter." : c.D >= 38 ? "Il ira au bout, si personne ne l'en empêche." : "On dit qu'il hésite. Le vent tourne et il le sent."}`,
    choix: (S, c) => { const p = P(S), n = Math.min(54, Math.max(12, Math.round(p.defenseurs / 9))), prot = Object.values(p.R).filter(r => r.sort === "protege").length, pa = Math.min(.85, .2 + (p.pape - 40) / 50 + (38 - Math.min(c.D, 60)) / 120), pr = Math.min(.75, .12 + prot * .1 + (X.appuiMoyen(S) - 48) / 90);
      const feu = S => { p.faits.mai = 1; p.morts += n; p.defenseurs = Math.round(p.defenseurs * .12); X.appliquerP(S, { espoir: -26, vent: -7, pape: -5, roi: 3, piece: "martyrs" }); if (pris(S, "bologne")) { X.mourirP(S, X.frere(S, "bologne"), "a disparu de sa cellule, au printemps 1310"); } noter(S, `${n} défenseurs de l'Ordre sont brûlés près de Paris.`, "mauvais"); return `On les a menés dans des charrettes, hors de la porte Saint-Antoine. Chacun pouvait encore sauver sa vie d'un mot. Aucun ne l'a dit.\n\nLe lendemain, presque plus personne ne veut défendre le Temple. ${X.vivant(S, "bologne") ? "" : "La table de Pierre de Bologne est vide, avec la plume encore posée dessus. "}Mais ceux qui étaient là n'oublieront pas.`; };
      const sauf = t => S => { p.faits.mai = 1; X.appliquerP(S, { espoir: 13, pape: 4 }); if (p.defenseurs >= 150) X.piece(S, "defenseurs"); noter(S, "L'archevêque de Sens renonce à juger les défenseurs.", "bon"); return t; };
      return [
        { l: "Que personne ne retire son nom", eff: { proc: {} }, d: c.D >= 38 ? "Presque aucune chance qu'il recule" : "Il peut reculer", fx: S => c.D + (rnd(S) - .5) * 12 >= 38 ? feu(S) : sauf("Le matin venu, les charrettes attendaient. L'archevêque a relu sa liste, puis demandé un délai. Il n'a jamais fixé d'autre date.")(S) },
        { l: "Retirer la défense, sauver les hommes", eff: { proc: { espoir: -11, roi: -3 } }, fx: S => { p.faits.mai = 1; p.defenseurs = Math.round(p.defenseurs * .3); return "Cela s'est fait en une matinée. Un par un, ils sont venus rayer leur nom. Certains pleuraient de honte. Ils sont vivants."; } },
        { l: "Envoyer un cavalier au pape, cette nuit", si: p.pape >= 44, sinon: "Il faut 44 de courage du pape", eff: { proc: { or: -40 } }, d: pct(pa), fx: S => rnd(S) < pa ? sauf("Le cavalier est revenu en six jours, avec trois lignes et un sceau. L'archevêque les a lues debout. Il a renvoyé les charrettes.")(S) : feu(S) },
        { l: "Faire protester les princes", si: prot >= 2, sinon: "Il faut deux royaumes qui protègent l'Ordre", eff: { proc: { roi: 2 } }, d: pct(pr), fx: S => rnd(S) < pr ? sauf("Trois ambassadeurs se sont présentés le même matin, comme par hasard. L'archevêque a découvert qu'il avait besoin de consulter.")(S) : feu(S) }]; },
  },
  p_conciles: {
    titre: "Ce qu'en pensent les autres", img: "tour", statut: "avéré", codex: "p_mayence",
    ctx: S => ({ L: [["empire", "mayence"], ["castille", "salamanque"], ["italie", "ravenne"], ["aragon", "tarragone"], ["chypre", "nicosie"], ["angleterre", "londres"]].map(([k, id]) => [k, X.avis(S, k, id)]) }),
    texte: (S, c) => { const g = s => c.L.filter(x => x[1] === s).map(x => ROYP[x[0]].n), l = L => L.length > 1 ? L.slice(0, -1).join(", ") + " et " + L[L.length - 1] : L[0]; ["p_ravenne", "p_salamanque", "p_chypre", "p_angleterre"].forEach(k => M.ouvrirCodex(S, k)); return `Hors de France, les évêques ont fini d'interroger. ${g("innocent").length ? `Innocents, disent-ils : ${l(g("innocent"))}. ` : "Aucun n'ose dire l'Ordre innocent. "}${g("partage").length ? `On hésite encore : ${l(g("partage"))}. ` : ""}${g("coupable").length ? `On condamne : ${l(g("coupable"))}.` : ""}\n\n${X.vivant(S, "salm") && P(S).R.empire.avis === "innocent" ? "On raconte qu'à Mayence, Hugues de Salm est entré dans la salle avec vingt frères en armes. « On nous dit que vous parlez de nous. » On a continué plus poliment." : "Là où l'on n'a torturé personne, presque personne n'a rien avoué."}`; },
    choix: S => [
      { l: "Faire copier ces avis pour le concile", ...E({ or: -30, appui: { tous: 5 } }) },
      { l: "Les faire lire dans les églises", ...E({ vent: -10, roi: 3 }) },
      { l: "Attendre le bon moment", ...E({ roi: -3, pape: 2 }) }],
  },
  p_anagni: {
    titre: "Le prix d'un pape mort", img: "couronne", statut: "avéré", codex: "p_anagni",
    texte: () => `Le roi menace de faire juger la mémoire de Boniface VIII, mort après l'outrage d'Anagni. Clément V donnerait n'importe quoi pour éviter ce procès-là. Le roi le sait. Il sait aussi ce qu'il veut en échange.\n\nVous êtes la monnaie de ce marché. Une monnaie peut parler.`,
    choix: S => [
      { l: "Rappeler qui était à Anagni", ...E({ piece: "anagni", roi: 5, pape: 3 }, "Nogaret est toujours excommunié") },
      { l: "Offrir au roi nos biens de France", eff: { proc: { roi: -14, espoir: -6, vent: -2 } }, d: "Il en a déjà pris l'essentiel", fx: S => { P(S).faits.renonce = 1; return "Philippe a fait relire la phrase deux fois. Il cherchait le piège. Il n'y en avait pas : vous lui donniez ce qu'il avait déjà volé, et il ne pouvait plus le dire volé."; } },
      { l: "Promettre au pape des hommes et des murs", si: X.nidsPrets(S).length > 0, sinon: "Il faut un refuge prêt à 100 %", ...E({ pape: 13, roi: 2 }) },
      { l: "Se taire", ...E({ pape: -4 }) }],
  },
  p_vienne: {
    titre: "Cent vingt évêques", img: "clefs", statut: "avéré", codex: "p_vienne", avant: S => { const p = P(S); if (p.defenseurs >= 180) X.piece(S, "defenseurs"); },
    texte: S => `Le concile s'ouvre le 16 octobre 1311 à Vienne, au bord du Rhône. Le pape en attendait trois cents, il en est venu cent vingt. Il leur pose trois questions. La première, c'est vous.\n\nOn n'a invité personne à défendre le Temple. ${X.dehors(S).length > 3 ? "Vos frères libres ont dormi dans les granges autour de la ville." : "Vous n'avez presque plus personne à envoyer."}`,
    choix: S => { const L = X.dehors(S).filter(c => !GENS[c].ici || ["salm", "montecucco", "saguardia"].includes(c)); return [
      { l: "Entrer dans la salle, en manteau blanc", si: L.length >= 2, sinon: "Il faut deux frères libres", eff: { proc: { espoir: 4, roi: 2 } }, d: H, fx: S => { X.concile(S); P(S).concile.conv += 7; const c = L[M.entier(S, 0, L.length - 1)], F = X.fiche(S, P(S).id[c]); if (rnd(S) < .45) { F.etat = "pris"; F.lieu = "prison"; F.tenue = 60; return `La porte s'est ouverte et ils sont entrés, en blanc, avec la croix. Cent vingt évêques se sont tus. Le pape les a fait arrêter. ${nom(S, c)} a eu le temps de dire qu'ils étaient deux mille autour de Lyon, prêts à parler.`; } return "La porte s'est ouverte et ils sont entrés, en blanc, avec la croix. Cent vingt évêques se sont tus. Avant qu'on appelle la garde, ils avaient dit l'essentiel et repris leurs chevaux."; } },
      { l: "Faire porter un mémoire scellé", eff: { proc: { pape: 3 } }, fx: S => { X.concile(S); P(S).concile.conv += 2; return "Le mémoire est arrivé entre deux dossiers sur les franciscains. Quelqu'un l'a lu jusqu'au bout. Puis il l'a passé à son voisin."; } },
      { l: "S'en remettre aux évêques amis", eff: { proc: { appui: { tous: 3 } } }, fx: S => { X.concile(S); return "Ils parleront pour vous, le soir, à table, là où se font les conciles."; } }]; },
  },
  p_roi: {
    titre: "Une armée devant le concile", img: "couronne", statut: "avéré", codex: "p_vox", avant: S => X.appliquerP(S, { roi: 5 }),
    texte: S => `${P(S).vote >= 50 ? `${P(S).vote} évêques sur cent veulent que le Temple puisse se défendre. Le pape a la lettre de leur vote dans la main.` : `Seuls ${P(S).vote} évêques sur cent veulent que le Temple puisse se défendre. Le pape a l'air presque soulagé.`}\n\nLe 20 mars 1312, Philippe le Bel arrive à Vienne avec ses fils, ses frères et une troupe en armes. Il s'assoit à la droite du pape, un peu plus bas. Clément V a deux jours pour choisir ses mots. Vous avez deux jours pour lui en proposer.`,
    choix: S => { const p = P(S), am = X.appuiMoyen(S), nids = X.nidsPrets(S), va = q => S => { const s = X.trancher(S, q); issue(S, s); return SENTENCES[s](S); }; return [
      { l: "Exiger qu'on respecte le vote", eff: { proc: {} }, d: `Être lavé, ou tout perdre. ${X.espoirDe(S, "vote")}`, fx: va("vote") },
      { l: "Proposer l'union avec l'Hôpital", si: !!p.faits.union || p.pape >= 58, sinon: "Il fallait l'accepter en 1307, ou 58 de courage du pape", eff: { proc: {} }, d: `Un seul ordre, un autre nom. ${X.espoirDe(S, "fusion")}`, fx: va("fusion") },
      { l: "Laisser la France et vivre ailleurs", si: nids.length >= 1 && am >= 50, sinon: "Il faut un refuge prêt et 50 d'appui moyen", eff: { proc: {} }, d: `Le Temple sans Paris. ${X.espoirDe(S, "france")}`, fx: va("france") },
      { l: "Ne rien demander", eff: { proc: { roi: -6 } }, d: `${H} : supprimés sans être jugés`, fx: S => { const p = P(S); p.sentence = X.balance(S) + (rnd(S) - .5) * 8 >= X.SEUILS.provision - 8 ? "provision" : "condamne"; p.acte = 6; issue(S, p.sentence); return SENTENCES[p.sentence](S); } }]; },
  },
  // ---------- la fin ----------
  p_ile: {
    titre: "Un échafaud devant Notre-Dame", img: "flamme", statut: "débattu", codex: "p_ile",
    texte: S => `Mars 1314. Plus de six ans de cellule. On a dressé un échafaud devant la cathédrale pour y lire la sentence des derniers dignitaires. Ils sont ${["molay", "pairaud", "charnay", "gonneville"].filter(c => pris(S, c)).length} : ${["molay", "pairaud", "charnay", "gonneville"].filter(c => pris(S, c)).map(c => nom(S, c)).join(", ")}.\n\nLa prison à vie. C'est la clémence promise, à condition de se taire. Il y a beaucoup de monde sur le parvis et il fait beau. Jacques de Molay a ${age(S, X.frere(S, "molay"))} ans. On lui demande s'il a compris.`,
    choix: S => { const p = P(S), av = c => pris(S, c) && (X.fiche(S, p.id[c]).tenue >= 30 || X.fiche(S, p.id[c]).nie > 0 || GENS[c].f[7].includes("hardi")); return [
      { l: "Parler", eff: { proc: { vent: -14 } }, d: H, fx: S => { p.parole = 1; const ch = av("charnay"); M.ouvrirCodex(S, "p_malediction"); X.mourirP(S, X.frere(S, "molay"), "est mort sur l'île, en mars 1314"); if (ch) X.mourirP(S, X.frere(S, "charnay"), "est mort sur l'île, aux côtés du Maître"); finir(S); return `« L'Ordre est pur, il est saint. Mon seul crime est d'avoir menti contre lui, par peur. »\n\n${ch ? "Geoffroy de Charnay s'est avancé d'un pas et a dit la même chose. " : ""}Les cardinaux n'avaient pas prévu cela. Le roi n'a pas attendu leur avis. Le soir, sur la petite île au milieu de la Seine, il a demandé qu'on le tourne vers Notre-Dame.\n\nOn raconte que des gens ont traversé à la nage, dans la nuit, pour rapporter un peu de cendre.`; } },
      { l: "Se taire, et vivre", eff: { proc: { vent: 4 } }, fx: S => { finir(S); return "Il a dit qu'il avait compris. On l'a reconduit par la petite porte. Sur le parvis, la foule est restée un moment, comme si quelque chose devait encore arriver, puis chacun est rentré dîner."; } },
      { l: "Attendre que la foule parle pour lui", si: p.vent <= 24, sinon: "Il faut une rumeur à 24 ou moins", eff: { proc: {} }, d: "Scène inventée", fx: S => { if (rnd(S) < .6) { p.parole = 1; for (const c of ["molay", "charnay", "pairaud", "gonneville"]) if (pris(S, c)) X.fiche(S, p.id[c]).etat = "absous"; X.appliquerP(S, { vent: -8 }); finir(S); return "Personne n'a crié. Mais personne n'est parti. Mille, puis trois mille personnes, debout, sans un mot, devant l'échafaud. Au bout d'une heure, les cardinaux ont parlé d'un monastère, loin, avec un jardin."; } finir(S); return "Quelqu'un a crié. Les sergents ont chargé. On a emmené les prisonniers par la petite porte, et la place était vide avant midi."; } }]; },
  },
  p_ailleurs: {
    titre: "Mars 1314, ailleurs", img: "sceau", statut: "fiction", codex: "p_ile",
    texte: S => { const c = X.vivant(S, "molay") ? "molay" : X.dehors(S).find(c => X.vivant(S, c)), F = c && X.fiche(S, P(S).id[c]), k = ROYP[F?.lieu] ? F.lieu : null; return `Dans l'histoire, ce soir-là, un feu brûle sur une petite île de la Seine. Pas dans la vôtre.\n\n${c ? nom(S, c) : "Un vieux frère"} est assis sur un banc de pierre, ${k ? ROYP[k].en : "loin de Paris"}. ${["acquitte", "horsfrance"].includes(P(S).sentence) ? "On sonne l'office. Les frères passent en manteau blanc, plus lents qu'autrefois." : "Il porte un autre manteau, mais il s'assoit toujours à la même place à la chapelle."} Un novice lui demande si tout ce qu'on raconte est vrai.`; },
    choix: S => [
      { l: "Lui dicter ce qui s'est passé", ...E({ vent: -8 }), fx: S => { P(S).parole = 1; P(S).nArch = (P(S).nArch || 0) + 1; finir(S); return "Il a fallu tout l'été. Le novice écrivait mal et posait trop de questions. À la fin, il y avait quarante-deux feuillets, et personne n'avait menti."; } },
      { l: "Lui donner le sceau, et rien d'autre", ...E({ espoir: 6 }), fx: S => { finir(S); return "« Deux chevaliers sur un cheval », a dit le novice. « Vous étiez si pauvres ? » Le vieil homme a ri. « Au début, oui. C'était le meilleur moment. »"; } },
      { l: "Lui montrer comment on tient une porte", ...E({}), fx: S => { for (const k in P(S).nids) P(S).nids[k] = Math.min(100, P(S).nids[k] + 15); finir(S); return "Ils se sont levés tous les deux. Le bouclier était trop lourd, comme il l'est toujours la première fois."; } }],
  },
};
const SENTENCES = {
  acquitte: () => "Clément V est entré seul dans la salle. Il a lu le vote des évêques, puis un texte de trois lignes. Rien n'est prouvé. L'Ordre peut se défendre, donc il existe encore. Philippe le Bel s'est levé avant la fin.\n\nPersonne n'a applaudi. On n'applaudit pas un pape qui vient de désobéir à un roi. Mais dans les granges autour de Lyon, cette nuit-là, on a chanté.",
  fusion: () => "Le Temple et l'Hôpital ne feront plus qu'un. Le pape a trouvé la phrase qui sauve tout le monde : on ne supprime pas l'Ordre, on l'agrandit. Le roi a eu les terres de France. Les frères ont eu le droit de vivre.\n\nIl a fallu choisir un manteau. Après trois jours de dispute, on a gardé la croix.",
  horsfrance: S => `Le Temple de France est supprimé. Celui des autres royaumes « reste à la disposition du Saint-Siège ». C'est une formule de juriste. Elle veut dire : partez, et ne faites pas de bruit.\n\n${X.nidsPrets(S).map(k => NIDS[k]).join(", ")} ${X.nidsPrets(S).length > 1 || X.nidsPrets(S)[0] === "empire" ? "ouvrent leurs portes" : "ouvre ses portes"} dès le printemps.`,
  provision: () => "« Non sans amertume et douleur de cœur, nous supprimons l'Ordre du Temple. » Non par un jugement, précise le pape, mais par provision, parce que le nom est trop sali pour servir encore.\n\nIl est interdit de prendre la parole, sous peine d'excommunication. Les évêques regardent leurs mains. L'Ordre n'a pas été condamné. Il n'existe plus.",
  condamne: () => "Le texte est long et chaque phrase commence par « attendu que ». À la fin, il n'y a plus rien à attendre. L'Ordre est déclaré hérétique, tout entier, depuis toujours.\n\nPhilippe le Bel a gardé un visage de pierre. Nogaret, dans l'ombre d'un pilier, a rangé ses papiers avec beaucoup de soin.",
};
function issue(S, s) { // ce que devient chacun après la sentence
  const p = P(S); noter(S, X.VERDICTS[s] + ".", ["acquitte", "fusion", "horsfrance"].includes(s) ? "bon" : "mauvais"); M.ouvrirCodex(S, "p_vox"); M.ouvrirCodex(S, s === "fusion" || s === "provision" ? "p_hopital" : "p_vienne"); if (X.nidsPrets(S).includes("portugal") || s === "provision") M.ouvrirCodex(S, "p_christ"); if (X.nidsPrets(S).includes("aragon")) M.ouvrirCodex(S, "p_montesa");
  const doux = ["acquitte", "fusion", "horsfrance"].includes(s), chefs = ["molay", "pairaud", "charnay", "gonneville"]; for (const c of X.captifs(S)) { const F = X.fiche(S, p.id[c]); if (doux || !chefs.includes(c)) F.etat = "absous"; } if (s === "condamne") { p.morts += 30; }
  p.quand = "Mars 1314"; S.tour = M.annee(S) >= 1314 ? S.tour : (1313 - 1119) * 4 + 3; declencher(S, X.etat(S, "molay") === "pris" ? "p_ile" : "p_ailleurs");
}
function finir(S) { for (const c of X.captifs(S)) X.fiche(S, P(S).id[c]).etat = "condamne"; X.clore(S); }

// ---------- les deux combats ----------
export const SCENES3 = {
  porte(S, ok, o) {
    const p = P(S); if (ok) { const n = Math.min(260, p.or.paris); p.or.paris -= n; p.or.cache += n; X.appliquerP(S, { espoir: 13, roi: 7, vent: 5 }); noter(S, "Des Templiers forcent la porte et quittent Paris.", "bon"); } else X.appliquerP(S, { espoir: 5, roi: 8, vent: 9 });
    S.file.push({ type: "rapport", titre: ok ? "La porte est ouverte" : "La herse est retombée", img: "epees", ton: ok ? "bon" : "mauvais", txt: ok ? "Ils sont sortis au galop par la rue du Temple, avec deux coffres et le sceau. Derrière eux, la cloche s'est mise à sonner.\n\nLe roi dira demain que des innocents ne se battent pas. Il aura raison sur un point : dans l'histoire, aucun n'a tiré l'épée." : "Ils étaient trop nombreux dans la rue, avec des torches jusqu'au pont. On a fermé la grande porte sur les derniers. Le roi dira demain que des innocents ne se battent pas." }); X.aube(S);
  },
  miravet(S, ok) {
    const p = P(S), A = p.R.aragon; if (ok) { A.ferme = 0; p.nids.aragon = Math.min(100, (p.nids.aragon || 0) + 45); X.appliquerP(S, { appui: { aragon: 9 }, espoir: 12, vent: -3 }); noter(S, "Miravet repousse l'assaut du roi d'Aragon.", "bon"); } else { X.appliquerP(S, { appui: { aragon: -3 }, espoir: 3 }); noter(S, "Miravet tombe, dernière porte après dernière porte.", "mauvais"); }
    S.file.push({ type: "rapport", titre: ok ? "Miravet tient" : "Miravet est tombé", img: "tour", ton: ok ? "bon" : "mauvais", codex: "p_aragon", txt: ok ? "Le roi Jacques a regardé l'assaut depuis l'autre rive. Le lendemain, il a envoyé du vin et un notaire. On discutera d'un nouvel ordre, avec d'autres couleurs et les mêmes hommes." : "Les six derniers sont sortis de la tour en portant le septième. Le roi Jacques les a fait soigner. Il voulait les murs, pas les moines." });
  },
};
