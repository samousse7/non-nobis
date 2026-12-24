// Le procès, 1306 à 1314 : les hommes, les royaumes, les pièces du dossier et ce que disent les sources.
import { CODEX, HISTORIQUES, T } from "./donnees.js";

// [prénom nom, terre, naissance (souvent estimée), G,A,D,P, traits]
export const GENS = {
  molay: { f: ["Jacques de Molay", "com", 1245, 6, 4, 3, 7, ["veteran", "loyal"]], role: "Maître de l'Ordre", poste: "paris", poids: 2, xp: 210 },
  pairaud: { f: ["Hugues de Pairaud", "lyo", 1246, 4, 8, 6, 4, ["mondain", "ambitieux"]], role: "Visiteur de France", poste: "paris", poids: 1.5, xp: 120 },
  charnay: { f: ["Geoffroy de Charnay", "bou", 1251, 7, 5, 4, 8, ["pieux", "hardi"]], role: "Commandeur de Normandie", poste: "normandie", poids: 1.2, xp: 170 },
  gonneville: { f: ["Geoffroy de Gonneville", "poi", 1260, 5, 6, 6, 5, ["prudent", "lettre"]], role: "Commandeur d'Aquitaine", poste: "poitou", poids: 1.1, xp: 110 },
  caron: { f: ["Raimbaud de Caron", "pro", 1248, 7, 5, 5, 6, ["veteran", "prudent"]], role: "Commandeur de Chypre", poste: "paris", poids: 1.1, xp: 180 },
  villiers: { f: ["Gérard de Villiers", "idf", 1258, 6, 6, 5, 3, ["prudent", "ambitieux"]], role: "Ancien maître de France", poste: "paris", poids: 1.1, xp: 140 },
  blanc: { f: ["Imbert Blanc", "auv", 1250, 7, 5, 6, 5, ["veteran", "eloquent"]], role: "Commandeur d'Auvergne", poste: "auvergne", poids: 1.1, xp: 170 },
  tour: { f: ["Jean de la Tour", "idf", 1249, 2, 10, 5, 4, ["lettre", "prudent"]], role: "Trésorier du Temple de Paris", poste: "paris", poids: 1, xp: 30 },
  gisy: { f: ["Ponsard de Gisy", "cha", 1271, 6, 4, 5, 7, ["hardi", "loyal"]], role: "Commandeur de Payns", poste: "champagne", poids: .8, xp: 130 },
  provins: { f: ["Renaud de Provins", "cha", 1270, 2, 6, 8, 8, ["eloquent", "lettre"]], role: "Prêtre, commandeur d'Orléans", poste: "champagne", poids: .8, xp: 40 },
  bologne: { f: ["Pierre de Bologne", "rom", 1263, 1, 7, 9, 7, ["lettre", "eloquent"]], role: "Prêtre, procureur de l'Ordre à Rome", poste: "poitou", poids: .8, xp: 30 },
  // ceux qui commandent hors de France
  more: { f: ["Guillaume de la More", "lon", 1252, 5, 6, 6, 8, ["austere", "loyal"]], role: "Maître d'Angleterre", ici: "angleterre", poids: 1, xp: 120 },
  saguardia: { f: ["Raimond de Saguardia", "rou", 1255, 8, 6, 7, 6, ["hardi", "eloquent"]], role: "Commandeur du Mas Deu et de Miravet", ici: "aragon", poids: 1, xp: 220 },
  oselier: { f: ["Ayme d'Oselier", "com", 1256, 8, 5, 5, 6, ["veteran", "loyal"]], role: "Maréchal de l'Ordre", ici: "chypre", poids: 1, xp: 230 },
  salm: { f: ["Hugues de Salm", "lor", 1262, 8, 4, 5, 5, ["hardi", "orgueilleux"]], role: "Commandeur de Grumbach", ici: "empire", poids: 1, xp: 180 },
  fernandes: { f: ["Vasco Fernandes", "por", 1254, 6, 7, 7, 6, ["prudent", "loyal"]], role: "Maître de Portugal", ici: "portugal", poids: 1, xp: 140 },
  yanez: { f: ["Rodrigue Yanez", "tol", 1257, 6, 5, 6, 5, ["mondain", "veteran"]], role: "Maître de Castille", ici: "castille", poids: 1, xp: 130 },
  montecucco: { f: ["Jacques de Montecucco", "rom", 1259, 5, 6, 7, 4, ["prudent", "mondain"]], role: "Maître de Lombardie", ici: "italie", poids: 1, xp: 90 },
};
for (const k in GENS) HISTORIQUES["p_" + k] = GENS[k].f;
export const POSTES = { paris: "au Temple de Paris", normandie: "en Normandie", poitou: "à Poitiers", auvergne: "en Auvergne", champagne: "en Champagne" };

