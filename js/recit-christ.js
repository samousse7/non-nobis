// « La croix et la mer », 1307 à 1460 : le Temple du Portugal change de nom, puis prend la mer.
// Les dates, les bulles et les batailles sont celles de l'histoire. Ce que fait votre maison entre deux dates est inventé.
import { legende } from "./recits-relief.js";
import { portrait } from "./dessins.js";
import { inscrire, homme, dater, evt, rap, combat, essai, mots, occuper, noter, dispo, val, borne, dur, rnd, ouvrir, perdre, equipe } from "./recits.js";
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`, X = R => R.x, C = x => x.replace(/^./, c => c.toUpperCase());
const MAIS = { tomar: ["Tomar", "Le couvent, la rotonde et les coffres."], branco: ["Castelo Branco", "La garde de la frontière, face à l'Alcántara."], soure: ["Soure", "La première terre reçue au Portugal, en 1128."], pombal: ["Pombal", "Un château, deux moulins, des procès."], idanha: ["Idanha", "Des troupeaux et des ruines plus vieilles que tout."], almourol: ["Almourol", "Un rocher au milieu du Tage."], montalvao: ["Montalvão", "Une petite maison, loin des bureaux."] };
const COTE = [["sagres", "Sagres"], ["safi", "Safi"], ["noun", "le cap Noun"], ["bojador", "le cap Bojador"], ["oro", "le Rio de Oro"], ["arguin", "la baie d'Arguin"]];
const RIVAUX = ["Le prieur de l'Hôpital", "L'évêque de Coimbra", "L'évêque de la Guarda", "Un cousin du roi", "Le maître d'Alcántara"];
const TEMPS = [
  { an: 1307, q: 3, d: "Janvier 1308", ev: "lettre", p: 1, o: 2 }, { an: 1309, q: 2, d: "27 novembre 1309", ev: "soure", p: 1, o: 2 }, { an: 1310, q: 2, d: "Octobre 1310", ev: "salamanque", p: 1, o: 2 }, { an: 1312, q: 1, d: "Été 1312", ev: "vasco", p: 1, o: 2 }, { an: 1314, q: 0, d: "Avril 1314", ev: "enquete", p: 1, o: 2 }, { an: 1317, q: 1, d: "Été 1317", ev: "montesa", p: 1, o: 2 },
  { an: 1318, q: 3, d: "14 mars 1319", ev: "bulle", p: 1, o: 0 }, { an: 1319, q: 2, d: "Novembre 1319", ev: "habit", p: 2, o: 2 }, { an: 1321, q: 1, d: "Juin 1321", ev: "statuts", p: 2, o: 2 }, { an: 1340, q: 1, d: "Été 1340", ev: "appel", p: 2, o: 2 }, { an: 1340, q: 2, d: "30 octobre 1340", ev: "salado", p: 2, o: 0 }, { an: 1357, q: 1, d: "Été 1357", ev: "retour", p: 2, o: 0 },
  { an: 1415, q: 1.6, d: "21 août 1415", ev: "ceuta", p: 3, o: 0 }, { an: 1420, q: 0, d: "25 mai 1420", ev: "infant", p: 3, o: 2, v: 1 }, { an: 1423, q: 1, d: "Été 1423", ev: "madere", p: 3, o: 2, v: 1 }, { an: 1426, q: 1, d: "Été 1426", ev: "peur", p: 3, o: 2, v: 1 }, { an: 1429, q: 1, d: "Été 1429", ev: "comptes", p: 3, o: 2, v: 1 }, { an: 1432, q: 1, d: "Été 1432", ev: "gil", p: 3, o: 2, v: 1 }, { an: 1434, q: 1, d: "Été 1434", ev: "gil34", p: 3, o: 2, v: 1 }, { an: 1436, q: 1, d: "Été 1436", ev: "traces", p: 3, o: 2, v: 1 },
  { an: 1437, q: 2, d: "Septembre 1437", ev: "tanger", p: 3, o: 0 }, { an: 1438, q: 0, d: "Printemps 1438", ev: "leiria", p: 3, o: 0 }, { an: 1441, q: 1, d: "Été 1441", ev: "adahu", p: 4, o: 0 }, { an: 1444, q: 1.5, d: "8 août 1444", ev: "lagos", p: 4, o: 0 }, { an: 1456, q: 0, d: "13 mars 1456", ev: "spirituel", p: 4, o: 0 }, { an: 1460, q: 2.6, d: "13 novembre 1460", ev: "sagres", p: 4, o: 0 },
];
const ici = R => TEMPS[R.i], tenues = R => Object.values(X(R).m).filter(m => m.t).length;
function mv(R, o) { const x = X(R); for (const k in o) x[k] = ["or", "freres"].includes(k) ? Math.max(0, Math.round(x[k] + o[k])) : borne(x[k] + (k === "roi" && o[k] > 0 ? o[k] * borne(1.5 - x.roi / 72, .3, 1) : o[k])); }
const ef = (n, m) => [n, m], F = (R, n) => equipe(R).find(f => f.nom.includes(n));

export const CODEX = {
  patience: ["Un roi qui ne se presse pas", "avere", "Le 3 janvier 1308, Clément V demande au roi Denis d'arrêter les Templiers du Portugal. Le roi répond avec prudence. Il fait mettre leurs biens sous sa garde. Aucune arrestation n'est connue par les documents."],
  soure: ["Quatre châteaux repris", "avere", "Le 27 novembre 1309, un tribunal royal rend Soure, Pombal, Ega et Redinha à la Couronne. Le roi disait que ses ancêtres ne les avaient jamais vraiment donnés. Elles reviendront à l'ordre du Christ."],
  pacte: ["Le pacte des rois d'Espagne", "avere", "Au début de 1310, Denis s'entend avec Ferdinand IV de Castille, puis avec l'Aragon : si l'Ordre est supprimé, ses biens ne quitteront pas leurs royaumes. L'Hôpital ne pourra pas les prendre."],
  salamanque: ["Salamanque, octobre 1310", "avere", "Réunis à Salamanque, les évêques entendent les Templiers de Castille, de León et de Portugal. Ils les déclarent innocents. Le pape garde pour lui la décision finale."],
  providam: ["L'exception", "avere", "Le 2 mai 1312, la bulle Ad providam donne les biens du Temple à l'Hôpital, sauf en Castille, en Aragon, au Portugal et à Majorque. Le pape dit qu'il décidera plus tard. Il ne décidera pas : il meurt en 1314."],
  vasco: ["Le dernier maître", "avere", "Vasco Fernandes dirige le Temple du Portugal depuis les années 1290. Il est arrêté en Castille au début de 1312. Il avait prêté 50 000 tournois au maître d'Alcántara. Il finira commandeur de Montalvão, dans l'ordre du Christ, et mourra vers 1323."],
  enquete: ["Avril 1314", "avere", "Une enquête royale entend des témoins sur la conduite des frères et sur leurs terres. Presque tous parlent bien d'eux. L'un des témoins, André Gonçalves, de Pombal, dit s'être trouvé à Acre en 1291."],
  montesa: ["Montesa", "avere", "En juin 1317, Jean XXII crée l'ordre de Montesa avec les biens du Temple et de l'Hôpital dans le royaume de Valence. Le Portugal tient son précédent."],
  bulle: ["Ad ea ex quibus", "avere", "Par la bulle du 14 mars 1319, Jean XXII fonde la Milice de Notre Seigneur Jésus-Christ. Le chevalier João Lourenço de Monsaraz et le chanoine Pedro Peres ont négocié à Avignon pour le roi. Le premier maître, Gil Martins, vient de l'ordre d'Avis."],
  habit: ["La croix vidée", "avere", "L'ordre du Christ porte sur le manteau blanc une croix rouge dont le centre laisse voir une croix blanche. Le premier siège est à Castro Marim, au bord du Guadiana, face aux terres de Grenade."],
  statuts: ["Combien sont-ils ?", "avere", "Les statuts de 1321 prévoient au moins 86 frères, dont 71 chevaliers. Le deuxième maître est João Lourenço, celui qui avait négocié à Avignon."],
  continuite: ["Le même ordre ?", "debattu", "Les biens, les châteaux et une partie des hommes sont ceux du Temple. Mais c'est un ordre neuf, sous une autre règle, avec un premier maître venu d'ailleurs et un roi qui surveille. Les historiens discutent du mot juste : suite, héritage ou remplacement."],
  salado: ["Le Rio Salado", "avere", "Le 30 octobre 1340, près de Tarifa, Alphonse XI de Castille et Alphonse IV de Portugal battent le sultan mérinide Abu al-Hasan et Yusuf Ier de Grenade. Les Portugais font face aux Grenadins. Le maître du Christ, Estêvão Gonçalves Leitão, est sur le champ de bataille. Le prieur de l'Hôpital y montre un morceau de la Vraie Croix, venu de Marmelar."],
  retour: ["Retour à Tomar", "avere", "L'ordre quitte Castro Marim et s'installe à Tomar en 1357. Certains historiens préfèrent une date après 1366. La rotonde des Templiers devient l'église du nouvel ordre."],
  ceuta: ["Ceuta", "avere", "Le 21 août 1415, le roi Jean Ier prend Ceuta en un jour, avec ses fils. Le maître du Christ, Lopo Dias de Sousa, y était. La ville coûtera très cher à garder."],
  infant: ["Le gouverneur", "avere", "Le 25 mai 1420, le pape Martin V nomme l'infant Henri administrateur de l'ordre du Christ. Il le restera jusqu'à sa mort. Les revenus de l'ordre paient une partie des voyages. On ne l'appelle « le Navigateur » que depuis le XIXe siècle."],
  ecole: ["L'école de Sagres", "legende", "On a longtemps raconté qu'Henri avait fondé à Sagres une école savante, avec un observatoire. Aucun document de son temps n'en parle. Il réunissait des pilotes, des cartographes et des marchands, souvent à Lagos."],
  voiles: ["La croix sur les voiles", "debattu", "On peint toujours les caravelles d'Henri avec la croix du Christ. Elle est bien attestée sur les grandes voiles vers 1500. Pour les années 1430, rien ne le prouve."],
  madere: ["Madère", "avere", "João Gonçalves Zarco et Tristão Vaz Teixeira abordent Porto Santo et Madère entre 1418 et 1420. On y plante du blé, puis de la canne à sucre. On raconte que des lapins, lâchés à Porto Santo, ont tout mangé."],
  bojador: ["Le cap de la peur", "avere", "Le chroniqueur Zurara rapporte les craintes des marins : au-delà du cap Bojador, ni eau, ni arbre, ni homme, et des courants qui empêchent de revenir. Le vrai danger est là : des hauts-fonds, de la brume, un vent qui pousse vers le sud. Il parle d'une quinzaine d'essais manqués en douze ans."],
  gil: ["Gil Eanes", "avere", "Cet écuyer de Lagos renonce une première fois en 1433. En 1434, il passe le cap en s'éloignant de la côte. Il ne trouve ni homme ni maison. Il rapporte des fleurs que l'on appelle roses de Sainte-Marie."],
  tanger: ["Le désastre de Tanger", "avere", "À l'automne 1437, Henri attaque Tanger avec trop peu d'hommes et des échelles trop courtes. Il finit assiégé dans son propre camp. Le 17 octobre, il promet de rendre Ceuta et laisse son frère Fernando en otage."],
  fernando: ["L'infant saint", "avere", "Les Cortes de Leiria, en 1438, ne se décident pas à rendre Ceuta. Le roi Duarte meurt la même année. Fernando meurt prisonnier à Fès, le 5 juin 1443. On l'appellera le Prince saint."],
  adahu: ["Adahu", "avere", "En 1441, Antão Gonçalves et Nuno Tristão enlèvent des gens sur la côte du Sahara. L'un d'eux, Adahu, est un noble qui parle arabe et connaît le pays. Il négocie son retour en promettant d'autres captifs à sa place. On le ramène en 1442. Il s'en va et ne revient pas payer."],
  lagos: ["Le 8 août 1444", "avere", "Lançarote de Freitas débarque 235 captifs à Lagos. Zurara, qui sert l'infant, raconte le partage : on sépare les pères des fils et les frères des frères. Henri, à cheval, reçoit son cinquième, 46 personnes. C'est l'une des premières grandes ventes de la traite atlantique vers l'Europe."],
  spirituel: ["Le spirituel, du cap jusqu'aux Indes", "avere", "En 1455, Nicolas V réserve au Portugal les terres et les mers au sud du cap Bojador, et l'autorise à asservir ceux qu'il y soumet. Le 13 mars 1456, Calixte III donne à l'ordre du Christ la charge des églises de ces terres, « jusqu'aux Indes »."],
  fin: ["Et après ?", "avere", "Henri meurt à Sagres le 13 novembre 1460. L'ordre passe ensuite aux rois. Vasco de Gama y entre après son grand voyage. Marie Ire le sécularise en 1789, le couvent ferme en 1834. Le nom vit encore : c'est une décoration de la République portugaise."],
};

// ---------- les scènes ----------
const EV = {
  lettre: {
    titre: "Une lettre du pape", scene: "cour", statut: "avere", codex: "patience", pers: "denis",
    texte: () => "Le pape demande au roi de Portugal d'arrêter tous les Templiers de son royaume, en secret, le même jour. La lettre a mis cinq semaines à venir. Pour un secret, c'est long.\n\nLe roi Denis la lit deux fois. Il écrit des chansons, il a planté une forêt et fondé une université. Il pose la lettre à l'envers sur la table. « Combien de temps me donne-t-on pour ne pas comprendre ? »",
    choix: () => [
      { l: "Lui remettre les clefs, contre un reçu", eff: [ef(12, "Roi"), ef(-10, "deniers")], f: R => { mv(R, { roi: 14, or: -10 }); return "Il a pris les clefs et signé le reçu. Le lendemain, il vous a fait rendre les clefs. Il a gardé le reçu."; } },
      { l: "Demander à être jugés ici, par des gens d'ici", eff: [ef(6, "Avignon"), ef(4, "Roi")], f: R => { mv(R, { avi: 6, roi: 5 }); return "« C'est une bonne idée », a dit le roi. « Je vais la trouver moi-même la semaine prochaine. »"; } },
      { l: "Disperser les frères dans les petites maisons", eff: [ef(6, "frères"), ef(-6, "Roi")], f: R => { mv(R, { freres: 5, roi: -6 }); return "Ils sont partis par deux, la nuit. Au matin, le réfectoire de Tomar avait l'air d'attendre quelqu'un."; } },
    ],
  },
  soure: {
    titre: "Le roi reprend quatre châteaux", scene: "conseil", statut: "avere", codex: "soure", pers: "denis",
    texte: () => "Le tribunal du roi a trouvé des chartes anciennes. Elles disent que Soure, Pombal, Ega et Redinha n'ont jamais été données pour de bon. L'encre est belle. Elle est même un peu fraîche.\n\n« Je les prends pour que personne d'autre ne les prenne », vous dit Denis. Il a l'air sincère. C'est ce qui est difficile avec lui.",
    choix: R => [
      { l: "Plier, et demander un papier pour le jour où cela changera", eff: [ef(8, "Roi"), "Deux maisons en moins pour l'instant"], f: R => { perdreM(R, ["soure", "pombal"], "roi"); mv(R, { roi: 9 }); X(R).papier = 1; return "Il l'a écrit de sa main, en vers. On a mis du temps à comprendre que c'était un engagement."; } },
      { l: "Plaider jusqu'au bout", eff: [ef(-10, "Roi"), ef(4, "Avignon")], d: "Peut-être une maison sauvée", f: R => { const ok = essai(R, .42 - dur(R) * .08); perdreM(R, ok ? ["soure"] : ["soure", "pombal"], "roi"); mv(R, { roi: -10, avi: 4 }); return ok ? "On vous a laissé Pombal, à cause des moulins. Personne ne voulait s'occuper des procès." : "Vous avez parlé trois heures. Le juge a hoché la tête aux bons moments. Il avait déjà signé."; } },
      { l: "Proposer un pacte : rien ne sort des royaumes d'Espagne", off: X(R).roi < 40 ? "Il faut la confiance du roi, 40 au moins" : null, eff: [ef(9, "Avignon"), ef(3, "Roi")], f: R => { perdreM(R, ["soure", "pombal"], "roi"); mv(R, { avi: 9, roi: 3 }); ouvrir(R, "pacte"); return "Il a écrit au roi de Castille, qui a écrit au roi d'Aragon. En janvier, ils étaient d'accord. Trois rois d'accord : à la chancellerie, on a fait sonner une cloche."; } },
    ],
  },
  salamanque: {
    titre: "Les évêques n'ont rien trouvé", scene: "concile", statut: "avere", codex: "salamanque",
    texte: () => "À Salamanque, une dizaine d'évêques ont interrogé les frères de Castille et de Portugal. Pas de cachot, pas de corde. Ils ont posé des questions et ils ont attendu les réponses, comme des gens bien élevés.\n\nIls n'ont rien trouvé. Un copiste a dû raturer « coupables », qu'il avait écrit d'avance.",
    choix: () => [
      { l: "Faire copier la sentence, vingt fois", eff: [ef(8, "Avignon"), ef(-12, "deniers")], f: R => { mv(R, { avi: 8, or: -12 }); return "Vingt copies, vingt sceaux. L'une est partie à Avignon dans la doublure d'un manteau. Les autres sont parties par la poste du roi, pour qu'on les lise en route."; } },
      { l: "La lire dans chaque maison, à voix haute", eff: [ef(5, "frères"), ef(4, "Avignon")], f: R => { mv(R, { freres: 5, avi: 4 }); return "À Montalvão, le plus vieux a demandé qu'on relise le passage « innocents ». On l'a relu quatre fois. Il était un peu sourd, mais pas à ce point."; } },
      { l: "Remercier le roi en public", eff: [ef(10, "Roi")], f: R => { mv(R, { roi: 12 }); return "Vous avez dit qu'il avait sauvé des hommes en ne faisant rien. Il a répondu que c'était un métier."; } },
    ],
  },
  vasco: {
    titre: "Arrêté pour une dette", scene: "chemin", statut: "avere", codex: "vasco", pers: R => F(R, "Vasco")?.id,
    texte: () => "En mai, le pape a donné tous les biens du Temple à l'Hôpital. Tous, sauf ceux d'Espagne et du Portugal, qu'il garde « pour plus tard ». Vous relisez la phrase. Elle est pour vous.\n\nMais Vasco Fernandes est en prison en Castille. Il était allé réclamer cinquante mille tournois au maître d'Alcántara. Le maître d'Alcántara a trouvé plus simple de le faire arrêter.",
    choix: R => [
      { l: "Payer sa liberté", off: X(R).or < 40 ? "Il faut 40 deniers" : null, eff: [ef(-40, "deniers"), "Vasco revient"], f: R => { mv(R, { or: -40 }); X(R).vasco = 1; return "Il est rentré sur un âne, avec un chat. Il n'a pas expliqué le chat. Il a demandé où en étaient les comptes."; } },
      { l: "Demander au roi d'écrire", off: X(R).roi < 50 ? "Il faut la confiance du roi, 50 au moins" : null, eff: [ef(-8, "Roi"), "Vasco revient"], f: R => { mv(R, { roi: -8 }); X(R).vasco = 1; return "Denis a écrit une lettre très courte. Vasco est revenu en onze jours. Le maître d'Alcántara a même renvoyé sa selle."; } },
      { l: "Attendre. Un vieil homme en prison ne perd pas de château", eff: [ef(-6, "frères")], f: R => { mv(R, { freres: -7 }); const f = F(R, "Vasco"); if (f) f.pris = R.i + 2; X(R).vasco = 0; return "Il a fini par sortir, l'année suivante. Il vous a salué très correctement. Depuis, plusieurs frères vous saluent très correctement."; } },
    ],
  },
  enquete: {
    titre: "Un témoin d'Acre", scene: "commanderie", statut: "avere", codex: "enquete", pers: R => F(R, "André")?.id,
    texte: () => "Le roi fait enquêter : que faisaient les frères de leurs terres ? Étaient-ils bons voisins ? Les paysans défilent, le bonnet à la main. L'un d'eux parle d'un mur mitoyen pendant une heure.\n\nPuis vient André Gonçalves, de Pombal. On lui demande où il a servi. « À Acre », dit-il. « Jusqu'au bout. » Le greffier lève la plume. Dehors, on entend battre le blé.",
    choix: () => [
      { l: "Le laisser raconter tout", eff: [ef(7, "Avignon"), ef(5, "Roi")], f: R => { mv(R, { avi: 7, roi: 6 }); const f = F(R, "André"); if (f) f.xp += 20; return "Il a raconté le mur, la porte et les nefs trop pleines. Il n'a pas élevé la voix. À la fin, le greffier avait oublié d'écrire. On a dû lui demander de recommencer."; } },
      { l: "Lui demander seulement ce qu'il faut pour le dossier", eff: [ef(5, "Avignon")], d: "Deux lignes suffisent", f: R => { mv(R, { avi: 5 }); return "« Le témoin était à Acre, et il a vu les frères y mourir. » C'est exact. André a relu la phrase, puis il a rendu la plume."; } },
      { l: "Faire venir tous les anciens, et les loger ensuite", eff: [ef(6, "frères"), ef(-10, "deniers"), ef(3, "Avignon")], f: R => { mv(R, { freres: 6, or: -10, avi: 3 }); return "Ils sont arrivés à neuf, sur deux charrettes. Aucun n'a demandé quand il fallait repartir."; } },
    ],
  },
  montesa: {
    titre: "Un ordre tout neuf, en Aragon", scene: "rome", statut: "avere", codex: "montesa", pers: "jean22",
    texte: () => "Il y a un nouveau pape à Avignon. Jean XXII a soixante-douze ans, il dort peu et il lit les additions. Au roi d'Aragon, il vient d'accorder un ordre neuf, avec les murs du Temple dedans.\n\nJoão Lourenço de Monsaraz attend dans l'antichambre depuis le mois de mai. Le chanoine Pedro Peres tient la boîte des chartes sur ses genoux. Il dort dessus aussi.",
    choix: R => [
      { l: "Offrir Castro Marim, un château face aux Maures", eff: [ef(10, "Avignon"), ef(-3, "Roi")], f: R => { mv(R, { avi: 10, roi: -3 }); X(R).marim = 1; return "Le pape a demandé à voir Castro Marim sur une carte. On lui a montré un fleuve, et tout ce qu'il y avait en face. Il a posé le doigt dessus et il a dit : « Bien. »"; } },
      { l: "Offrir de l'or à la Chambre apostolique", off: X(R).or < 35 ? "Il faut 35 deniers" : null, eff: [ef(-35, "deniers"), ef(13, "Avignon")], f: R => { mv(R, { or: -35, avi: 13 }); return "Un cardinal a compté. Un autre a recompté. Le troisième vous a demandé des nouvelles de votre famille, ce qui était bon signe."; } },
      { l: "Parler des hommes, et non des murs", eff: [ef(2 + tenues(R), "Avignon"), ef(4, "frères")], f: R => { mv(R, { avi: 2 + tenues(R), freres: 4 }); return "« Ils ont fait des vœux », a dit João Lourenço. « On leur a supprimé l'Ordre, pas les vœux. Ils ne savent pas à qui les rendre. » Le vieux pape a levé les yeux de son addition."; } },
    ],
  },
  bulle: {
    titre: "Ad ea ex quibus", scene: "palais", statut: "avere", codex: "bulle", pers: "jean22",
    texte: R => { const a = X(R).avi; return `La bulle fait deux pages. Il y aura au Portugal un ordre nouveau, la Milice de Notre Seigneur Jésus-Christ. Il recevra tout ce que le Temple y possédait.\n\n${a >= 72 ? "Le pape a tout accordé, même les moulins de Pombal. Il a gardé la plume en l'air au dernier article, puis il l'a laissé." : a >= 48 ? "Le pape a rayé quelques lignes. Un tribut, un droit de regard, deux ou trois terres « à examiner »." : "Le dossier était maigre. Le roi a dû promettre beaucoup pour obtenir peu, et le pape garde la main sur la moitié des terres."}\n\nLe premier maître viendra d'Avis. Il s'appelle Gil Martins. Personne ici ne l'a jamais vu.`; },
    choix: R => { const a = X(R).avi, gr = a >= 72 ? 9 : a >= 48 ? 4 : 0; return [
      { l: "Aller à sa rencontre, tous, à pied", eff: [ef(6, "frères"), ef(4, "Roi")], f: R => { naissance(R, gr); mv(R, { freres: 5, roi: 4 }); return "Il s'attendait à des vaincus. Il a trouvé des gens qui avaient balayé la route. « On m'avait dit que vous étiez finis », a-t-il dit. Vasco Fernandes a pris la bride de son cheval. « On nous l'a dit aussi. »"; } },
      { l: "Lui donner les comptes, complets, le premier jour", eff: [ef(12, "deniers"), ef(5, "Roi")], f: R => { naissance(R, gr); mv(R, { or: 12, roi: 5 }); return "Il a lu les comptes debout. À la page des soupers, il a souri. Il a dit que l'on pouvait garder le cuisinier."; } },
      { l: "Le recevoir dans la rotonde, sans un mot", eff: ["On se souviendra de cette messe"], f: R => { naissance(R, gr); X(R).mem++; return "La rotonde de Tomar est faite pour entendre la messe à cheval, dit-on. Ce matin-là, on était à genoux. Il y avait une place vide au centre. Gil Martins l'a regardée, et il est allé s'asseoir sur le côté."; } },
    ]; },
  },
  habit: {
    titre: "Une croix dans la croix", scene: "tomar", statut: "avere", codex: "habit",
    texte: () => "Le tailleur a étalé le drap sur la table du chapitre. Le manteau reste blanc. La croix reste rouge. Mais au milieu, on a découpé une autre croix, et l'on voit le blanc au travers.\n\nOn cherche ce que cela veut dire. Un novice propose : « Que l'on a enlevé quelque chose. » Le tailleur dit que c'est surtout moins lourd à porter.",
    choix: () => [
      { l: "Garder un vieux manteau, plié, dans le coffre", eff: ["Pour la mémoire de la maison"], f: R => { X(R).mem++; mv(R, { freres: 2 }); return "Il est au fond, sous les chartes. On l'aère à la Saint-Jean. On dit que c'est contre les mites."; } },
      { l: "Tout brûler, et recommencer propre", eff: [ef(8, "Roi")], f: R => { mv(R, { roi: 9 }); return "Le drap a brûlé vite et sans fumée. Il en est resté une odeur de mouton jusqu'à l'Avent."; } },
      { l: "Partir tout de suite pour Castro Marim", eff: [ef(5, "frères"), "La garnison s'aguerrit"], f: R => { for (const f of equipe(R)) f.xp += 14; mv(R, { freres: 4 }); return "C'est au bout du royaume, dans le sel. On voit l'Andalousie en face et on sent la mer dans le pain. Vasco Fernandes a demandé une petite maison moins venteuse. On lui a donné Montalvão."; } },
    ],
  },
  statuts: {
    titre: "Soixante et onze chevaliers", scene: "scriptorium", statut: "avere", codex: "statuts", pers: R => F(R, "João Lourenço")?.id,
    texte: () => "On écrit les statuts. Il y aura au moins quatre-vingt-six frères, dont soixante et onze chevaliers, et l'on précise le nombre de chevaux. João Lourenço est maître depuis peu. Il compte les présents à voix basse, il recommence et il trouve un de plus.\n\nC'est Vasco Fernandes, qui n'est pas convoqué. Il voulait voir.",
    choix: () => [
      { l: "Recevoir les anciens avant tous les autres", eff: [ef(8, "frères"), "La question reste ouverte : suite, ou autre chose ?"], f: R => { mv(R, { freres: 9 }); X(R).mem++; ouvrir(R, "continuite"); return "On a lu leurs noms d'abord. Ils ont répondu « présent » d'une drôle de façon, en regardant autour d'eux."; } },
      { l: "Ouvrir les portes aux fils des gens du roi", eff: [ef(12, "Roi"), ef(5, "frères"), ef(10, "deniers")], f: R => { mv(R, { roi: 12, freres: 5, or: 10 }); ouvrir(R, "continuite"); return "Ils sont venus avec des tapis. L'un d'eux a demandé où étaient les distractions. On lui a montré le puits."; } },
      { l: "Écrire peu, et garder une page blanche", eff: [ef(5, "Avignon")], f: R => { mv(R, { avi: 5 }); X(R).page = 1; return "Le copiste était malheureux. « Et si l'on oublie quelque chose ? » « Justement », a dit João Lourenço."; } },
    ],
  },
  appel: {
    titre: "Tarifa brûle ses fanaux", scene: "cour", statut: "avere", codex: "salado", pers: "afonso",
    texte: () => "Le sultan du Maroc a passé la mer avec une armée que personne n'arrive à compter. Le roi de Grenade l'a rejoint. Ensemble, ils assiègent Tarifa.\n\nAlphonse IV de Portugal déteste le roi de Castille, qui est aussi son gendre et qui trompe sa fille au vu de tous. Sa fille est venue le supplier de l'aider quand même. Le roi regarde par la fenêtre. « Combien de lances a le Christ ? »",
    choix: R => [
      { l: "Toutes", eff: [ef(12, "Roi"), "Plus d'hommes à la bataille, plus de morts possibles"], f: R => { X(R).lances = 2; mv(R, { roi: 14 }); return "Il s'est retourné. « Toutes ? » « Toutes celles qui marchent. » Il a presque ri. Il a dit que c'était la même chose pour lui."; } },
      { l: "Trente, et les autres gardent les maisons", eff: [ef(4, "Roi")], f: R => { X(R).lances = 1; mv(R, { roi: 4 }); return "« C'est raisonnable », a dit le roi. De sa part, ce n'est jamais un compliment."; } },
      { l: "Envoyer d'abord du blé et des mules", off: X(R).or < 25 ? "Il faut 25 deniers" : null, eff: [ef(-25, "deniers"), ef(6, "Roi"), "Les hommes arrivent reposés"], f: R => { X(R).lances = 1; X(R).ble = 1; mv(R, { or: -25, roi: 7 }); return "Pendant quatre semaines, l'armée du Portugal a mangé du pain de Tomar. On ne le trouve dans aucune chronique. Les soldats s'en souvenaient très bien."; } },
    ],
  },
  salado: {
    titre: "Un ruisseau que l'on passe à pied", scene: "salado", statut: "avere", codex: "salado", pers: R => F(R, "Estêvão Gonçalves")?.id,
    texte: () => "Le Salado est un tout petit fleuve. En octobre, un homme le traverse sans mouiller ses genoux. De l'autre côté, il y a la cavalerie de Grenade, légère, très belle, qui tourne déjà.\n\nLes Castillans iront contre le sultan. Les Portugais iront contre Grenade. Derrière vous, le prieur de l'Hôpital lève un morceau de la Vraie Croix, au bout d'une lance. Le maître, Estêvão Gonçalves Leitão, resserre la sangle de son cheval. « Quand ils reculent, ils n'ont pas peur. Ils vous invitent. »",
    choix: () => [
      { l: "Passer le ruisseau", eff: ["Bataille"], f: R => { combat(R, "salado", { l: X(R).lances || 1, b: X(R).ble || 0 }); return null; } },
    ],
  },
  retour: {
    titre: "Retour à Tomar", scene: "tomar", statut: "avere", codex: "retour",
    texte: R => `Castro Marim est loin de tout et la frontière a bougé. L'ordre rentre à Tomar. On ouvre la grande porte, qui n'aime pas cela.\n\nDans la rotonde, les peintures ont pâli. ${X(R).mem >= 2 ? "Au fond du coffre, sous les chartes, un jeune frère trouve un manteau plié, avec une croix pleine. Il demande à qui il est." : "Un jeune frère demande qui a construit tout cela. On lui répond : « Des gens. »"}\n\nLa peste est passée neuf ans plus tôt. Il y a plus de places au réfectoire que de frères.`,
    choix: R => [
      { l: "Lui dire", eff: ["La maison se souvient"], f: R => { X(R).mem++; siecle(R); return "Cela a pris jusqu'à vêpres. Il a écouté sans poser de question. Le lendemain, il avait gravé quelque chose derrière un pilier, trop petit pour qu'on le gronde."; } },
      { l: "Racheter des terres pendant qu'elles ne valent rien", off: X(R).or < 30 ? "Il faut 30 deniers" : null, eff: [ef(-30, "deniers"), "Des rentes pour cent ans"], f: R => { mv(R, { or: -30 }); X(R).rente += 1; siecle(R); return "Des champs sans maître, des moulins sans meunier. Vous avez payé le prix juste. Aucun vendeur n'est venu le discuter."; } },
      { l: "Remplir le réfectoire", eff: [ef(10, "frères")], f: R => { mv(R, { freres: 10 }); siecle(R); return "Des cadets, des veufs, un homme qui avait été pêcheur et qui ne savait pas dormir ailleurs que près d'une porte. On a remis les bancs."; } },
    ],
  },
  ceuta: {
    titre: "Une ville en un jour", scene: "siege", statut: "avere", codex: "ceuta",
    texte: () => "Cinquante-huit ans ont passé. Une autre dynastie règne. Le roi Jean a trois fils à faire chevaliers, et l'aîné trouvait un tournoi trop cher. Ils ont pris Ceuta à la place.\n\nCela a duré un jour. Le maître du Christ, Lopo Dias de Sousa, y était avec ses hommes. Le soir, on a ouvert les greniers : du poivre jusqu'aux genoux, de la soie par terre. Le troisième fils, Henri, a vingt et un ans. Il ne regarde pas la soie. Il demande à un marchand d'où vient l'or.",
    choix: () => [
      { l: "Écouter la réponse du marchand", eff: [ef(8, "Carte")], f: R => { mv(R, { carte: 8 }); return "Du sud. Après le désert, il y a un fleuve, des rois et des villes. Les caravanes mettent deux mois. Le marchand dessine tout cela du doigt dans le poivre. Henri fait apporter une chandelle."; } },
      { l: "Garder la mosquée du pillage", eff: ["La maison se souvient", ef(-10, "deniers")], f: R => { X(R).mem++; mv(R, { or: -10 }); return "Vous avez mis six hommes à la porte. On vous a ri au nez, puis on est allé piller à côté. La mosquée est devenue une cathédrale le dimanche. Les livres sont restés dans leur armoire quelque temps."; } },
      { l: "Prendre la part de l'ordre, en poivre", eff: [ef(35, "deniers")], f: R => { mv(R, { or: 35 }); return "On a rempli onze sacs. Tout Tomar a éternué jusqu'à Noël."; } },
    ],
  },
  infant: {
    titre: "L'homme en noir", scene: "sagres", statut: "avere", codex: "infant", pers: "henri",
    texte: () => "Le pape a nommé l'infant Henri gouverneur de l'ordre du Christ. Il a vingt-six ans, il est vêtu de noir et ne boit presque que de l'eau. On dit qu'il porte une chemise de crin. On dit aussi qu'il dépense plus que son père.\n\nIl entre à Tomar, il va droit au coffre et il lit les revenus. Puis il déroule une carte. En bas, après un cap, le dessinateur n'a rien mis. Pas même un monstre. « C'est là », dit-il.",
    choix: () => [
      { l: "« Avec l'argent de l'ordre ? »", eff: [ef(15, "deniers"), ef(-4, "Roi")], f: R => { mv(R, { or: 15, roi: -4 }); return "« Avec quoi d'autre ? » Il était surpris, sincèrement. Vous avez obtenu une ligne séparée dans les comptes. Elle s'appelle « le cap ». Elle est longue."; } },
      { l: "Lui présenter les pilotes de Lagos", eff: [ef(-10, "Peur"), ef(4, "Carte")], f: R => { mv(R, { peur: -10, carte: 4 }); ouvrir(R, "ecole"); return "Ils sont venus à quatre, avec leur sel et leurs jurons. Il leur a posé des questions jusqu'à l'aube. L'un d'eux a dit en sortant : « Il ne sait rien, mais il sait ce qu'il ne sait pas. »"; } },
      { l: "Lui montrer la rotonde, et lui dire à qui elle était", eff: ["La maison se souvient", ef(4, "Roi")], f: R => { X(R).mem++; mv(R, { roi: 5 }); return "Il a fait deux fois le tour. « Eux aussi avaient un port, et une mer à garder », a-t-il dit. Il avait la main posée sur le pilier où un novice avait gravé quelque chose."; } },
    ],
  },
  madere: {
    titre: "Une île pleine d'arbres", scene: "acadie", statut: "avere", codex: "madere", pers: R => F(R, "Zarco")?.id,
    texte: () => "Zarco revient de Madère. L'île est vide, haute, couverte de forêt jusque dans la mer. On y met du blé et de la canne à sucre.\n\nSur l'île d'à côté, Bartolomeu Perestrelo a lâché une lapine. Elle était pleine. Deux ans plus tard, il n'y a plus un légume à Porto Santo, et l'on a du mal à croire les rapports.",
    choix: () => [
      { l: "Donner à l'ordre la dîme de l'île", eff: ["Des rentes à chaque date"], f: R => { X(R).rente += 1; return "Le premier pain de sucre est arrivé dans un linge. On l'a coupé en quarante-deux. Le cellérier a léché le couteau, puis il l'a noté dans son livre de confession."; } },
      { l: "Y laisser une barque et un cellier plein", eff: [ef(9, "Carte"), ef(-10, "deniers")], f: R => { mv(R, { carte: 9, or: -10 }); return "Maintenant, on peut se perdre un peu au large et tomber sur quelque chose. Les pilotes trouvent que cela change beaucoup la conversation."; } },
    ],
  },
  peur: {
    titre: "La mer qui bout", scene: "bojador", statut: "avere", codex: "bojador", pers: "pilote",
    texte: () => "Les barques vont jusqu'au cap Bojador et reviennent. Elles ramènent des peaux de phoques, un peu d'or volé aux gens de la côte, et des excuses.\n\nUn pilote parle pour tous, le bonnet à la main. « Après le cap, il n'y a ni homme, ni eau, ni herbe. À une lieue de la terre, il n'y a pas une brasse de fond. Et le courant est si fort que ceux qui passent ne reviennent pas. » On lui demande qui le lui a dit. « Tout le monde. »",
    choix: () => [
      { l: "« Et ceux qui ne sont pas revenus, ils vous l'ont dit comment ? »", eff: [ef(-12, "Peur")], f: R => { mv(R, { peur: -12 }); return "Il a ouvert la bouche. Il l'a refermée. Derrière lui, deux matelots ont commencé à compter sur leurs doigts."; } },
      { l: "Doubler la paye de qui passera le cap", eff: [ef(-20, "deniers"), ef(-16, "Peur")], f: R => { mv(R, { or: -20, peur: -16 }); return "La mer bout toujours autant, mais il semble qu'on puisse y tremper un doigt."; } },
      { l: "Noter tout ce qu'il dit, même le faux", eff: [ef(8, "Carte"), ef(-4, "Peur")], f: R => { mv(R, { carte: 8, peur: -4 }); return "Dans ce qu'il raconte, il y a de la brume, des bancs de sable, un vent du nord qui ne tourne jamais. Le reste, c'est la peur. En l'ôtant, il reste une carte."; } },
    ],
  },
  comptes: {
    titre: "La ligne qui s'appelle « le cap »", scene: "tresor", statut: "fiction",
    texte: R => `À Tomar, un chapitre orageux. On a compté : ${pl(X(R).essais, "voyage")} vers le sud, et ce que cela a coûté en voiles, en biscuits et en veuves.\n\n« Avec cet argent », dit le prieur, « on refaisait le toit. » Il pleut dans le réfectoire, justement. Il a choisi sa place exprès.`,
    choix: R => [
      { l: "Refaire le toit", off: X(R).or < 20 ? "Il faut 20 deniers" : null, eff: [ef(-20, "deniers"), ef(8, "frères")], f: R => { mv(R, { or: -20, freres: 9 }); return "Un beau toit, en chêne. Le prieur s'est assis dessous le premier soir de pluie et il a écouté, les yeux fermés."; } },
      { l: "Pensionner les veuves des marins", off: X(R).or < 15 ? "Il faut 15 deniers" : null, eff: [ef(-15, "deniers"), ef(-10, "Peur"), "La maison se souvient"], f: R => { mv(R, { or: -15, peur: -10 }); X(R).mem++; return "On a écrit les noms des hommes, puis ceux des femmes, à côté. À Lagos, les pilotes l'ont su avant la fin de la semaine."; } },
      { l: "Dire que le toit attendra", eff: [ef(12, "deniers"), ef(-5, "frères")], f: R => { mv(R, { or: 12, freres: -6 }); return "On a mis un baquet. Il fait un bruit très régulier. C'est devenu une manière de compter les psaumes."; } },
    ],
  },
  gil: {
    titre: "Un écuyer de Lagos", scene: "port_nuit", statut: "avere", codex: "gil", pers: R => F(R, "Gil Eanes")?.id,
    texte: () => "Gil Eanes est parti l'an dernier pour le cap. Il s'est arrêté aux Canaries. Il est revenu avec quelques captifs et une histoire de vents contraires.\n\nDevant l'infant, il l'a racontée jusqu'au bout. L'infant n'a pas crié. Il a dit que l'on croyait trop les récits de quatre marins qui n'avaient jamais quitté la route des Flandres. Depuis, Gil Eanes dort mal et taille des avirons.",
    choix: () => [
      { l: "Lui dire qu'il y retournera avec vous", eff: ["Gil Eanes : métier et audace"], f: R => { const f = F(R, "Gil Eanes"); if (f) { f.xp += 40; f.G++; f.D++; } return "« Avec qui ? » « Avec un équipage qui a encore plus honte que vous. » On a trouvé quinze hommes en une matinée."; } },
      { l: "Lui demander à quelle distance de la côte il était", eff: [ef(9, "Carte")], f: R => { mv(R, { carte: 9 }); return "« À vue de terre. Toujours. » Il s'est arrêté de tailler. « C'est cela, n'est-ce pas ? C'est la terre qui est dangereuse. »"; } },
    ],
  },
  gil34: {
    titre: R => X(R).passe ? "D'autres font la route" : "Gil Eanes prend le large", scene: "bojador", statut: "avere", codex: "gil", pers: R => F(R, "Gil Eanes")?.id,
    texte: R => X(R).passe ? "Depuis que le cap est passé, on ne parle plus que de cela sur les quais. Trois barques sont déjà parties. La quatrième attend un mât.\n\nUn vieux pilote assure qu'il l'a toujours dit." : "Il est parti sans prévenir personne. À hauteur du cap, il a mis la barre à l'ouest et il a perdu la terre de vue. Un jour entier. Puis il est revenu vers la côte, et le cap était derrière lui.\n\nIl n'y avait rien. Du sable, une mer calme, et des petites fleurs. Il en a rapporté un bouquet dans un baril. On les appelle roses de Sainte-Marie.",
    choix: R => X(R).passe ? [
      { l: "Leur donner vos cartes", eff: [ef(-8, "Peur"), "La maison se souvient"], f: R => { mv(R, { peur: -8 }); X(R).mem++; return "Le cartographe a protesté. Puis il a corrigé trois noms, il a ajouté un puits, et il a signé."; } },
      { l: "Les garder sous clef", eff: [ef(14, "deniers")], f: R => { mv(R, { or: 14 }); return "Une carte que personne ne voit vaut deux fois son prix. C'est ce que disent les Vénitiens, et ils s'y connaissent en serrures."; } },
    ] : [
      { l: "Accrocher les fleurs dans la rotonde", eff: ["Le cap est passé", "La maison se souvient"], f: R => { passerCap(R, 0); X(R).mem++; return "Elles ont séché très vite. Elles ne ressemblent pas à des roses. Personne n'a osé le dire."; } },
      { l: "Repartir tout de suite, plus loin", eff: ["Le cap est passé", ef(8, "Carte")], f: R => { passerCap(R, 0); mv(R, { carte: 8 }); return "« Et maintenant ? » a demandé l'infant. Gil Eanes n'avait pas encore posé son sac."; } },
    ],
  },
  passe: {
    titre: "Il n'y a rien derrière", scene: "bojador", statut: "fiction", codex: "gil", pers: (R, x) => x.c,
    texte: (R, x) => `La terre a disparu à midi. L'équipage n'a pas dit un mot jusqu'au soir. Au matin, ${R.freres[x.c].nom.split(" ")[0]} a remis la barre à l'est. La côte est revenue, plate et rousse. Le cap était derrière.\n\nLa mer ne bout pas. Il n'y a ni gouffre, ni géant. Du sable, et des petites fleurs collantes, à cinq pétales. ${R.i < 18 ? `L'histoire donnera cet honneur à Gil Eanes, en 1434. Vous avez ${1434 - ici(R).an} ans d'avance.` : "C'est cette année-là que l'histoire le raconte aussi."}`,
    choix: () => [
      { l: "En rapporter un bouquet, dans un baril", eff: ["La maison se souvient"], f: R => { X(R).mem++; return "Les roses de Sainte-Marie. Elles sont arrivées un peu fanées. L'infant les a tenues longtemps, et il a demandé si l'on avait pensé à mesurer la profondeur."; } },
      { l: "En rapporter le fond, brasse par brasse", eff: [ef(12, "Carte")], f: R => { mv(R, { carte: 12 }); return "Quarante-deux sondages, du sable au bout de chaque suif. Le cartographe a pleuré un peu. Il a dit que c'était le vent."; } },
    ],
  },
  traces: {
    titre: "Des pas sur le sable", scene: "bojador", statut: "avere", codex: "gil", pers: R => F(R, "Baldaia")?.id,
    texte: () => "Afonso Baldaia est allé plus loin que le cap. Pas d'homme, pas de maison. Mais sur une plage, il a vu des traces de pas, et à côté des traces de chameaux.\n\nIl raconte cela à voix basse, comme s'ils pouvaient l'entendre. Jusqu'ici, la carte était vide. Maintenant, il y a quelqu'un.",
    choix: () => [
      { l: "Envoyer un homme qui parle arabe, et des présents", eff: [ef(-14, "deniers"), ef(8, "Carte"), "On vous écoutera peut-être plus tard"], f: R => { mv(R, { or: -14, carte: 8 }); X(R).parole = 1; return "Il a laissé sur le sable un miroir, un drap et un pain. Le lendemain, le pain n'y était plus. À la place, il y avait trois pierres en ligne. On ne sait pas ce que cela veut dire. On l'a dessiné."; } },
      { l: "Envoyer deux cavaliers en éclaireurs", eff: [ef(5, "Carte")], f: R => { mv(R, { carte: 5 }); return "Deux garçons de dix-sept ans, avec des chevaux débarqués le matin. Ils ont trouvé dix-neuf hommes armés de javelots. Ils sont revenus avec une blessure au pied et l'impression d'avoir commencé quelque chose."; } },
      { l: "Marquer l'endroit et repartir", eff: ["Rien de plus"], f: R => { return "Un trait sur la carte, une petite croix. Le cartographe a demandé s'il fallait écrire un nom. On ne le connaissait pas."; } },
    ],
  },
  tanger: {
    titre: "Les échelles sont trop courtes", scene: "siege", statut: "avere", codex: "tanger", pers: "fernando",
    texte: () => "Henri veut Tanger. Le roi Duarte, son frère, n'en a pas envie. Le pape a dit : « Peut-être. » On a prévu quatorze mille hommes. Il en est venu six mille, parce que les bateaux ont manqué.\n\nL'infant Fernando, le plus jeune des frères, est là aussi. Il a trente-cinq ans, une mauvaise santé et des livres dans ses bagages. Les échelles sont posées contre le mur. Il manque deux mètres. On le voit de loin, c'est ce qu'il y a de terrible.",
    choix: () => [
      { l: "Dire à Henri de rembarquer ce soir", eff: ["Il n'écoutera pas", "La maison se souvient"], f: R => { X(R).mem++; X(R).sage = 1; combat(R, "tanger", {}); return "« Encore un assaut », a dit Henri. Il l'a dit aussi le lendemain. Un matin, les collines derrière vous se sont couvertes de tentes. C'est vous que l'on assiège."; } },
      { l: "Creuser un fossé jusqu'à la plage, sans rien lui demander", eff: ["Un camp mieux tenu"], f: R => { X(R).fosse = 1; combat(R, "tanger", { f: 1 }); return "Vos hommes ont creusé la nuit. Henri l'a vu au matin et n'a rien dit. Quelques jours plus tard, les collines se sont couvertes de tentes. Quelqu'un a trouvé que le fossé était une bonne idée."; } },
      { l: "Monter à l'échelle", eff: ["Deux mètres trop bas"], f: R => { const L = equipe(R).filter(f => f.arme !== "soin"), f = L[Math.floor(rnd(R) * L.length)]; if (f) f.blesse = R.i + 1; combat(R, "tanger", {}); return `${f ? `${f.nom} est monté le premier. Arrivé en haut, il a tendu le bras. Il a touché la pierre. ` : ""}Quelques jours plus tard, les collines se sont couvertes de tentes. C'est vous que l'on assiège.`; } },
    ],
  },
  leiria: {
    titre: "Une ville contre un frère", scene: "concile", statut: "avere", codex: "fernando", pers: "duarte",
    texte: () => "Henri a signé. L'armée rentre si l'on rend Ceuta. En attendant, l'infant Fernando reste en otage.\n\nLes Cortes sont réunies à Leiria. Le roi Duarte pose la question lui-même, et sa voix tremble. Rendre une ville chrétienne pour un homme ? Laisser un frère pour une ville ? Le comte d'Arraiolos parle de principe. Un bourgeois de Porto demande combien coûte Ceuta par an. Personne n'ose répondre au bourgeois. On se tourne vers l'ordre du Christ.",
    choix: () => [
      { l: "« Rendez la ville. »", eff: ["La maison se souvient", ef(-8, "Roi")], f: R => { X(R).mem += 2; mv(R, { roi: -8 }); return "Il y a eu un murmure, puis un autre orateur. On n'a rien décidé. Ne rien décider, c'était garder la ville.\n\nFernando a écrit de Fès. Il demandait des nouvelles de tout le monde. Il est mort en prison en 1443, après avoir longtemps porté l'eau et le fumier du jardin du sultan."; } },
      { l: "« Gardez-la. Il a choisi. »", eff: [ef(8, "Roi")], f: R => { mv(R, { roi: 8 }); X(R).garde = 1; return "On a dit qu'il était un martyr, et on l'a dit bien avant qu'il soit mort. Il l'est depuis 1443. Le roi Duarte ne lui a pas survécu : il était mort cinq ans plus tôt, l'année des Cortes. De la peste, disent les médecins. Tout le monde n'a pas lu les médecins."; } },
      { l: "Proposer de l'or, tout ce que l'ordre possède", eff: ["La caisse est vidée", "La maison se souvient"], f: R => { X(R).mem++; X(R).or = Math.min(X(R).or, 5); return "On a envoyé l'or, et l'on a demandé une réponse. Elle est venue six mois après, très polie. On y parlait de la ville.\n\nFernando est mort à Fès en 1443. Il avait fait donner ses livres à un autre prisonnier."; } },
    ],
  },
  adahu: {
    titre: "Un homme qui parle", scene: "outremer", statut: "avere", codex: "adahu", pers: "adahu",
    texte: R => `Deux capitaines, Antão Gonçalves et Nuno Tristão, sont revenus du sud avec une dizaine de personnes. Ils les ont prises de nuit, dans un campement, en criant « Portugal ».\n\nL'un d'eux s'appelle Adahu. ${X(R).parole ? "Il regarde vos dessins et s'arrête sur trois pierres en ligne. « C'était moi », dit l'interprète. « Il dit que cela voulait dire merci. »" : "Il parle arabe, il a voyagé, et il explique très bien les vents."} Il montre sur la carte les puits, les pistes et les villes. Il attend que vous ayez fini d'écrire. Puis il demande ce que vaut un homme comme lui, et contre quoi on peut l'échanger.`,
    choix: () => [
      { l: "Le ramener chez lui, sans échange", eff: ["La maison se souvient", ef(-12, "deniers")], f: R => { X(R).mem += 2; mv(R, { or: -12 }); X(R).libre = 1; return "Vous avez armé une barque pour cela. L'histoire, elle, dit qu'on l'a ramené en 1442 contre la promesse d'autres captifs. Dans les deux cas, il descend sur la plage, il salue, et il part sans se retourner."; } },
      { l: "Accepter l'échange qu'il propose", eff: [ef(25, "deniers"), ef(6, "Carte")], f: R => { mv(R, { or: 25, carte: 6 }); X(R).part++; return "Il promettait plusieurs captifs noirs à sa place. On l'a déposé sur la plage dans de beaux habits. Il n'est pas revenu. Mais d'autres sont venus à sa place, ont payé pour deux garçons, et l'échange s'est fait. Dix personnes, un peu de poudre d'or, des œufs d'autruche. L'infant a mangé les œufs. Le chroniqueur l'a noté."; } },
      { l: "Apprendre de lui tout ce que l'on peut", eff: [ef(14, "Carte")], f: R => { mv(R, { carte: 14 }); return "Il a dicté pendant neuf jours. Des noms de vents, des noms de puits, le nom de sa fille aussi, que le copiste a mis par erreur sur la carte. Il y est encore. C'est un cap."; } },
    ],
  },
  lagos: {
    titre: "Le champ devant la porte", scene: "lagos", statut: "avere", codex: "lagos",
    texte: () => "Six caravelles sont rentrées cette nuit. On débarque très tôt, à cause de la chaleur. Il y a deux cent trente-cinq personnes. Des hommes, des femmes, des enfants. On les mène dans un champ, devant la porte de la ville. Les gens de Lagos ont laissé leur travail pour venir voir.\n\nIl faut faire des parts égales. Alors on prend les fils aux pères, les femmes aux maris, les frères aux frères. Les mères couchent leurs enfants contre elles et tournent le dos aux coups. L'infant est là, sur un grand cheval. Un cinquième lui revient : quarante-six personnes.\n\nUn homme de l'ordre vient vers vous avec un registre. Il faut une signature pour la part du Christ.",
    choix: R => [
      { l: "Refuser de signer", eff: ["La maison se souvient", ef(-15, "Roi")], f: R => { X(R).mem += 2; X(R).refus = 1; mv(R, { roi: -15 }); return "« Alors quelqu'un d'autre signera », a dit l'homme au registre, sans méchanceté. Quelqu'un d'autre a signé. Le partage a duré jusqu'au soir. Votre page est restée blanche."; } },
      { l: "Écrire leurs noms", eff: ["La maison se souvient"], f: R => { X(R).mem += 2; X(R).noms = 1; return "Vous êtes allé de l'un à l'autre avec un interprète, puis avec un autre. Beaucoup n'ont pas répondu. Vous avez écrit soixante et un noms, comme vous les entendiez.\n\nCette page est inventée. Aucune liste n'a été gardée. Le chroniqueur, lui, a écrit qu'il pleurait en les voyant, et ensuite il a écrit les chiffres."; } },
      { l: "Signer", eff: [ef(60, "deniers")], f: R => { X(R).part += 2; mv(R, { or: 60 }); return "La plume marchait bien. On vous a remercié. L'infant a donné sa part presque aussitôt : il n'était pas venu pour cela, disait-il, mais pour leur salut. Il est reparti au pas.\n\nLe registre est à Tomar. Il est bien tenu."; } },
    ],
  },
  spirituel: {
    titre: "Jusqu'aux Indes", scene: "rome", statut: "avere", codex: "spirituel", pers: "henri",
    texte: () => "Constantinople est tombée. Le pape cherche des soldats et des bonnes nouvelles. Il donne à l'ordre du Christ la charge de toutes les églises, bâties ou à bâtir, du cap Bojador « jusqu'aux Indes ». Personne ne sait où sont exactement les Indes. Personne ne sait donc ce que vous venez de recevoir.\n\nUn an plus tôt, un autre pape avait permis au roi de réduire en servitude ceux qu'il trouverait là-bas. Les deux parchemins arrivent dans le même sac.",
    choix: R => [
      { l: "Envoyer des prêtres avant les marchands", eff: ["La maison se souvient", ef(-15, "deniers")], f: R => { X(R).mem++; mv(R, { or: -15 }); return "Trois sont partis. Le premier a écrit qu'il avait baptisé un chef et sa famille, et que le chef avait demandé, après la messe, quand on lui rendrait ses neveux."; } },
      { l: "Écrire au pape ce qui se passe à Lagos", off: X(R).refus || X(R).noms ? null : "Il fallait refuser de signer, ou écrire les noms", eff: ["La maison se souvient"], f: R => { X(R).mem += 2; X(R).lettre = 1; return "Une lettre de quatre pages, avec soixante et un noms ou une page blanche. Un secrétaire a répondu que Sa Sainteté priait pour vous.\n\nLa lettre est inventée. En 1435 déjà, un pape avait condamné de telles prises aux Canaries. On pouvait donc savoir."; } },
      { l: "Ranger les deux parchemins au même endroit", eff: [ef(15, "deniers"), ef(6, "Roi")], f: R => { mv(R, { or: 15, roi: 6 }); X(R).part++; return "Même coffre, même clef. Ils sont restés ensemble trois cents ans."; } },
    ],
  },
  sagres: {
    titre: "Le registre de Tomar", scene: "sagres", statut: "avere", codex: "fin", pers: "henri",
    texte: R => `L'infant est mort ce soir à Sagres. Il laisse des îles, une carte, une côte et des dettes. On a trouvé sur lui la chemise de crin. C'était donc vrai.\n\nÀ Tomar, vous ouvrez le registre de la maison. Il commence en 1128, à Soure. Il y a eu le Temple, puis cent cinquante ans d'autre chose. Il reste une ligne en bas de la page.`,
    choix: R => [
      { l: "« Nous avons gardé les murs. »", f: R => { X(R).mot = "murs"; return "C'est vrai. Ils sont encore debout. Vous séchez l'encre avec du sable. Il vient de très loin au sud, on en trouve maintenant partout dans la maison."; } },
      { l: "« Nous avons trouvé la route. »", f: R => { X(R).mot = "route"; return "C'est vrai aussi. Trente-huit ans plus tard, Vasco de Gama jettera l'ancre aux Indes. Il finira par entrer dans l'ordre. Sur les voiles, on peindra une croix rouge, avec une croix vide au milieu."; } },
      { l: "« Il faudra dire aussi ce que nous avons pris. »", off: X(R).mem >= 5 ? null : "La maison a trop oublié pour écrire cela", f: R => { X(R).mot = "pris"; X(R).mem++; return "Vous avez laissé de la place dessous. Il en faudra."; } },
    ],
  },
};