// les royaumes : prince, poids au concile, appui de départ, et ce qu'on y fait du Temple
export const ROYP = {
  angleterre: { n: "Angleterre", en: "en Angleterre", de: "d'Angleterre", vers: "vers l'Angleterre", prince: "Édouard II", avant: "Édouard Ier", r: "angleterre", maitre: "more", voix: 13, appui: 46, vue: ["lon", "win", "yor"], d: "Le jeune roi ne croit pas un mot de ce qu'on raconte. Il doit pourtant épouser la fille du roi de France.", codex: "p_angleterre" },
  aragon: { n: "Aragon", en: "en Aragon", de: "d'Aragon", vers: "vers l'Aragon", prince: "Jacques II", r: "aragon", maitre: "saguardia", voix: 12, appui: 42, vue: ["bar", "ara", "vlc"], d: "L'Ordre y tient des châteaux au bord de l'Èbre. Le roi les regarde beaucoup.", codex: "p_aragon", nid: 1 },
  castille: { n: "Castille", en: "en Castille", de: "de Castille", vers: "vers la Castille", prince: "Ferdinand IV", r: "leon", maitre: "yanez", voix: 9, appui: 44, vue: ["tol", "cas", "leo"], d: "Il y a encore une frontière à garder et des princes trop occupés pour écouter Paris.", codex: "p_salamanque" },
  portugal: { n: "Portugal", en: "au Portugal", de: "du Portugal", vers: "vers le Portugal", prince: "Denis Ier", r: "portugal", maitre: "fernandes", voix: 6, appui: 58, vue: ["por", "lis"], d: "Le roi Denis ne veut perdre ni ses châteaux ni les moines qui les gardent.", codex: "p_christ", nid: 1 },
  empire: { n: "Empire", en: "dans l'Empire", de: "de l'Empire", vers: "vers l'Empire", prince: "l'archevêque de Mayence", r: "empire", maitre: "salm", voix: 17, appui: 46, vue: ["may", "fra", "col"], d: "Chaque évêque y fait sa loi. Les frères allemands ont des cousins partout, et des épées.", codex: "p_mayence", nid: 1 },
  italie: { n: "Italie", en: "en Italie", de: "d'Italie", vers: "vers l'Italie", prince: "l'archevêque de Ravenne", r: "pape", maitre: "montecucco", voix: 27, appui: 36, vue: ["rom", "rme", "tos"], d: "Trente évêques, trente avis. Celui de Ravenne lit les dossiers avant de juger.", codex: "p_ravenne" },
  chypre: { n: "Chypre", en: "à Chypre", de: "de Chypre", vers: "vers Chypre", prince: "Amaury de Tyr", r: "jerusalem", maitre: "oselier", voix: 6, appui: 52, vue: ["chy"], d: "Le couvent est là, avec les armes et les archives d'Orient. Amaury gouverne à la place de son frère et doit beaucoup au Temple.", codex: "p_chypre", nid: 1 },
};
export const FRANCE = { n: "France", voix: 28 };

// les tours : date affichée, scène
export const T1 = [["Novembre 1306", T(1306, 2), "p_debarquement"], ["Décembre 1306", T(1306, 3), "p_emeute"], ["Février 1307", T(1306, 3), "p_agen"], ["Mai 1307", T(1307, 0), "p_poitiers"], ["Juin 1307", T(1307, 1), "p_chapitre"], ["Août 1307", T(1307, 1), "p_enquete"], ["Septembre 1307", T(1307, 1), "p_maubuisson"], ["12 octobre 1307", T(1307, 2), "p_funerailles"]];
export const T4 = [["Février 1308", T(1307, 3), "p_suspend"], ["Mai 1308", T(1308, 0), "p_tours"], ["Juin 1308", T(1308, 1), "p_soixante"], ["Août 1308", T(1308, 1), "p_chinon"], ["Novembre 1308", T(1308, 2), "p_miravet"], ["Printemps 1309", T(1309, 0), "p_avignon"], ["Novembre 1309", T(1309, 2), "p_commission"], ["Février 1310", T(1309, 3), "p_defenseurs"], ["Avril 1310", T(1310, 0), "p_memoire"], ["Mai 1310", T(1310, 0), "p_mai"], ["Automne 1310", T(1310, 2), "p_conciles"], ["Printemps 1311", T(1311, 0), "p_anagni"], ["Octobre 1311", T(1311, 2), "p_vienne"]];

// ce dont on accuse l'Ordre. w : poids devant le concile ; q : la question posée dans la cellule
export const CHEFS = {
  reniement: { n: "Ils renient le Christ", w: 3, q: "« Le jour de votre réception, vous a-t-on demandé de renier le Christ ? »" },
  idole: { n: "Ils adorent une tête", w: 2.4, q: "« Une tête barbue que l'on salue en chapitre. L'avez-vous vue ? »" },
  baisers: { n: "Les baisers de la réception", w: 2.2, q: "« Parlez-nous des baisers que le nouveau frère doit donner. »" },
  absolution: { n: "Le Maître remet les péchés", w: 2.1, q: "« Votre Maître n'est pas prêtre. Remet-il les péchés ? »" },
  secret: { n: "Ils se cachent pour recevoir", w: 2.3, q: "« Pourquoi vos chapitres se tiennent-ils la nuit, portes gardées ? »" },
  avarice: { n: "Ils n'aiment que l'or", w: 2.2, q: "« Vous a-t-on fait jurer d'enrichir l'Ordre par tous les moyens ? »" },
  inutile: { n: "Ils ont perdu la Terre sainte", w: 2.6, q: null },
};
export const QUESTIONS = ["reniement", "idole", "baisers", "absolution", "secret", "avarice"];

// ce que l'on pose devant le concile. pour : force contre chaque accusation
export const PIECES = {
  regle: { n: "La Règle, lue à voix haute", d: "Le texte sauvé de Paris. Aucun reniement n'y figure.", pour: { reniement: 4, absolution: 4, secret: 4 } },
  articles: { n: "Une réponse à chaque article", d: "Cent vingt-sept accusations, cent vingt-sept réponses, d'une écriture très serrée.", pour: { absolution: 4, baisers: 4, secret: 3, reniement: 2 } },
  comptes: { n: "Les comptes du Temple", d: "Qui doit quoi à qui. Le roi de France y tient une bonne place.", pour: { avarice: 5, passe: 4, inutile: 2 } },
  contradictions: { n: "Des aveux qui se contredisent", d: "La tête a une barbe, puis trois visages, puis quatre pieds.", pour: { idole: 5, baisers: 3, reniement: 2 } },
  chinon: { n: "L'absolution de Chinon", d: "Trois cardinaux ont réconcilié les dignitaires avec l'Église.", pour: { reniement: 4, absolution: 3, baisers: 3 } },
  retractation: { n: "Les aveux retirés", d: "Le Maître a montré ce qu'on lui avait fait, et s'est dédit.", pour: { reniement: 4, idole: 3, baisers: 3 } },
  temoins: { n: "Des témoins qui ne sont pas de l'Ordre", d: "Des curés, des marchands, des chevaliers. Ils n'ont rien à y gagner.", pour: { baisers: 4, idole: 3, secret: 4 } },
  defenseurs: { n: "Les frères debout", d: "Des centaines d'hommes prêts à défendre l'Ordre, noms à l'appui.", pour: { reniement: 4, secret: 3, inutile: 3 } },
  denonciateur: { n: "Ce que vaut Esquieu de Floyran", d: "Le premier accusateur avait déjà essayé de vendre son histoire ailleurs.", pour: { baisers: 4, idole: 3, secret: 3 } },
  anagni: { n: "L'homme d'Anagni", d: "Celui qui accuse est lui-même excommunié pour avoir porté la main sur un pape.", pour: { avarice: 4, reniement: 3, passe: 3 } },
  reforme: { n: "Des usages déjà corrigés", d: "Les réceptions se font portes ouvertes depuis 1307.", pour: { secret: 5, baisers: 3, absolution: 4 } },
  enquete: { n: "L'enquête que l'Ordre demandait", d: "Des coupables ne réclament pas de juges.", pour: { secret: 4, reniement: 2, passe: 2 } },
  croisade: { n: "Un plan de croisade", d: "Écrit pour le pape au printemps 1307, chiffré, daté.", pour: { inutile: 5, avarice: 2 } },
  mayence: { n: "L'avis de Mayence", d: "Quarante-neuf témoins entendus. L'Ordre y est dit innocent.", pour: { idole: 4, reniement: 3, inutile: 2 } },
  salamanque: { n: "L'avis de Salamanque", d: "Les évêques d'Espagne et de Portugal n'ont rien trouvé.", pour: { inutile: 4, reniement: 3, passe: 3 } },
  ravenne: { n: "L'avis de Ravenne", d: "Un aveu tiré par la peur ne vaut rien, écrivent les évêques.", pour: { reniement: 4, baisers: 4 } },
  tarragone: { n: "L'avis des évêques catalans", d: "Ils ont interrogé les défenseurs des châteaux. Aucun n'a varié.", pour: { reniement: 3, absolution: 3, inutile: 3 } },
  nicosie: { n: "Les témoins de Chypre", d: "Ils ont vu les frères mourir à Acre et partager leur pain.", pour: { inutile: 5, idole: 3, secret: 3 } },
  londres: { n: "Les réponses de Londres", d: "Des mois de questions, et presque rien d'écrit.", pour: { secret: 3, absolution: 3, avarice: 3 } },
  martyrs: { n: "Ceux du 12 mai", d: "Ils pouvaient vivre en répétant leurs aveux. Tous ont nié.", pour: { reniement: 5, idole: 4, baisers: 4, secret: 2 } },
};