// ---------- ce qui arrive ----------
function perdreM(R, L, a) { for (const k of L) if (X(R).m[k].t) { X(R).m[k].t = 0; X(R).m[k].a = a; } }
function naissance(R, gr) { const x = X(R); R.priv.christ = 1; x.ne = 1; for (const k in x.m) if (!x.m[k].t && (x.avi >= 72 || x.avi >= 48 && (x.m[k].a === "roi" || essai(R, .4)))) { x.m[k].t = 1; delete x.m[k].a; } mv(R, { or: gr * 4, freres: gr }); noter(R, `La bulle est signée. ${pl(tenues(R), "maison")} sur sept passe${tenues(R) > 1 ? "nt" : ""} à l'ordre du Christ.`, "bon"); }
function generation(R, L, cause) { for (const f of equipe(R)) { f.vif = false; f.mort = R.tour; f.cause = cause; } R.eq = []; for (const [n, t, ne, c, tr, o] of L) homme(R, n, t, ne, c, tr, o); }
function siecle(R) { const x = X(R); generation(R, [["Gil Eanes", "alg", 1395, [6, 4, 5, 5], ["loyal", "prudent"], { arme: "ecu", dit: "Écuyer de Lagos. Il n'aime pas rentrer les mains vides" }], ["Afonso Baldaia", "por", 1400, [5, 6, 5, 4], ["hardi", "lettre"], { arme: "ecu", dit: "Échanson de l'infant, curieux de tout" }], ["João Gonçalves Zarco", "por", 1390, [8, 5, 6, 4], ["veteran", "hardi"], { arme: "ecu", dit: "Un œil perdu à la guerre, l'autre très bon" }], ["Frère Simão de Tomar", "por", 1392, [3, 7, 5, 8], ["pieux", "lettre"], { arme: "soin", dit: "Infirmier, et tient le registre" }]], "repose dans le cloître de Tomar"); x.or = Math.max(45, Math.round(x.or * .5) + 20 + x.rente * 10); noter(R, "Près de soixante ans passent. La peste, une guerre, une autre dynastie."); }
const revenus = R => { const x = X(R), t = ici(R); return Math.round(t.p < 3 ? 3 + tenues(R) * 2 : 7 + tenues(R) + x.rente * 8); };
function menacer(R) { const x = X(R), L = Object.keys(x.m).filter(k => x.m[k].t); x.men = null; if (ici(R).p !== 1 || !ici(R).o || !L.length) return; const faibles = L.filter(k => !x.m[k].g), l = faibles.length ? faibles : L; x.men = { k: l[Math.floor(rnd(R) * l.length)], q: RIVAUX[Math.floor(rnd(R) * RIVAUX.length)] }; }
function passerCap(R, moi) { const x = X(R); if (x.passe) return; x.passe = ici(R).an; x.loin = Math.max(x.loin, 3); x.moi = moi; mv(R, { peur: -34, carte: 10 }); noter(R, moi ? "Vos marins passent le cap Bojador." : "Gil Eanes passe le cap Bojador.", "bon"); }
function arriver(R) {
  const t = ici(R), x = X(R); dater(R, t.an, t.q, t.d); R.ordres = t.o ? t.o + (R.diff === "novice" ? 1 : 0) : 0; x.voy = null; x.fini1 = {};
  if (t.ev === "appel") generation(R, [["Estêvão Gonçalves Leitão", "por", 1290, [8, 6, 6, 6], ["veteran", "prudent"], { arme: "lance", dit: "Maître de l'ordre du Christ", xp: 170 }], ["Rui Vaz de Pombal", "por", 1312, [8, 3, 4, 4], ["hardi", "loyal"], { arme: "lance", dit: "Petit-neveu d'André Gonçalves", xp: 110 }], ["Lopo Mendes", "lis", 1306, [7, 4, 5, 5], ["humble", "veteran"], { arme: "ecu", dit: "Dix ans de garde à Castro Marim", xp: 120 }], ["Frère Gil d'Almourol", "por", 1302, [3, 6, 5, 9], ["pieux", "humble"], { arme: "soin", dit: "Infirmier. Parle aux chevaux", xp: 90 }]], "repose à Tomar, sous une dalle sans nom");
  menacer(R); evt(R, t.ev);
}