export const NIDS = { portugal: "L'ordre du Christ", aragon: "L'ordre de Montesa", empire: "Les maisons du Rhin", chypre: "Le couvent de Chypre" };

Object.assign(CODEX, {
  p_molay: ["Le dernier Maître", "avéré", "Jacques de Molay vient du comté de Bourgogne et dirige l'Ordre depuis 1292. Le pape Clément V le convoque de Chypre en 1306, avec le Maître de l'Hôpital, pour parler de croisade. Il arrive en France vers la fin de l'année. Aucun document sûr ne décrit son escorte."],
  p_tresorroi: ["Le Temple, banque du roi", "avéré", "Au XIIIe siècle, une grande partie du trésor royal est gérée au Temple de Paris. Philippe le Bel a repris la main sur ses finances, puis en a confié de nouveau une partie aux Templiers. Fin 1306, des émeutes contre la monnaie l'obligent à se réfugier derrière leurs murs."],
  p_esquieu: ["Esquieu de Floyran", "avéré", "Cet homme de Béziers propose vers 1305 de vendre le secret des Templiers au roi d'Aragon, qui n'y croit pas. Il se tourne vers le roi de France. En 1309, le frère Ponsard de Gisy le nomme parmi les traîtres qui ont lancé l'affaire."],
  p_union: ["Un seul ordre ?", "avéré", "Depuis la perte d'Acre en 1291, beaucoup veulent fondre le Temple et l'Hôpital en un seul ordre. Le pape demande son avis à Jacques de Molay. Le Maître répond par écrit qu'il y est opposé."],
  p_enquete: ["L'enquête du pape", "avéré", "Le 24 août 1307, Clément V écrit au roi qu'il va ouvrir une enquête. Il précise que les chefs de l'Ordre l'ont eux-mêmes demandée avec insistance. Le roi prend le pape de vitesse."],
  p_maubuisson: ["Les lettres du 14 septembre", "avéré", "Le 14 septembre 1307, la chancellerie royale expédie dans tout le royaume l'ordre secret d'arrêter les Templiers. Les agents doivent préparer l'opération sans rien en dire. Guillaume de Nogaret devient garde du sceau quelques jours plus tard."],
  p_funerailles: ["La veille", "avéré", "Le 12 octobre 1307, Jacques de Molay assiste avec le roi aux funérailles de la belle-sœur de celui-ci, Catherine de Courtenay. Il est arrêté le lendemain à l'aube."],
  p_treize: ["Le vendredi 13 octobre 1307", "avéré", "À l'aube, les hommes du roi arrêtent les Templiers dans tout le royaume. Très peu échappent au coup de filet. L'opération est illégale : les moines ne relèvent que de l'Église. Le lien entre cette date et la peur du vendredi 13 est une invention récente."],
  p_tresor: ["Le trésor en fuite", "légende", "En juin 1308, le frère Jean de Châlons raconte que Gérard de Villiers a fui avec cinquante chevaux et qu'on lui a dit qu'il avait pris la mer sur dix-huit galères. Personne d'autre ne parle de cette flotte. Les charrettes couvertes de paille sont un ajout du XXe siècle."],
  p_aveux: ["Les aveux de Paris", "avéré", "D'octobre à novembre 1307, l'inquisiteur Guillaume de Paris fait interroger 138 Templiers à Paris. Presque tous avouent au moins une partie des accusations. On les a privés de sommeil et de pain, et on les a torturés. Hors de France, là où l'on ne torture pas, presque personne n'avoue."],
  p_tete: ["La tête barbue", "légende", "Les témoins décrivent tous une tête différente : barbue, à trois visages, en bois, en métal, avec des pieds. Les agents du roi n'en ont jamais trouvé une seule. Le mot Baphomet est une déformation de Mahomet."],
  p_pastoralis: ["Le pape suit le roi", "avéré", "Clément V proteste d'abord. Le 22 novembre 1307, pour garder la main, il ordonne aux princes chrétiens d'arrêter les Templiers au nom de l'Église."],
  p_cardinaux: ["Le Maître se dédit", "avéré", "Fin décembre 1307, deux cardinaux viennent entendre les prisonniers. Jacques de Molay et Hugues de Pairaud retirent leurs aveux. Au début de 1308, le pape suspend les inquisiteurs du royaume."],
  p_tours: ["L'assemblée de Tours", "avéré", "En mai 1308, le roi réunit environ sept cents députés du royaume pour qu'ils approuvent son action. Son conseiller Guillaume de Plaisians va ensuite menacer le pape à Poitiers."],
  p_soixante: ["Les soixante-douze de Poitiers", "avéré", "Du 29 juin au 2 juillet 1308, le pape entend lui-même soixante-douze Templiers. Le roi les a choisis. Ils avouent."],
  p_chinon: ["Le parchemin de Chinon", "avéré", "Du 17 au 20 août 1308, au château de Chinon, trois cardinaux entendent les dignitaires au nom du pape et leur donnent l'absolution. L'original a été retrouvé au Vatican en 2001. Clément V n'a jamais rendu cette absolution publique."],
  p_angleterre: ["Les Templiers d'Angleterre", "avéré", "Édouard II écrit en décembre 1307 aux rois de Portugal, de Castille, d'Aragon et de Naples pour défendre l'Ordre. L'ordre du pape le fait céder en janvier 1308. Le maître Guillaume de la More meurt en prison sans avoir avoué."],
  p_aragon: ["Les châteaux de l'Èbre", "avéré", "En Aragon, les frères s'enferment dans leurs forteresses. Miravet tient jusqu'à la fin de 1308, Monzón jusqu'en mai 1309. En 1312, les évêques réunis à Tarragone les déclarent innocents."],
  p_mayence: ["Le concile de Mayence", "débattu", "On raconte que le comte Hugues entra tout armé dans le concile de Mayence, avec vingt de ses frères, pour jurer de l'innocence du Temple. La scène a pu être embellie. Une chose est sûre : l'enquête de l'archevêque conclut en faveur de l'Ordre."],
  p_ravenne: ["Le concile de Ravenne", "avéré", "En juin 1311, les évêques réunis à Ravenne absolvent les frères. Ils estiment qu'un aveu fait par peur de la torture ne compte pas."],
  p_salamanque: ["Salamanque", "avéré", "En Castille, l'enquête ne trouve aucune preuve contre l'Ordre. La tradition place la déclaration d'innocence à Salamanque, en 1310."],
  p_chypre: ["Le procès de Chypre", "avéré", "Les Templiers de Chypre sont arrêtés en 1308, malgré la sympathie du gouverneur Amaury de Tyr. Soixante-seize frères sont entendus, et aucun n'avoue. Des chevaliers qui n'étaient pas de l'Ordre témoignent pour eux."],
  p_christ: ["L'ordre du Christ", "avéré", "Le roi Denis de Portugal garde les biens et les hommes. Le 14 mars 1319, le pape fonde l'ordre du Christ, qui les recueille. Un siècle plus tard, Henri le Navigateur en sera le gouverneur."],
  p_montesa: ["Montesa", "avéré", "Dans le royaume de Valence, les biens du Temple passent en 1317 à un nouvel ordre, celui de Montesa."],
  p_commission: ["La commission de Paris", "avéré", "En novembre 1309, une commission du pape commence à entendre ceux qui veulent défendre l'Ordre. Jacques de Molay se présente comme un chevalier illettré et pauvre, et demande à voir le pape en personne."],
  p_defenseurs: ["Près de six cents défenseurs", "avéré", "Au printemps 1310, près de six cents Templiers se déclarent prêts à défendre l'Ordre. Deux prêtres parlent pour eux : Pierre de Bologne et Renaud de Provins."],
  p_bouche: ["« De la bouche, pas du cœur »", "débattu", "Au procès, beaucoup de frères disent avoir renié le Christ « de bouche et non de cœur » le jour de leur entrée. Une partie des historiens, dont Barbara Frale, y voit une épreuve qui imitait ce qu'un prisonnier subirait chez l'ennemi. D'autres pensent que la torture suffit à expliquer ces phrases. Le registre d'Acre de cette scène est inventé : les archives centrales du Temple ont disparu, sans doute à Chypre."],
  p_autier: ["Toulouse, avril 1310", "avéré", "Pierre Autier est condamné par Geoffroy d'Ablis et Bernard Gui le 9 avril 1310 et brûlé le lendemain. Un mois après, cinquante-quatre templiers montent sur le bûcher près de Paris. Les deux affaires n'ont pas de lien, mais ce sont les mêmes années, et la même machine : l'aveu, la rétractation, la peine des relaps."],
  p_mai: ["Le 12 mai 1310", "avéré", "L'archevêque de Sens, Philippe de Marigny, frère d'un conseiller du roi, juge que ceux qui retirent leurs aveux sont retombés dans l'erreur. Cinquante-quatre défenseurs sont brûlés près de Paris. La défense s'effondre. Pierre de Bologne disparaît."],
  p_anagni: ["L'ombre d'Anagni", "avéré", "En 1303, Guillaume de Nogaret est entré de force chez le pape Boniface VIII à Anagni. Le roi menace ensuite de faire juger la mémoire de ce pape. Clément V craint ce scandale plus que tout. L'affaire se règle en 1311."],
  p_vienne: ["Le concile de Vienne", "avéré", "Le concile s'ouvre le 16 octobre 1311. Des Templiers, sept ou neuf selon les récits, viennent proposer de défendre l'Ordre et sont arrêtés. La plupart des évêques veulent pourtant les entendre."],
  p_vox: ["Vox in excelso", "avéré", "Le roi arrive avec une troupe le 20 mars 1312. Le 22, le pape supprime l'Ordre, non par un jugement mais par provision. Le Temple n'a donc jamais été condamné. Ses biens vont à l'Hôpital, sauf en Espagne et au Portugal."],
  p_ile: ["L'île", "débattu", "En mars 1314, devant Notre-Dame, quatre dignitaires sont condamnés à la prison perpétuelle. Jacques de Molay et Geoffroy de Charnay protestent de leur innocence. Le soir même, le roi les fait brûler sur une petite île de la Seine. Les historiens hésitent entre le 11 et le 18 mars."],
  p_malediction: ["La malédiction", "légende", "Clément V meurt en avril 1314, Philippe le Bel en novembre. Des chroniqueurs racontent que le Maître les avait cités devant Dieu. La formule célèbre sur la treizième génération est bien plus tardive."],
  p_hopital: ["L'héritage de l'Hôpital", "avéré", "Le 2 mai 1312, le pape donne les biens du Temple aux Hospitaliers. Ils mettront des années à en récupérer une partie, après avoir payé le roi de France."],
});