// ---------- la mer ----------
const barreaux = R => X(R).passe ? 5 : 3;
export function pMer(R, f, n, large) { const x = X(R), m = (val(f, "D") + val(f, "G") - 9) * .022 + (f.traits.includes("hardi") ? .04 : 0) + (f.traits.includes("veteran") ? .03 : 0); if (n === 3 && !x.passe) return large ? borne(.02 + x.carte * .0062 - x.peur * .0045 + m - dur(R) * .03, .02, .8) : borne(.02 + x.carte * .0012 + m * .4, .01, .14); return borne([1, .97, .9, .93, .84, .74][n] + m * .5 - x.peur * .0009 - dur(R) * .02, .1, .98); }
function rentrer(R, mode) { // mode : sage, refus, brisants
  const x = X(R), v = x.voy, f = R.freres[v.c], n = v.n; x.voy = null; x.essais++; occuper(R, f, 1); f.xp += 6 + n * 4;
  if (mode === "sage") { mv(R, { carte: 3 + n * 2, peur: -2 - n * 2, or: n >= 2 ? 8 + n * 3 : 2 }); return { msg: `${f.nom} rentre${n >= 2 ? " avec des peaux de phoques et des relevés" : ""}. La carte se remplit.` }; }
  if (mode === "refus") { mv(R, { carte: 5, peur: 2 }); return { msg: "L'équipage a refusé d'aller plus loin. On rentre, et l'on raconte que la mer bouillait.", ok: false }; }
  const morts = 2 + Math.floor(rnd(R) * 5); x.noyes += morts; mv(R, { carte: 6, peur: 9 }); noter(R, `Une barque se perd ${n >= 3 ? "sur les brisants du cap" : "sur la côte"}. ${pl(morts, "homme")} ${morts > 1 ? "noyés" : "noyé"}.`, "mauvais"); if (essai(R, .16 + dur(R) * .06)) perdre(R, f, "s'est perdu en mer"); else f.blesse = R.i + 1; return { msg: `La barque a touché. ${pl(morts, "homme")} ne ${morts > 1 ? "rentreront" : "rentrera"} pas.`, ok: false, son: "tombe" };
}
const por = R => (f, t = 50) => portrait(R, f, t);
const gens = (R, titre, txt, act, info, L = dispo(R)) => ({ muet: 1, titre, html: `<p class="note">${txt}</p><div>${L.map(f => `<button type="button" class="ligne" data-a="${act}:${f.id}">${por(R)(f)}<span class="c"><b>${f.nom}</b><small>${info(f)}</small></span></button>`).join("") || `<p class="note">Personne n'est disponible.</p>`}</div>` });
const gAvi = f => Math.round(2 + val(f, "D") * .8 + (f.traits.includes("eloquent") ? 2 : 0)), gRoi = f => Math.round(5 + val(f, "D") * 1.1 + val(f, "P") * .4);
const ordre = (R, n = 0) => R.ordres < 1 ? "Plus d'ordre à cette date." : X(R).or < n ? `Il manque ${n - X(R).or} deniers.` : null;

inscrire({
  id: "christ", titre: "La croix et la mer", an: "1307 à 1460", sous: "Au Portugal, le Temple change de nom, puis prend la mer", statut: ["avere", "Histoire"], duree: "45 min", scene: "tomar", musique: "christ", CODEX, EV,
  resume: "Partout, on arrête les Templiers. Au Portugal, le roi Denis lit la lettre du pape et la pose à l'envers sur la table.\n\nVous n'êtes pas un homme, vous êtes la maison de Tomar. Il faut d'abord gagner douze ans, jusqu'à la bulle qui fera de vous l'ordre du Christ. Puis se battre au Rio Salado. Puis servir un prince en noir qui veut savoir ce qu'il y a après le dernier cap, et regarder ce que ses bateaux ramènent.",
  regle: "<p><b>De 1308 à 1319</b>, il faut tenir. À chaque date, quelqu'un réclame une de vos maisons : elle est marquée en rouge. Faites-la <b>garder</b>, ou elle est perdue pour longtemps. Pendant ce temps, faites avancer le <b>dossier d'Avignon</b>. À 72, le pape accorde tout. Des frères s'en vont à chaque date si l'on ne les <b>loge</b> pas.</p><p><b>De 1319 à 1357</b>, l'ordre du Christ s'installe et combat, en octobre 1340, au Rio Salado.</p><p><b>De 1420 à 1436</b>, les voyages. Une barque descend la côte d'étape en étape. À chaque étape, vous choisissez de continuer ou de rentrer. Rentrer remplit la <b>Carte</b> et fait baisser la <b>Peur</b>. Au cap Bojador, longer les brisants ne marche presque jamais. Prendre le large demande une bonne carte et des marins qui n'ont plus trop peur.</p><p><b>Après 1437</b>, il n'y a plus d'ordre à donner. Il y a des réponses à donner, et la maison s'en souvient.</p>",
  PERS: { denis: "Le roi Denis", jean22: "Jean XXII", afonso: "Alphonse IV", henri: "L'infant Henri", fernando: "L'infant Fernando", duarte: "Le roi Duarte", adahu: "Adahu", pilote: "Un pilote de Lagos" },
  neuf(R) {
    R.x = { m: Object.fromEntries(Object.keys(MAIS).map(k => [k, { t: 1, g: 0 }])), roi: 48, avi: 8, freres: 62, or: 60, men: null, loge: -1, mem: 0, rente: 0, lances: 1, carte: 6, peur: 82, loin: 0, passe: 0, essais: 0, noyes: 0, voy: null, part: 0, fini1: {} }; dater(R, 1307, 3, "Janvier 1308");
    homme(R, "Vasco Fernandes", "por", 1254, [6, 7, 7, 6], ["prudent", "loyal"], { arme: "ecu", cle: "fernandes", dit: "Dernier maître du Temple au Portugal", xp: 140 }); homme(R, "João Lourenço de Monsaraz", "alg", 1278, [6, 5, 8, 5], ["eloquent", "loyal"], { arme: "lance", dit: "Chevalier du roi. Il ira à Avignon" }); homme(R, "André Gonçalves", "por", 1262, [7, 4, 4, 6], ["veteran", "humble"], { arme: "ecu", dit: "De Pombal. Était à Acre en 1291" }); homme(R, "Frère Estêvão d'Idanha", "por", 1270, [3, 7, 5, 8], ["lettre", "pieux"], { arme: "soin", dit: "Tient le registre de la maison" }); arriver(R);
  },
  jauges: R => { const x = X(R), t = ici(R); return t.p < 3 ? [...(t.p === 1 ? [["Avignon", x.avi, 100, "", "Le dossier devant le pape. À 72, il accorde tout."]] : []), ["Roi", x.roi, 100, x.roi < 25 ? "r" : "b", "La confiance du roi de Portugal"], ["Maisons", `${tenues(R)}/7`], ["Frères", x.freres], ["Deniers", x.or]] : t.p === 3 ? [["Peur", x.peur, 100, x.peur > 55 ? "r" : "", "Ce que les marins racontent sur le cap"], ["Carte", x.carte, 100, "b", "Ce que l'on sait vraiment"], ["Voyages", x.essais], ["Deniers", x.or]] : [["Mémoire", Math.min(12, x.mem), 12, "b", "Ce que la maison accepte de se rappeler"], ["Frères", x.freres], ["Deniers", x.or]]; },
  carte(R, lieu) {
    const x = X(R), t = ici(R); if (t.p < 3) {
      const L = Object.entries(MAIS).map(([k, [n]]) => { const m = x.m[k], me = x.men?.k === k; return { id: k, n, act: `r:lieu:${k}`, plaque: 1, on: lieu === k, r: k === "tomar" ? 42 : 32, ic: m.t ? ["croix"] : [], note: m.t ? m.g ? "gardée" : null : "perdue", fort: me ? "rouge" : m.t ? null : "sombre", aria: `${n}, ${m.t ? m.g ? "gardée" : "sans garde" : "perdue"}` }; });
      for (const [k, n, r] of [["lisbonne", "Lisbonne", 32], ["marim", "Castro Marim", 28], ["coimbra", "Coimbra", 24], ["porto", "Porto", 25], ["evora", "Évora", 22], ["avis", "Avis", 19], ["santarem", "Santarém", 20], ["salamanque", "Salamanque", 25], ["seville", "Séville", 30], ["alcantara", "Alcántara", 20]]) L.push({ id: k, n, r, plaque: k === "marim" && t.p === 2 || k === "lisbonne", ic: k === "marim" && t.p === 2 ? ["croix"] : [] }); const gu = ["appel", "salado"].includes(t.ev); if (gu) L.push({ id: "salado", xy: [322, 505], n: "Tarifa et le Rio Salado", r: 20, plaque: 1, fort: "rouge" });
      return { relief: "portugal", vue: gu ? [-330, -330, 400, 540] : [-320, -340, 330, 470], vuePetit: gu ? [-150, 40, 400, 540] : [-220, -330, 260, 60], lieux: L, routes: gu ? [{ a: "tomar", b: [322, 505], col: "#f2cf57", w: 4, tirets: 1, c: .14 }] : [], jetons: gu ? [{ a: [322, 505], img: "ost", w: 50, dx: 46, dy: 8 }] : [], textes: [{ t: "Océan Atlantique", xy: [-300, 0], mer: 1, s: 1.1, rot: -82 }, { t: "Castille", xy: [330, -300], s: 1.2 }, { t: "Le Tage", xy: [250, -112], rot: 4, s: .9 }], legende: legende([["croix", "vos maisons"], [`<i class="lp" style="background:#b81028"></i>`, "réclamée"]]) };
    }
    const v = x.voy, L = COTE.map(([k, n], i) => ({ id: k, n: C(n), plaque: i === 0 || i <= Math.max(x.loin, 3), fort: k === "bojador" && !x.passe ? "rouge" : i && i <= x.loin ? "vert" : null, r: i === 0 ? 24 : 21 })); L.push({ id: "lisbonne", n: "Lisbonne", r: 26 }, { id: "tomar", n: "Tomar", r: 24, plaque: 1, ic: ["croix"] }, { id: "ceuta", n: "Ceuta", r: 22, plaque: ["ceuta", "leiria"].includes(t.ev), fort: t.ev === "ceuta" ? "rouge" : null }, { id: "tanger", n: "Tanger", r: 20, plaque: t.ev === "tanger", fort: t.ev === "tanger" ? "rouge" : null }, { id: "fes", n: "Fès", r: 26 }, { id: "madere", n: "Madère", r: 20 }, { id: "canaries", n: "Canaries", r: 20 }); if (x.loin >= 5 || t.p === 4) L.push({ id: "capvert", n: "Cap Vert", r: 22 });
    const fait = [], w = i => COTE[i][0]; for (let i = 0; i < x.loin; i++) fait.push({ a: w(i), b: w(i + 1), col: "#9ff0c0", w: 3.4, c: i === 2 && x.passe ? -.55 : -.16 }); if (v) for (let i = 0; i < v.n; i++) fait.push({ a: w(i), b: w(i + 1), col: "#ffffff", w: 4.6, c: -.16 }); if (v && v.n < barreaux(R)) fait.push({ a: w(v.n), b: w(v.n + 1), col: "#f2cf57", w: 4, tirets: 1, c: v.n === 2 ? -.6 : -.16 });
    return { relief: "guinee", vue: [-520, -590, 420, 480], vuePetit: v && v.n > 1 ? [-190, -160, 170, 330] : [-190, -590, 330, 130], lieux: L, routes: fait, jetons: v ? [{ a: w(v.n), img: v.n && x.passe && t.an > 1440 ? "nef" : "nef_nue", w: 46, dx: -44, dy: 4 }] : [{ a: "sagres", img: "nef_nue", w: 42, dx: -42, dy: 10 }], textes: [{ t: "Mer océane", xy: [-430, -60], mer: 1, s: 1.3 }, { t: "Le grand désert", xy: [210, 130], s: 1.2 }, { t: "Atlas", xy: [330, -270], rot: -24, s: 1 }], legende: legende([[`<i class="lp" style="background:#9ff0c0"></i>`, "reconnu"], [`<i class="lp" style="background:#f2cf57"></i>`, "étape suivante"]]), legW: 230 };
  },
  vue(R, U) {
    const x = X(R), t = ici(R), o = R.ordres > 0, k = U.lieu && MAIS[U.lieu] ? U.lieu : null; let h = "";
    if (t.p < 3) {
      if (k) { const m = x.m[k]; h += `<div class="entete"><div><h2>${MAIS[k][0]}</h2><p class="note">${MAIS[k][1]}</p></div><button type="button" data-a="r:lieu:${k}" aria-label="Fermer">${U.icone("x", 24)}</button></div><section class="bloc"><h3>Ici</h3>${m.t ? x.men?.k === k ? `<p><b>${x.men.q}</b> réclame cette maison. Sans garde, elle est perdue à la prochaine date.</p>` : `<p>${m.g ? "Les coffres sont scellés, les chartes sont copiées, il y a du monde aux portes." : "Personne ne la réclame en ce moment."}</p>` : `<p>${m.a === "roi" ? "Le roi la garde. Il a promis de la rendre un jour." : "Quelqu'un d'autre y perçoit les loyers."}</p>`}${m.t && !m.g ? U.act("r:garder:" + k, "La faire garder", "Coffres scellés, chartes copiées, hommes aux portes", "1 ordre", o) : ""}</section>`; return h; }
      if (x.men) { const m = x.m[x.men.k]; h += `<section class="bloc"><h3>On réclame ${MAIS[x.men.k][0]}</h3><p>${x.men.q} a trouvé une charte. ${m.g ? "La maison est gardée : il repartira avec sa charte." : "Sans garde, elle est perdue."}</p>${m.g ? "" : U.act("r:garder:" + x.men.k, "Faire garder " + MAIS[x.men.k][0], "La réclamation échoue", "1 ordre", o)}</section>`; }
      if (t.p === 1) h += `<section class="bloc"><h3>Le dossier</h3>${U.act("r:avignon", "Envoyer quelqu'un à Avignon", "Le dossier avance selon la parole de l'envoyé", "20 deniers<br>1 ordre", o && x.or >= 20)}${U.act("r:roi", "Aller voir le roi", x.roi < 40 ? "Sans sa confiance, Avignon écoute mal" : "Sa confiance monte", "1 ordre", o)}</section>`;
      else h += `<section class="bloc"><h3>L'ordre du Christ</h3>${U.act("r:exercer", "Exercer les hommes à la frontière", "Toute l'équipe gagne du métier", "10 deniers<br>1 ordre", o && x.or >= 10)}${U.act("r:roi", "Aller voir le roi", "Sa confiance monte", "1 ordre", o)}</section>`;
      return h + `<section class="bloc"><h3>La maison</h3>${U.act("r:loger", "Loger et nourrir les frères", t.p === 1 ? "Personne ne s'en va à la prochaine date" : "Des frères arrivent", "12 deniers<br>1 ordre", o && x.or >= 12 && x.loge !== R.i)}${U.act("r:rentes", "Faire rentrer les loyers", `${5 + tenues(R) * 2} deniers`, "1 ordre", o)}</section><section class="bloc"><h3>Vos maisons</h3>${Object.keys(MAIS).map(q => `<button type="button" class="ligne" data-a="r:lieu:${q}"><span class="c"><b>${MAIS[q][0]}</b><small>${MAIS[q][1]}</small></span><b class="${x.m[q].t ? x.men?.k === q && !x.m[q].g ? "neg" : "" : "neg"}">${x.m[q].t ? x.m[q].g ? "Gardée" : x.men?.k === q ? "Réclamée" : "Tenue" : "Perdue"}</b></button>`).join("")}</section>`;
    }
    if (x.voy) { const v = x.voy, f = R.freres[v.c], fin = v.n >= barreaux(R), n = v.n + 1, cap = n === 3 && !x.passe, pc = p => `${mots(p)}, ${Math.round(p * 100)} %`; return `<section class="bloc"><h3>En mer</h3><div class="ligne">${por(R)(f, 58)}<span class="c"><b>${f.nom}</b><small>${v.n ? `La barque est devant ${COTE[v.n][1]}.` : "La barque quitte Sagres."} ${["Le vent du nord ne tourne pas. C'est commode pour descendre.", "La côte est basse. On mange du poisson et des histoires.", "Après le cap Noun, dit le proverbe, on revient ou non.", "Rien n'est dessiné plus loin.", "Des dunes, et parfois une fumée très loin.", "De l'eau verte, des oiseaux par milliers."][v.n]}</small></span></div>${fin ? "" : cap ? U.act("r:suivre:1", "Prendre le large, terre hors de vue", pc(pMer(R, f, 3, 1)), "") + U.act("r:suivre:0", "Longer les brisants", pc(pMer(R, f, 3, 0)), "") : U.act("r:suivre:0", `Continuer vers ${COTE[n][1]}`, pc(pMer(R, f, n, 0)), "")}${U.act("r:rentrer", "Rentrer avec ce que l'on sait", v.n ? "La carte se remplit, la peur recule" : "Autant ne pas partir", "", true, "clair")}</section>`; }
    if (t.v) return `<section class="bloc"><h3>Vers le sud</h3><p class="note">${x.passe ? "Le cap est derrière vous. La côte continue." : x.loin >= 2 ? "Le cap Bojador n'est pas haut. C'est ce qu'il y a dans l'eau, et dans les têtes, qui arrête les barques." : "Commencez par descendre un peu, et par revenir."}</p>${U.act("r:armer", "Armer une barque", "Choisir qui la mène", "15 deniers<br>1 ordre", o && x.or >= 15)}${U.act("r:pilotes", "Faire parler les pilotes", "La peur recule", "6 deniers<br>1 ordre", o && x.or >= 6 && x.peur > 5)}${U.act("r:dessiner", "Payer un cartographe de Majorque", "La carte se remplit", "10 deniers<br>1 ordre", o && x.or >= 10)}</section><section class="bloc"><h3>La maison</h3>${x.rente < 4 ? U.act("r:planter", "Planter à Madère", "8 deniers de plus à chaque date", "22 deniers<br>1 ordre", o && x.or >= 22) : ""}${U.act("r:rentes", "Faire rentrer les loyers", `${5 + tenues(R) * 2} deniers`, "1 ordre", o)}<p class="note">Revenus à la prochaine date : ${revenus(R)} deniers.</p></section>`;
    return `<section class="bloc"><h3>${t.p === 4 ? "Le registre" : "L'armée"}</h3><p>${t.p === 4 ? "Il n'y a plus d'ordre à donner. Il y a des choses à voir, et une plume." : "Il n'y a rien à ordonner ici. D'autres commandent."}</p></section><section class="bloc"><h3>Ce que tient la maison</h3><div class="compte"><span>Maisons</span><b>${tenues(R)} sur 7</b></div><div class="compte"><span>Voyages vers le sud</span><b>${x.essais}</b></div><div class="compte"><span>Le cap Bojador</span><b>${x.passe ? `Passé en ${x.passe}` : "Pas encore"}</b></div></section>`;
  },
  pied: R => { const t = ici(R); return { max: t.o ? t.o + (R.diff === "novice" ? 1 : 0) : 0, lib: X(R).voy ? "La barque est en mer" : R.i >= TEMPS.length - 1 ? "Refermer le registre" : `Vers ${TEMPS[R.i + 1].an === t.an ? TEMPS[R.i + 1].d.replace(/ \d{4}$/, "").toLowerCase() : TEMPS[R.i + 1].an}`, off: !!X(R).voy, note: "Rien à ordonner" }; },
  actions: {
    garder(R, k) { const non = ordre(R); if (non || !X(R).m[k]?.t) return { non: non || "Cette maison n'est plus à vous." }; R.ordres--; X(R).m[k].g = 1; return { msg: `${MAIS[k][0]} est gardée.` }; },
    avignon(R, id) { const non = ordre(R, 20); if (non) return { non }; const m = X(R).roi < 40 ? .6 : 1; if (!id) return gens(R, "À Avignon", `Quatre semaines de route, puis l'antichambre.${m < 1 ? " Le roi n'appuie pas votre demande : le dossier avance moins." : ""}`, "r:avignon", f => `Dossier +${Math.round(gAvi(f) * m)}`); const f = R.freres[id]; R.ordres--; mv(R, { or: -20, avi: Math.round(gAvi(f) * m) }); occuper(R, f, 1); return { msg: `${f.nom} part pour Avignon avec une copie de tout.` }; },
    roi(R, id) { const non = ordre(R); if (non) return { non }; if (!id) return gens(R, "Chez le roi", "Il aime les gens qui savent attendre leur tour.", "r:roi", f => `Confiance +${gRoi(f)} au plus`); const f = R.freres[id]; R.ordres--; mv(R, { roi: gRoi(f) }); occuper(R, f, 1); return { msg: "Il a écouté. Il a parlé d'autre chose. C'est bon signe." }; },
    loger(R) { const non = ordre(R, 12); if (non) return { non }; R.ordres--; mv(R, { or: -12 }); X(R).loge = R.i; if (ici(R).p > 1) { mv(R, { freres: 6 }); return { msg: "Six frères de plus à table." }; } return { msg: "Du pain, du bois et une porte qui ferme. Ils restent." }; },
    rentes(R) { const non = ordre(R); if (non) return { non }; R.ordres--; const n = 5 + tenues(R) * 2; mv(R, { or: n }); return { msg: `${n} deniers, et beaucoup de poules.`, son: "or" }; },
    exercer(R) { const non = ordre(R, 10); if (non) return { non }; R.ordres--; mv(R, { or: -10 }); for (const f of equipe(R)) f.xp += 16; return { msg: "Trois semaines de poussière. Ils tiennent mieux en selle." }; },
    armer(R, id) { const non = ordre(R, 15); if (non) return { non }; if (!id) return gens(R, "Qui mène la barque ?", "Vingt hommes, une voile carrée, de l'eau pour deux mois.", "r:armer", f => `${f.dit || ""}. Pousse mieux avec l'audace et la parole`); R.ordres--; mv(R, { or: -15 }); X(R).voy = { c: id, n: 0 }; return { msg: "La barque passe la pointe de Sagres.", son: "mer" }; },
    suivre(R, l) { const x = X(R), v = x.voy; if (!v || v.n >= barreaux(R)) return { non: "Impossible pour le moment." }; const f = R.freres[v.c], n = v.n + 1, cap = n === 3 && !x.passe, p = pMer(R, f, n, +l); if (essai(R, p)) { v.n = n; x.loin = Math.max(x.loin, n); if (cap) { passerCap(R, 1); f.xp += 60; evt(R, "passe", { c: f.id }); return { msg: "La terre a disparu.", son: "mer" }; } if (n === 5) noter(R, "La baie d'Arguin est reconnue.", "bon"); return { msg: `${C(COTE[n][1])}.`, son: "mer" }; } if (cap && +l || rnd(R) < x.peur / 130) return rentrer(R, "refus"); return rentrer(R, "brisants"); },
    rentrer: R => X(R).voy ? rentrer(R, "sage") : { non: "Aucune barque en mer." },
    pilotes(R) { const non = ordre(R, 6); if (non) return { non }; R.ordres--; mv(R, { or: -6, peur: -8, carte: 2 }); return { msg: "Du vin, du poisson, trois mensonges de moins." }; },
    dessiner(R) { const non = ordre(R, 10); if (non) return { non }; R.ordres--; mv(R, { or: -10, carte: 8 }); return { msg: "Il a effacé un monstre et ajouté un banc de sable.", son: "parchemin" }; },
    planter(R) { const non = ordre(R, 22); if (non) return { non }; R.ordres--; mv(R, { or: -22 }); X(R).rente++; return { msg: "De la canne, jusqu'en haut de la pente." }; },
  },
  tour(R) {
    const x = X(R), t = ici(R); if (x.voy) return "La barque est encore en mer."; let M = null;
    if (x.men) { const m = x.m[x.men.k]; if (m.g) noter(R, `${x.men.q} repart sans ${MAIS[x.men.k][0]}.`, "bon"); else if (!essai(R, x.roi > 75 ? .25 : .06)) { m.t = 0; m.a = "autre"; M = `${MAIS[x.men.k][0]} est perdue.`; noter(R, `${x.men.q} prend ${MAIS[x.men.k][0]}.`, "mauvais"); } else noter(R, `Le roi fait traîner le procès de ${MAIS[x.men.k][0]}.`); if (m.g && essai(R, .5)) m.g = 0; }
    if (t.p === 1 && x.loge !== R.i) { const n = 4 + Math.floor(rnd(R) * 5) + dur(R); mv(R, { freres: -n }); noter(R, `${pl(n, "frère")} ${n > 1 ? "s'en vont" : "s'en va"}. On ne demande pas où.`, "mauvais"); }
    mv(R, { or: revenus(R), roi: t.p === 1 ? -3 : 0, peur: t.v ? 2 : 0 }); if (R.i >= TEMPS.length - 1) { R.fini = { c: "fin" }; return; } R.i++; arriver(R); return M;
  },
  apres(R, id, ok, o) {
    const x = X(R); if (id === "salado") { x.salado = ok ? 1 : -1; mv(R, { roi: ok ? 14 : -6, freres: ok ? 4 : -10, or: ok ? 40 : 0 }); noter(R, ok ? "La cavalerie de Grenade recule, et cette fois pour de bon." : "Vos hommes repassent le ruisseau. D'autres finissent la bataille.", ok ? "bon" : "mauvais"); rap(R, ok ? "Le Salado, au soir" : "Le ruisseau est rouge", "salado", ok ? "bon" : "mauvais", `${ok ? "Ils ont fui jusqu'à Algésiras. Le roi Alphonse n'a voulu presque rien du butin : des étendards, une trompette et un prince prisonnier." : "Les Grenadins vous ont usés de loin, comme on use une pierre. Ce sont d'autres hommes qui ont fait la victoire. Elle est à vous aussi, sur le papier."}\n\nLa bataille est gagnée, l'histoire le dit. Le sultan du Maroc ne reviendra pas. ${ok ? "Il a laissé sa tente. On y trouvait encore du thé chaud, dit un sergent, qui n'avait jamais vu de thé et parlait sans doute d'autre chose." : "Au bord de l'eau, Frère Gil a compté jusqu'à la nuit."}`); }
    else { x.tanger = ok ? 1 : -1; mv(R, { freres: ok ? -6 : -16 }); noter(R, ok ? "La palissade de Tanger a tenu." : "La palissade de Tanger a été franchie.", ok ? "bon" : "mauvais"); rap(R, "Le 17 octobre", "siege", "mauvais", `${ok ? "La palissade a tenu. Cela n'a rien changé : il n'y avait plus d'eau, et l'on mangeait les chevaux avec les selles." : "Ils sont entrés dans le camp. On les a repoussés à la nuit, avec ce que l'on avait sous la main."}\n\nHenri a signé. L'armée peut rembarquer si le Portugal rend Ceuta. Pour garantir sa parole, il faut un otage de son rang.\n\nFernando a rangé ses livres dans son coffre. « Ce ne sera pas long », a-t-il dit à son frère.`, { pers: "fernando", codex: "tanger" }); }
  },
  fin(R) {
    const x = X(R), n = tenues(R), av = x.passe && x.moi ? borne((1434 - x.passe) / 3, 0, 4) : 0, mur = borne(Math.round(n / 7 * 62 + Math.min(38, x.freres * .42))), mer = borne(Math.round((x.moi ? 58 + av * 6 : 24) + x.loin * 5 - x.noyes * .7 + x.carte * .1)), mem = borne(Math.round(x.mem * 7.6 - x.part * 9)), arm = borne(50 + (x.salado || 0) * 28 + (x.tanger || 0) * 18 + (x.fosse ? 4 : 0)), score = Math.round(mur * .3 + mer * .25 + mem * .3 + arm * .15);
    return { titre: mem >= 62 && score >= 55 ? "Un registre honnête" : x.part >= 3 ? "Les comptes tombent juste" : score >= 55 ? "La croix sur les voiles" : score >= 36 ? "On a gardé la maison" : "Une croix sur une dalle", scene: x.part >= 3 ? "lagos" : "tomar", ton: score >= 45 ? "bon" : "mauvais", score,
      txt: `${{ murs: "Vous avez écrit : « Nous avons gardé les murs. »", route: "Vous avez écrit : « Nous avons trouvé la route. »", pris: "Vous avez écrit : « Il faudra dire aussi ce que nous avons pris. »" }[x.mot] || ""} ${x.part >= 3 ? "Dans les colonnes de droite, il y a de l'or, du sucre et des chiffres qui étaient des gens. Rien ne manque, sauf cela." : mem >= 62 || x.mot === "pris" ? "Un jour, quelqu'un ouvrira ce livre et saura à peu près tout, le toit, les fleurs séchées et le champ devant la porte de Lagos." : "Il y a des pages collées. Personne ne sait plus ce qu'il y a dessous."}\n\nÀ Tomar, la rotonde est toujours là. On peut y entrer, le matin, par une petite porte. Il n'y a pas de cheval. Il y a une place vide au centre.`,
      lignes: [["Les murs", mur, `${n} maisons sur 7, ${x.freres} frères`], ["La mer", mer, x.moi ? `Bojador passé en ${x.passe}, ${pl(x.noyes, "noyé")}` : `Gil Eanes passe sans vous, ${pl(x.noyes, "noyé")}`], ["Les armes", arm, `Salado ${x.salado > 0 ? "gagné" : "subi"}, Tanger ${x.tanger > 0 ? "tenu" : "enfoncé"}`], ["La mémoire", mem, x.part ? `Votre signature est ${x.part > 1 ? `${x.part} fois` : "une fois"} dans les comptes` : "Ce que la maison accepte de se rappeler"]],
      tableau: [["La bulle", x.avi >= 72 ? "Le pape a tout accordé" : x.avi >= 48 ? "Accordée, avec des réserves" : "Accordée du bout des lèvres", "14 mars 1319"], ["Le cap Bojador", x.moi ? `Passé par les vôtres en ${x.passe}` : "Passé par Gil Eanes", "Gil Eanes, 1434"], ["Lagos, 1444", x.refus ? "Vous n'avez pas signé" : x.noms ? "Vous avez écrit des noms" : "Vous avez signé", "235 captifs, partagés devant Henri"], ["L'infant Fernando", x.garde ? "Vous avez dit de garder la ville" : "Vous avez plaidé pour lui", "Mort à Fès en 1443"]], her: { score, mem } };
  },
});
