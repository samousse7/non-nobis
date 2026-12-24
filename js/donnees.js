// Données historiques du jeu : royaumes, souverains, frères, privilèges, codex.
// Chaque entrée du codex porte un statut : "avéré", "débattu" ou "légende".

export const SAISONS = ["Printemps", "Été", "Automne", "Hiver"];
export const DEBUT = 1119, ETAPE = 132, ETAPE2 = 276, FIN_TOUR = 750; // printemps 1119 à l'été 1306, avec une étape après 1151 et une après 1187
export const T = (an, s = 0) => (an - DEBUT) * 4 + s; // numéro de saison : 0 printemps, 1 été, 2 automne, 3 hiver

// bloc : latin (Orient franc), occident, musulman, byzantin, armenien, temple, autre
// f : force militaire de départ, rel : relation de départ avec l'Ordre
export const ROYAUMES = {
  temple: { nom: "Ordre du Temple", bloc: "temple", c: "#ffffff" },
  roi: { nom: "Domaine royal", bloc: "occident", c: "#8fc0ee", rel: 5, s: [[1108, "Louis VI le Gros"], [1137, "Louis VII"], [1180.7, "Philippe II"]] },
  champagne: { nom: "Champagne", bloc: "occident", c: "#f2cf57", rel: 25, s: [[1093, "Hugues de Champagne"], [1125, "Thibaut II"], [1152, "Henri le Libéral"], [1181.2, "Henri II, sous la régence de Marie"]] },
  blois: { nom: "Blois et Chartres", bloc: "occident", c: "#f7e39b", rel: 8, s: [[1107, "Thibaut de Blois"], [1152, "Thibaut V"]] },
  flandre: { nom: "Flandre", bloc: "occident", c: "#e39a3c", rel: 12, s: [[1111, "Baudouin VII"], [1119.5, "Charles le Bon"], [1127, "Guillaume Cliton"], [1128.5, "Thierry d'Alsace"], [1168, "Philippe d'Alsace"]] },
  angleterre: { nom: "Royaume anglo-normand", bloc: "occident", c: "#dd4650", rel: 0, s: [[1106, "Henri Ier Beauclerc"], [1135.9, "Étienne de Blois"], [1154.8, "Henri II Plantagenêt"]] },
  anjou: { nom: "Anjou", bloc: "occident", c: "#a97fd0", rel: 8, s: [[1109, "Foulques V"], [1129.4, "Geoffroy Plantagenêt"], [1151.6, "Henri Plantagenêt"]] },
  bretagne: { nom: "Bretagne", bloc: "occident", c: "#d5ded8", rel: 0, s: [[1112, "Conan III"], [1156, "Conan IV"], [1171, "Geoffroy Plantagenêt"]] },
  aquitaine: { nom: "Aquitaine", bloc: "occident", c: "#5fb583", rel: 0, s: [[1086, "Guillaume IX le Troubadour"], [1126, "Guillaume X"], [1137, "Aliénor et Louis VII"], [1152.3, "Aliénor et Henri"]] },
  bourgogne: { nom: "Bourgogne", bloc: "occident", c: "#ee8f6f", rel: 10, s: [[1103, "Hugues II"], [1143, "Eudes II"], [1162, "Hugues III"]] },
  toulouse: { nom: "Toulouse", bloc: "occident", c: "#c85a72", rel: 3, s: [[1112, "Alphonse Jourdain"], [1148.6, "Raymond V"]] },
  barcelone: { nom: "Barcelone et Provence", bloc: "occident", c: "#f0b548", rel: 8, s: [[1097, "Raimond-Bérenger III"], [1131.5, "Raimond-Bérenger IV"], [1162.6, "Alphonse II"]] },
  empire: { nom: "Saint Empire", bloc: "occident", c: "#b9c36c", rel: 0, s: [[1106, "Henri V"], [1125.6, "Lothaire III"], [1138, "Conrad III"], [1152.2, "Frédéric Barberousse"]] },
  jerusalem: { nom: "Royaume de Jérusalem", bloc: "latin", c: "#f6ecc4", rel: 20, f: 70, s: [[1118, "Baudouin II"], [1131.6, "Foulques d'Anjou"], [1143.8, "Mélisende et Baudouin III"], [1152.2, "Baudouin III"], [1163.1, "Amaury"], [1174.5, "Baudouin IV"], [1185.3, "Baudouin V"], [1186.7, "Guy de Lusignan"]] },
  tripoli: { nom: "Comté de Tripoli", bloc: "latin", c: "#ee7e55", rel: 5, f: 45, s: [[1112, "Pons"], [1137, "Raymond II"], [1152.3, "Raymond III"]] },
  antioche: { nom: "Principauté d'Antioche", bloc: "latin", c: "#dd4650", rel: 5, f: 60, s: [[1112, "Roger de Salerne"], [1119.5, "Baudouin II, régent"], [1126.7, "Bohémond II"], [1130, "régence pour Constance"], [1136, "Raymond de Poitiers"], [1149.5, "Constance"], [1153.3, "Renaud de Châtillon"], [1160.9, "Constance"], [1163.3, "Bohémond III"]] },
  edesse: { nom: "Comté d'Édesse", bloc: "latin", c: "#eeb04a", rel: 0, f: 56, s: [[1118, "régence"], [1119.6, "Josselin Ier"], [1131.6, "Josselin II"]] },
  armenie: { nom: "Principauté arménienne", bloc: "armenien", c: "#e58cc3", rel: 0, f: 35, s: [[1100, "Thoros Ier"], [1129, "Léon Ier"], [1145, "Thoros II"], [1170, "Mleh"], [1175, "Roupen III"], [1187, "Léon II"]] },
  fatimides: { nom: "Califat fatimide", bloc: "musulman", c: "#43a56e", rel: -30, f: 72, s: [[1094, "al-Afdal, vizir"], [1121.9, "al-Bataïhi, vizir"], [1125.7, "calife al-Amir"], [1131, "calife al-Hafiz"], [1149.7, "calife al-Zafir"], [1154.4, "Ibn Ruzzik, vizir"], [1163, "Chawar"]] },
  chypre: { nom: "Royaume de Chypre", bloc: "latin", c: "#e9b7a0", rel: 5, f: 32, s: [[1192.4, "Guy de Lusignan"], [1194.4, "Aimery de Lusignan"], [1205.3, "Hugues Ier de Chypre"], [1218.1, "Alix de Champagne"], [1233, "Henri Ier de Chypre"], [1253.1, "Plaisance d'Antioche"], [1267.9, "Hugues III de Lusignan"], [1284.3, "Henri II de Lusignan"]] },
  damas: { nom: "Émirat de Damas", bloc: "musulman", c: "#9676c9", rel: -20, f: 62, s: [[1104, "Tughtekin"], [1128, "Buri"], [1132, "Ismaïl"], [1138, "Unur"], [1149.6, "Abaq"]] },
  alep: { nom: "Émirat d'Alep", bloc: "musulman", c: "#a8445f", rel: -30, f: 74, s: [[1118, "Ilghazi"], [1122.8, "Balak"], [1125, "al-Borsoqi"], [1126.9, "querelles d'émirs"]] },
  mossoul: { nom: "Atabeg de Mossoul", bloc: "musulman", c: "#7c5794", rel: -20, f: 55, s: [[1115, "les atabegs seldjoukides"], [1127, "Zengi"], [1146.7, "Sayf ad-Din Ghazi"], [1149.8, "Qutb ad-Din Mawdoud"], [1170.7, "Sayf ad-Din Ghazi II"], [1180.5, "Izz ad-Din Masud"]] },
  ayyoub: { nom: "Sultanat de Saladin", bloc: "musulman", c: "#d3b32a", rel: -20, f: 70, ref: 15, s: [[1169, "Saladin"]] },
  byzance: { nom: "Empire byzantin", bloc: "byzantin", c: "#b56cc0", rel: 0, f: 100, s: [[1118, "Jean II Comnène"], [1143.3, "Manuel Ier Comnène"], [1180.8, "Alexis II"], [1183.8, "Andronic Ier"], [1185.8, "Isaac II Ange"]] },
  pape: { nom: "Papauté", bloc: "autre", c: "#f3f3ee", rel: 0, s: [[1119, "Calixte II"], [1124.9, "Honorius II"], [1130, "Innocent II"], [1143.7, "Célestin II"], [1144.2, "Lucius II"], [1145, "Eugène III"], [1153.5, "Anastase IV"], [1154.9, "Adrien IV"], [1159.7, "Alexandre III"], [1181.7, "Lucius III"], [1185.9, "Urbain III"], [1187.9, "Grégoire VIII"]] },
  leon: { nom: "León et Castille", bloc: "autre", c: "#d8a24a", rel: 5, s: [[1109, "Urraque"], [1126.2, "Alphonse VII"], [1157.7, "Sanche III et Ferdinand II"], [1158.7, "Alphonse VIII et Ferdinand II"]] }, aragon: { nom: "Aragon et Navarre", bloc: "autre", c: "#c8504f", s: [[1104, "Alphonse le Batailleur"], [1134.7, "Ramire le Moine"], [1137.6, "Raimond-Bérenger IV"], [1150, "Sanche VI de Navarre"]] },
  portugal: { nom: "Royaume de Portugal", bloc: "autre", c: "#4f9fc0", rel: 5, s: [[1128, "Alphonse Henriques"], [1185.9, "Sanche Ier"]] },
  almoravides: { nom: "Almoravides", bloc: "autre", c: "#4c9d8a" }, hammadides: { nom: "Hammadides", bloc: "autre", c: "#8d8f4a" }, zirides: { nom: "Zirides", bloc: "autre", c: "#a5764a" },
  normands: { nom: "Normands d'Italie", bloc: "autre", c: "#cf5b46", rel: 0, s: [[1111, "Guillaume et Roger"], [1130.9, "Roger II"], [1154.1, "Guillaume Ier"], [1166.4, "Guillaume II"]] }, venise: { nom: "Venise", bloc: "autre", c: "#c94b57" }, genes: { nom: "Gênes", bloc: "autre", c: "#d9d5c7" }, pise: { nom: "Pise", bloc: "autre", c: "#b8604f" },
  romanie: { nom: "Empire latin", bloc: "autre", c: "#c9a0d8" }, hongrie: { nom: "Hongrie", bloc: "autre", c: "#7fae63" }, pologne: { nom: "Pologne", bloc: "autre", c: "#c96a83" }, danemark: { nom: "Danemark", bloc: "autre", c: "#cf7a55" }, suede: { nom: "Suède", bloc: "autre", c: "#b9a94c" },
  ecosse: { nom: "Écosse", bloc: "autre", c: "#6f9ec4" }, galles: { nom: "Galles", bloc: "autre", c: "#7eb18b" }, irlande: { nom: "Irlande", bloc: "autre", c: "#5fa67e" },
  baltes: { nom: "Païens de la Baltique", bloc: "autre", c: "#8b8b7c" }, rus: { nom: "Principautés rus", bloc: "autre", c: "#7e93b8" }, coumans: { nom: "Coumans", bloc: "autre", c: "#a89b67" },
  serbie: { nom: "Serbie", bloc: "autre", c: "#9c7c9f" }, georgie: { nom: "Géorgie", bloc: "autre", c: "#c06f8a" }, turcs: { nom: "Émirs turcs", bloc: "autre", c: "#8d6a5b" }, rum: { nom: "Sultanat de Roum", bloc: "autre", c: "#62a08f" }, danichmend: { nom: "Danichmendides", bloc: "autre", c: "#96985a" }, abbassides: { nom: "Califat abbasside", bloc: "autre", c: "#6d6d78" },
};

export const LATINS = ["jerusalem", "tripoli", "antioche", "edesse", "chypre"];
export const HOSTILES = ["fatimides", "damas", "alep", "mossoul", "ayyoub"];
// provinces de la route des pèlerins
export const ROUTE = ["jaf", "jer", "jeri", "heb", "nap", "ces", "acr", "gal"];
export const INSECURITE0 = { jaf: 68, jer: 55, jeri: 78, heb: 62, nap: 60, ces: 58, acr: 42, gal: 60 };
// attaches des fondateurs en Occident
export const LIENS0 = { cha: 26, rem: 10, bou: 14, art: 12, fla: 10, pic: 12, anj: 4, pro: 6, lan: 6 };

// G guerre, A administration, D diplomatie, P piété
export const TRAITS = {
  hardi: { n: "Hardi", G: 2, contre: "prudent", d: "Se bat au premier rang, meurt plus souvent." },
  prudent: { n: "Prudent", A: 1, contre: "hardi", d: "Épargne ses hommes." },
  lettre: { n: "Lettré", A: 2, d: "Sait lire les chartes et tenir les comptes." },
  eloquent: { n: "Éloquent", D: 2, d: "Persuade comtes et évêques." },
  pieux: { n: "Pieux", P: 2, contre: "avide", d: "Exemple pour le couvent." },
  avide: { n: "Avide", A: 1, contre: "pieux", d: "Fait rentrer l'or, parfois dans sa manche." },
  orgueilleux: { n: "Orgueilleux", G: 1, contre: "humble", d: "Supporte mal d'être commandé." },
  humble: { n: "Humble", P: 1, D: 1, contre: "orgueilleux", d: "Obéit et apaise." },
  austere: { n: "Austère", P: 1, contre: "mondain", d: "Veut une Règle stricte." },
  mondain: { n: "Mondain", D: 2, P: -1, contre: "austere", d: "À l'aise dans les cours." },
  veteran: { n: "Vétéran", G: 2, d: "Connaît la guerre d'Orient." },
  ambitieux: { n: "Ambitieux", D: 1, d: "Vise plus haut que sa place." },
  loyal: { n: "Loyal", P: 1, d: "Fidèle à l'Ordre avant tout." },
};

// frères attestés : [prénom nom, terre, naissance (estimée), G,A,D,P, traits, codex]
export const FONDATEURS = [
  ["Hugues de Payns", "cha", 1070, 6, 5, 7, 7, ["eloquent", "pieux"]],
  ["Geoffroy de Saint-Omer", "art", 1075, 7, 4, 5, 6, ["loyal", "veteran"]],
  ["Payen de Montdidier", "pic", 1085, 5, 7, 6, 5, ["lettre", "mondain"]],
  ["Archambaud de Saint-Amand", "fla", 1082, 6, 4, 4, 6, ["austere", "hardi"]],
  ["André de Montbard", "bou", 1097, 6, 6, 6, 7, ["loyal", "prudent"]],
  ["Geoffroy Bisol", "cha", 1080, 6, 3, 3, 5, ["hardi", "orgueilleux"]],
  ["Roland", "pro", 1084, 5, 3, 4, 5, ["veteran", "humble"]],
  ["Gondemare", "cha", 1078, 4, 5, 3, 7, ["pieux", "humble"]],
  ["Godefroy", "fla", 1088, 5, 4, 4, 5, ["ambitieux", "prudent"]],
];
export const HISTORIQUES = {
  champagne: ["Hugues de Champagne", "cha", 1074, 4, 6, 8, 7, ["mondain", "pieux"]],
  craon: ["Robert de Craon", "anj", 1100, 6, 8, 8, 6, ["lettre", "eloquent"]],
  barres: ["Évrard des Barres", "idf", 1113, 7, 6, 7, 9, ["pieux", "loyal"]],
  tramelay: ["Bernard de Tramelay", "com", 1108, 8, 4, 4, 5, ["hardi", "orgueilleux"]],
  rigaud: ["Hugues Rigaud", "lan", 1090, 4, 7, 6, 6, ["lettre", "loyal"]],
  rovira: ["Pierre de Rovira", "rou", 1105, 5, 7, 7, 5, ["eloquent", "prudent"]],
  // second chapitre ; naissances et origines souvent estimées
  montbard: ["André de Montbard", "bou", 1097, 6, 6, 6, 7, ["loyal", "prudent"]],
  blanquefort: ["Bertrand de Blanquefort", "guy", 1112, 7, 7, 7, 7, ["prudent", "lettre"]],
  stamand: ["Eudes de Saint-Amand", "lim", 1120, 9, 4, 3, 5, ["orgueilleux", "hardi"]],
  foucher: ["Geoffroy Foucher", "idf", 1118, 4, 8, 9, 6, ["lettre", "eloquent"]],
  hastings: ["Richard de Hastings", "lon", 1115, 5, 8, 8, 6, ["lettre", "prudent"]],
  pais: ["Gualdim Pais", "por", 1118, 8, 7, 6, 6, ["veteran", "loyal"]],
  lacy: ["Gilbert de Lacy", "mer", 1108, 8, 5, 5, 6, ["veteran", "austere"]],
  torroja: ["Arnaud de Torroja", "bar", 1120, 5, 8, 9, 7, ["eloquent", "prudent"]],
  mesnil: ["Gautier du Mesnil", "nor", 1125, 8, 2, 2, 3, ["hardi", "orgueilleux"]],
  milly: ["Philippe de Milly", "nap", 1120, 7, 6, 7, 5, ["veteran", "mondain"]],
  ridefort: ["Gérard de Ridefort", "fla", 1142, 8, 4, 4, 4, ["hardi", "ambitieux"]],
  mailly: ["Jacques de Mailly", "tou", 1150, 9, 3, 3, 8, ["hardi", "loyal"]],
  // le siècle d'Acre ; naissances et origines souvent estimées
  terric: ["Frère Terric", "fla", 1140, 6, 7, 6, 7, ["loyal", "prudent"]],
  sable: ["Robert de Sablé", "mai", 1150, 8, 7, 8, 5, ["mondain", "veteran"]],
  herail: ["Gilbert Hérail", "pro", 1152, 5, 8, 7, 6, ["prudent", "lettre"]],
  plessis: ["Philippe du Plessis", "anj", 1165, 7, 6, 6, 6, ["orgueilleux", "veteran"]],
  chartres: ["Guillaume de Chartres", "blo", 1178, 7, 7, 5, 7, ["pieux", "hardi"]],
  montaigu: ["Pierre de Montaigu", "auv", 1172, 8, 7, 7, 6, ["prudent", "veteran"]],
  perigord: ["Armand de Périgord", "per", 1190, 7, 5, 6, 5, ["ambitieux", "hardi"]],
  sonnac: ["Guillaume de Sonnac", "que", 1200, 8, 6, 7, 7, ["prudent", "loyal"]],
  vichiers: ["Renaud de Vichiers", "cha", 1205, 7, 7, 7, 4, ["mondain", "ambitieux"]],
  berard: ["Thomas Bérard", "pie", 1210, 6, 7, 8, 6, ["prudent", "eloquent"]],
  beaujeu: ["Guillaume de Beaujeu", "lyo", 1230, 9, 6, 7, 5, ["orgueilleux", "veteran"]],
  gaudin: ["Thibaut Gaudin", "blo", 1229, 5, 8, 6, 9, ["pieux", "prudent"]],
  molay: ["Jacques de Molay", "com", 1244, 7, 5, 3, 7, ["loyal", "austere"]],
};
// qui prend l'habit, et quand (saison, en Orient ou en Occident)
export const ARRIVEES = [["blanquefort", T(1154, 2), "or"], ["foucher", T(1155, 0), "or"], ["hastings", T(1155, 2), "oc"], ["stamand", T(1156, 1), "or"], ["pais", T(1156, 3), "oc"], ["lacy", T(1160, 1), "or"], ["torroja", T(1163, 1), "oc"], ["mesnil", T(1165, 1), "or"], ["milly", T(1166, 0), "or"], ["ridefort", T(1180, 1), "or"], ["mailly", T(1182, 0), "or"],
  ["terric", T(1184, 0), "or"], ["herail", T(1186, 0), "oc"], ["sable", T(1191, 1), "or"], ["plessis", T(1191, 2), "or"], ["chartres", T(1203, 1), "or"], ["montaigu", T(1206, 1), "oc"], ["perigord", T(1218, 1), "or"], ["sonnac", T(1229, 1), "oc"], ["vichiers", T(1236, 1), "oc"], ["berard", T(1240, 1), "or"], ["beaujeu", T(1253, 1), "or"], ["gaudin", T(1258, 1), "or"], ["molay", T(1265, 3), "or"]];
export const PRENOMS = ["Guillaume", "Raoul", "Gautier", "Renaud", "Eudes", "Bernard", "Hugues", "Robert", "Geoffroy", "Thierry", "Foulques", "Aimery", "Guy", "Pierre", "Bertrand", "Raymond", "Arnaud", "Jean", "Simon", "Baudouin", "Henri", "Gilbert", "Anseau", "Milon", "Garin", "Roger", "Étienne", "Pons", "Josselin", "Barthélemy", "Philippe", "Lambert"];
export const TERRES = {
  idf: ["Montlhéry", "Montmorency", "Dammartin"], orl: ["Beaugency", "Pithiviers"], ber: ["Déols", "Sancerre"], ver: ["Ham", "Péronne"], pic: ["Boves", "Montdidier"], rem: ["Roucy", "Rethel"], cha: ["Brienne", "Bar-sur-Aube", "Joinville", "Chacenay"], blo: ["Vendôme", "Châteaudun"], fla: ["Béthune", "Gand"], art: ["Lens", "Aire"], nor: ["Gournay", "Tancarville"], bno: ["Bayeux", "Vire"], mai: ["Laval", "Sablé"], anj: ["Craon", "Montreuil"], tou: ["Amboise", "Chinon"], bre: ["Vitré", "Clisson"], bbr: ["Léon"], poi: ["Lusignan", "Thouars", "Parthenay"], sai: ["Rancon", "Pons"], lim: ["Ventadour", "Turenne"], per: ["Hautefort"], guy: ["Blanquefort", "Bourg"], gas: ["Armagnac", "Albret"], auv: ["Mercœur", "Polignac"], niv: ["Donzy", "Clamecy"], bou: ["Vergy", "Montbard", "Châtillon"], mac: ["Brancion", "Berzé"], que: ["Séverac", "Gourdon"], toul: ["Lanta", "Verfeil"], car: ["Termes", "Minerve"], lan: ["Uzès", "Lunel", "Bourbouton"], rou: ["Castelnou"], pro: ["Les Baux", "Pontevès"], val: ["Crest", "Montélimar"], dau: ["Clérieux", "Sassenage"], lyo: ["Beaujeu", "Forez"], com: ["Tramelay", "Salins"], lor: ["Apremont", "Commercy"], sav: ["Miolans"],
};

export const OFFICES = {
  senechal: { n: "Sénéchal", a: "D", d: "Remplace le Maître quand il est au loin. Négocie avec les princes d'Orient." },
  marechal: { n: "Maréchal", a: "G", d: "Commande les hommes au combat en Orient." },
  tresorier: { n: "Commandeur de la terre", a: "A", d: "Augmente les revenus et protège les convois." },
  precepteur: { n: "Précepteur de France", a: "D", d: "Représente l'Ordre en Occident. Sans lui ni le Maître, rien ne s'y fait." },
  procureur: { n: "Procureur à Rome", a: "D", d: "Fait monter la faveur du pape à chaque saison." },
};

export const PRIVILEGES = [
  { id: "regle", n: "Un concile et une Règle", f: 24, p: 22, hist: 1129, histTxt: "concile de Troyes, janvier 1129", d: "L'Ordre devient officiel : manteau blanc, recrues plus nombreuses, un ordre de plus par saison." },
  { id: "omne", n: "Omne datum optimum", f: 48, p: 42, hist: 1139, histTxt: "29 mars 1139", d: "L'Ordre ne dépend plus que du pape. Revenus d'Occident +25 %, un ordre de plus par saison." },
  { id: "milites", n: "Milites Templi", f: 58, p: 48, hist: 1144, histTxt: "janvier 1144", d: "Quêtes autorisées partout une fois l'an : chaque quête rapporte moitié plus." },
  { id: "militia", n: "Militia Dei", f: 66, p: 54, hist: 1145, histTxt: "avril 1145", d: "Églises et cimetières à l'Ordre : chaque commanderie rapporte davantage." },
  { id: "croix", n: "La croix rouge", f: 74, p: 60, hist: 1147, histTxt: "vers 1147", d: "Le pape accorde la croix sur le manteau. Recrues et ardeur au combat en hausse." },
];

export const DESSEINS = {
  route: { n: "Tenir la route des pèlerins", d: "Sécurité moyenne de la route à 62 % ou plus", but: 62, r: { prestige: 12, cohesion: 10 } },
  regle: { n: "Obtenir une Règle", d: "Faire réunir un concile", but: 1, r: { prestige: 8, faveur: 5, cohesion: 8 } },
  cinq: { n: "S'enraciner en Occident", d: "5 commanderies en Occident", but: 5, r: { prestige: 8, oc: 60 } },
  dix: { n: "Un réseau de commanderies", d: "12 commanderies en Occident", but: 12, r: { prestige: 12, oc: 150 } },
  chateau: { n: "Bâtir en pierre", d: "Un château (niveau 3) en Orient", but: 3, r: { prestige: 12, cohesion: 8 } },
  tyr: { n: "Libérer Tyr", d: "Tyr aux mains des Latins ou de l'Ordre", but: 1, r: { prestige: 15, or: 80 } },
  ascalon: { n: "Faire tomber Ascalon", d: "Ascalon aux mains des Latins ou de l'Ordre", but: 1, r: { prestige: 18, or: 100 } },
  cent: { n: "Cent manteaux blancs", d: "100 chevaliers dans l'Ordre", but: 100, r: { prestige: 12, cohesion: 6 } },
  tresor: { n: "Un trésor de guerre", d: "700 besants en Orient et en Occident", but: 700, r: { faveur: 8, prestige: 6 } },
  omne: { n: "Ne dépendre que du pape", d: "Obtenir Omne datum optimum", but: 1, r: { prestige: 10, cohesion: 10 } },
  terre: { n: "Une terre à nous", d: "3 provinces sous la bannière du Temple", but: 3, r: { prestige: 15, cohesion: 8 } },
  provinces: { n: "Un Ordre sans frontières", d: "3 provinces de l'Ordre ouvertes en Europe", but: 3, r: { prestige: 12, oc: 120 }, des: 40 },
  creancier: { n: "Tenir les princes par la bourse", d: "500 besants dus à l'Ordre", but: 500, r: { prestige: 6, oc: 100 }, des: 70 },
  respect: { n: "Un ennemi qui vous respecte", d: "Le plus puissant adversaire à 35 d'estime ou plus", but: 35, r: { prestige: 14, or: 120 }, des: 100 },
  ville: { n: "Garder la Ville sainte", d: "Sécurité de la route à 70 % ou plus", but: 70, r: { prestige: 15, cohesion: 10 }, des: 132 },
  acre: { n: "Reprendre Acre", d: "Acre aux mains des Latins ou de l'Ordre", but: 1, r: { prestige: 14, or: 120 }, des: 276 },
  cote: { n: "Tenir la côte", d: "5 maisons du Temple dans des ports d'Orient", but: 5, r: { prestige: 12, cohesion: 8 }, des: 276 },
  retour: { n: "Revoir Jérusalem", d: "Jérusalem aux mains des Latins ou de l'Ordre", but: 1, r: { prestige: 25, faveur: 12, cohesion: 12 }, des: 276 },
  murs: { n: "Des murs qu'on ne prend pas", d: "3 châteaux (niveau 3) en Orient", but: 3, r: { prestige: 14, cohesion: 8 }, des: 276 },
  banque: { n: "Le coffre des rois", d: "2 000 besants en Orient et en Occident", but: 2000, r: { faveur: 6, prestige: 8 }, des: 300 },
};

export const CODEX = {
  fondation: ["La fondation", "débattu", "Guillaume de Tyr, qui écrit plus de cinquante ans après, parle de neuf chevaliers pendant neuf ans. Michel le Syrien en compte trente. La date hésite entre 1118, 1119 et janvier 1120. La liste complète des neuf noms est une tradition tardive ; la Règle de 1129 cite Hugues de Payns et cinq compagnons."],
  paques: ["Le massacre de Pâques 1119", "avéré", "Selon Albert d'Aix, une troupe d'environ sept cents pèlerins est attaquée entre Jérusalem et le Jourdain. Trois cents sont tués et une soixantaine réduits en esclavage."],
  champ: ["Le Champ du Sang", "avéré", "Le 28 juin 1119, Ilghazi écrase l'armée d'Antioche. Le prince Roger de Salerne est tué. Baudouin II prend la régence de la principauté."],
  naplouse: ["L'assemblée de Naplouse", "débattu", "Le 16 janvier 1120, le roi et le patriarche réunissent prélats et barons. Beaucoup d'historiens y placent la reconnaissance de l'Ordre, mais les canons conservés n'en disent rien."],
  temple: ["Le palais du Temple", "avéré", "Baudouin II loge la milice dans une aile de son palais, l'ancienne mosquée al-Aqsa, que les Francs appellent Temple de Salomon. L'Ordre en tire son nom."],
  fouilles: ["Les fouilles sous le Temple", "légende", "Aucune source médiévale ne parle de fouilles menées par les neuf chevaliers. L'idée d'un trésor, de l'Arche ou de documents trouvés sous l'esplanade naît bien plus tard."],
  anjou: ["Foulques, l'ami angevin", "avéré", "Orderic Vital raconte que Foulques V d'Anjou s'associe aux chevaliers du Temple lors de son pèlerinage de 1120, puis leur verse trente livres angevines par an. Il devient roi de Jérusalem en 1131."],
  captif: ["Le roi captif", "avéré", "Balak capture Baudouin II en avril 1123. Le roi est libéré en 1124 contre rançon et otages."],
  tyr: ["La prise de Tyr", "avéré", "Le port tombe le 7 juillet 1124 après un siège mené avec la flotte vénitienne du doge Domenico Michiel. Venise y gagne un quartier entier."],
  champagne: ["Un comte devenu frère", "avéré", "En 1125, Hugues de Champagne cède son comté à son neveu Thibaut et entre au Temple. Il obéit désormais à Hugues de Payns, son ancien vassal."],
  troyes: ["Le concile de Troyes", "avéré", "En janvier 1129, prélats et abbés, dont Bernard de Clairvaux, approuvent la Règle latine de l'Ordre. Les vieux textes disent 1128, car l'année commençait alors à Pâques ou à l'Annonciation."],
  manteau: ["Manteau blanc et croix rouge", "débattu", "Le manteau blanc vient de la Règle de 1129. La croix rouge est accordée plus tard, sous Eugène III, sans doute en 1147 lors du départ en croisade. Avant 1147, un Templier à croix rouge est un anachronisme."],
  eloge: ["L'Éloge de la nouvelle chevalerie", "avéré", "Bernard de Clairvaux écrit ce traité à la demande de Hugues de Payns, vers 1130. Il y oppose la chevalerie mondaine aux moines soldats."],
  damas29: ["L'échec devant Damas", "avéré", "À l'automne 1129, l'armée de Jérusalem, grossie des recrues d'Occident, échoue devant Damas."],
  zengi: ["Zengi", "avéré", "Atabeg de Mossoul en 1127, maître d'Alep en 1128, Zengi réunit les deux villes et devient la grande menace des États latins. Un de ses serviteurs l'assassine en 1146."],
  batailleur: ["Le testament du Batailleur", "avéré", "Mort en 1134 sans enfant, Alphonse d'Aragon lègue son royaume au Temple, à l'Hôpital et au Saint-Sépulcre. Les barons refusent. En 1143, le Temple accepte en échange des châteaux, dont Monzón, et des rentes."],
  bagras: ["La marche de l'Amanus", "débattu", "Des châteaux au nord d'Antioche passent au Temple, peut-être dès 1136 ou 1137. La date exacte se discute."],
  hopital: ["L'Hôpital", "avéré", "Reconnu par le pape en 1113, l'ordre des Hospitaliers soigne d'abord les pèlerins. Il se militarise peu à peu dans les années 1130 et reçoit le Crac vers 1142."],
  seisme: ["Le séisme de 1138", "avéré", "En octobre 1138, un tremblement de terre ravage la région d'Alep. Les chroniques donnent des bilans énormes, difficiles à vérifier."],
  omne: ["Omne datum optimum", "avéré", "Bulle d'Innocent II, le 29 mars 1139. Elle place l'Ordre sous la seule autorité du pape et lui permet d'avoir ses propres prêtres."],
  bulles: ["Milites Templi et Militia Dei", "avéré", "Deux bulles, en 1144 et 1145, favorisent les quêtes de l'Ordre puis lui reconnaissent ses églises et ses cimetières."],
  edesse: ["La chute d'Édesse", "avéré", "Zengi prend la ville le 24 décembre 1144. C'est le premier État latin fondé, et le premier perdu. La nouvelle déclenche la deuxième croisade."],
  croisade: ["La deuxième croisade", "avéré", "Prêchée par Bernard à Vézelay en 1146, menée par Louis VII et Conrad III, elle s'achève sur l'échec du siège de Damas en juillet 1148."],
  cadmos: ["Le mont Cadmos", "avéré", "En janvier 1148, l'armée française est taillée en pièces dans les défilés. Louis VII confie alors la marche aux Templiers d'Évrard des Barres, puis emprunte de l'argent à l'Ordre."],
  gaza: ["Gaza", "avéré", "Vers 1149 ou 1150, Baudouin III confie au Temple la ville ruinée de Gaza, pour isoler Ascalon."],
  barres: ["Le Maître qui s'en va", "avéré", "Évrard des Barres quitte sa charge au début des années 1150 et finit moine à Clairvaux. C'est l'un des très rares Maîtres à avoir abdiqué."],
  usama: ["Usama et les Templiers", "avéré", "L'émir syrien Usama ibn Munqidh raconte que des Templiers, ses amis, le laissaient prier dans un oratoire près d'al-Aqsa, et qu'ils écartèrent un Franc qui voulait l'en empêcher."],
  banque: ["La banque du Temple", "débattu", "Les dépôts et les prêts sont attestés dès le XIIe siècle. L'image d'une banque moderne, avec chèques de voyage pour pèlerins, est très simplifiée."],
  baphomet: ["Baphomet", "légende", "Le nom apparaît dans les interrogatoires de 1307 et après, souvent obtenus sous la torture. C'est sans doute une déformation de Mahomet. Aucune idole n'a jamais été retrouvée."],
  electeurs: ["L'élection du Maître", "avéré", "Les statuts du XIIe siècle décrivent un collège de treize électeurs, en souvenir du Christ et des apôtres. On ignore si l'usage existait déjà en 1136."],
  offices: ["Sénéchal, maréchal, commandeur", "avéré", "La hiérarchie détaillée vient des statuts rédigés vers 1165. Le jeu la suppose en place plus tôt, par simplicité."],
  passages: ["Les passages d'outre-mer", "avéré", "Les navires partent surtout au printemps et à la fin de l'été. L'hiver, la mer est pratiquement fermée."],
  responsions: ["L'argent d'Occident", "avéré", "Les maisons d'Europe envoient une part de leurs revenus en Orient, les responsions, souvent fixées au tiers."],
  assassins: ["Les Nizârites", "avéré", "Les Assassins des chroniques sont des ismaéliens nizârites. Ils tiennent Banyas de 1126 à 1129, puis achètent ou prennent des châteaux dans la montagne syrienne."],
};

// ---------- noms de lieux en français correct ----------
const DANS = { idf: "en Île-de-France", orl: "dans l'Orléanais", ver: "dans le Vermandois", rem: "dans le Rémois", blo: "dans le Blésois", mai: "dans le Maine", poi: "en Poitou", sai: "en Saintonge", lim: "en Limousin", per: "en Périgord", niv: "en Nivernais", mac: "en Mâconnais", que: "en Quercy", toul: "dans le Toulousain", car: "dans le Carcassès", lan: "dans le Bas-Languedoc", rou: "en Roussillon", val: "dans le Valentinois", dau: "dans le Viennois", lyo: "dans le Lyonnais", com: "dans le comté de Bourgogne",
  jer: "à Jérusalem", jaf: "à Jaffa", heb: "à Hébron", jeri: "dans la vallée du Jourdain", ces: "à Césarée", acr: "à Acre", tyr: "à Tyr", sid: "à Sidon", bey: "à Beyrouth", asc: "à Ascalon", gaz: "à Gaza", sin: "au Sinaï", tri: "à Tripoli", tor: "à Tortose", cra: "dans la Bocquée", lat: "à Lattaquié", ant: "à Antioche", ama: "dans la marche de l'Amanus", maa: "au pays de Maarat", tur: "à Turbessel", ede: "à Édesse", dam: "à Damas", hau: "dans le Hauran", baa: "dans la Bekaa", hom: "à Homs", ham: "à Hama", ale: "à Alep", raq: "vers Raqqa", hrn: "au Diyar Mudar", mar: "au Diyar Bakr", mos: "à Mossoul", cai: "au Caire", dmt: "à Damiette", ale2: "à Alexandrie", chy: "à Chypre" };
export const enProv = p => DANS[p.id] || "en " + p.nom;
export const deVille = v => v.startsWith("Le ") ? "du " + v.slice(3) : /^[AEÉIOUH]/.test(v) && !/^Hama|^Harran|^Homs|^Harim/.test(v) ? "d'" + v : "de " + v;
export const aVille = v => v.startsWith("Le ") ? "au " + v.slice(3) : "à " + v;
export const laVille = v => v.startsWith("Le ") ? "le " + v.slice(3) : v;

// ---------- guerre ----------
export const ARMES = { ecu: { n: "Épée et écu", t: "chev", d: "Solide au contact, protège ses voisins." }, lance: { n: "Lance et destrier", t: "cav", d: "Rapide, charge en ligne droite, gêné par le relief." }, soin: { n: "Infirmier", t: "infi", d: "Soigne et relève les blessés." } };
export const DOCTRINES = {
  c1: { b: "La charge", n: "Rangs serrés", c: 4, d: "Forces du Temple +8 %. Les chevaliers montés commencent avec plus de ferveur." },
  c2: { b: "La charge", n: "Escadrons", c: 9, d: "Une unité de plus au combat. Charges plus violentes." },
  c3: { b: "La charge", n: "Un seul élan", c: 16, d: "Forces du Temple +10 %. Tous les frères commencent avec plus de ferveur." },
  t1: { b: "Le tir", n: "Arbalétriers du couvent", c: 4, d: "Des arbalétriers rejoignent vos combats. Garnisons +10 %." },
  t2: { b: "Le tir", n: "Turcoples", c: 9, d: "Des archers montés, et un nouveau plan : harceler avant la bataille." },
  t3: { b: "Le tir", n: "Sergents aguerris", c: 16, d: "Vos hommes anonymes gagnent un niveau. Les sergents pèsent plus lourd." },
  p1: { b: "La pierre", n: "Murs du Temple", c: 4, d: "Vos maisons d'Orient se défendent 15 % mieux." },
  p2: { b: "La pierre", n: "Sapeurs", c: 9, d: "Les blocus usent les villes bien plus vite." },
  p3: { b: "La pierre", n: "Tours de siège", c: 16, d: "Défense des villes assiégées réduite de 18 %." },
};
export const PLANS = {
  ligne: { n: "Tenir la ligne", d: "Aucun risque, aucune surprise." },
  hauteur: { n: "Prendre la hauteur", d: "Vos hommes commencent sur une butte. L'ennemi doit monter." },
  choc: { n: "Le choc", d: "Les camps sont plus proches. Ferveur +2 et coups renforcés pendant deux manches." },
  embuscade: { n: "L'embuscade", d: "Vous jouez les premiers, l'ennemi vous tourne le dos." },
  harcele: { n: "Harceler d'abord", d: "Les turcoples usent l'ennemi : il commence avec 16 % de vie en moins." },
};
CODEX.discipline = ["Combattre en escadrons", "avéré", "Les statuts du Temple règlent la charge dans le détail : on avance en silence, par escadrons, et nul ne quitte le rang sans ordre. Cette discipline impressionne les contemporains. Le combat sur grille est, lui, une pure convention de jeu."];
CODEX.turcoples = ["Sergents et turcoples", "avéré", "Les chevaliers ne sont qu'une minorité. Des sergents en habit sombre et des turcoples, cavaliers légers recrutés en Orient et souvent archers, forment le gros des forces."];
CODEX.rancon = ["Captifs et rançons", "débattu", "Une tradition veut que l'Ordre ne rachète pas ses frères autrement qu'au prix de leur ceinture et de leur couteau. Dans les faits, des Templiers captifs ont bien été rachetés ou échangés."];

// ---------- second chapitre, 1152 à 1187 ----------
Object.assign(CODEX, {
  tortose: ["Tortose", "avéré", "En 1152, Nur ad-Din prend et brûle brièvement Tortose. L'évêque confie ensuite le château aux Templiers, qui en feront une de leurs grandes forteresses de la côte."],
  ascalon: ["La brèche d'Ascalon", "débattu", "Le 16 août 1153, Bernard de Tramelay et une quarantaine de Templiers entrent par une brèche et y meurent. Guillaume de Tyr les accuse d'avoir écarté les autres pour garder le butin. Il est le seul à le dire et n'aime pas l'Ordre. D'autres récits parlent d'une armée qui n'a pas suivi. La ville se rend quelques jours plus tard."],
  nasr: ["Nasr, fils du vizir", "débattu", "En 1154, Nasr fuit Le Caire après le meurtre du calife et tombe aux mains des Templiers. Guillaume de Tyr raconte qu'il voulait devenir chrétien et qu'on le vendit soixante mille pièces d'or à ses ennemis. Les historiens arabes parlent d'une récompense offerte par la sœur du calife."],
  nuraddin: ["Nur ad-Din", "avéré", "Fils de Zengi, maître d'Alep en 1146, il entre à Damas en 1154. Il bâtit des écoles, un hôpital, un tribunal où il siège lui-même, et fait de la guerre sainte le ciment de la Syrie musulmane. Il meurt le 15 mai 1174."],
  plantagenet: ["L'empire Plantagenêt", "avéré", "Comte d'Anjou, duc de Normandie et mari d'Aliénor d'Aquitaine, Henri devient roi d'Angleterre à la fin de 1154. Il tient plus de terres en France que son suzerain Louis VII."],
  houle: ["L'embuscade du lac Houlé", "avéré", "En juin 1157, Nur ad-Din surprend l'armée de Baudouin III. Le Maître Bertrand de Blanquefort et Eudes de Saint-Amand font partie des prisonniers."],
  calatrava: ["Calatrava", "avéré", "En 1157, le Temple rend au roi de Castille cette place trop exposée. L'abbé Raymond de Fitero se propose pour la défendre. L'ordre de Calatrava naît de là, en janvier 1158."],
  schisme: ["Le schisme de 1159", "avéré", "Deux papes sont élus en septembre 1159. Frédéric Barberousse soutient Victor IV contre Alexandre III. Le conflit ne se règle qu'à Venise, en 1177."],
  tomar: ["Tomar", "avéré", "Gualdim Pais, maître du Temple au Portugal, commence le château de Tomar le 1er mars 1160. Il avait passé plusieurs années en Terre sainte et en rapporte des idées neuves de fortification."],
  gisors: ["Les châteaux de Gisors", "avéré", "Trois Templiers gardent Gisors et Néaufles en attendant le mariage de Marguerite de France et d'Henri, fils du roi d'Angleterre. Henri II fait marier les enfants en 1160 et récupère les places. Louis VII, furieux, chasse les trois frères."],
  boqaa: ["La Bocquée", "avéré", "En 1163, au pied du Crac, une armée franque et byzantine surprend le camp de Nur ad-Din, qui manque d'être pris. Gilbert de Lacy commande les Templiers."],
  harim: ["Le désastre de Harim", "avéré", "Le 12 août 1164, les princes poursuivent Nur ad-Din en désordre et sont écrasés. Bohémond III d'Antioche et Raymond III de Tripoli sont pris. Raymond reste captif près de dix ans."],
  grotte: ["Les douze pendus", "avéré", "Vers 1166, des Templiers rendent une place fortifiée au-delà du Jourdain. Le roi Amaury, qui arrivait à leur secours, en fait pendre douze. L'Ordre ne devait pourtant répondre que devant le pape."],
  foucher: ["Le gant du calife", "avéré", "En 1167, Hugues de Césarée et le Templier Geoffroy Foucher sont reçus par le calife du Caire. Hugues exige que le traité soit scellé à main nue, comme entre Francs. Après un long silence, le calife accepte."],
  egypte: ["Le refus de 1168", "avéré", "Amaury envahit l'Égypte malgré un traité. Le Temple refuse de le suivre. L'expédition échoue et ouvre la voie à Chirkouh, le général de Nur ad-Din, puis à son neveu Saladin."],
  saladin: ["Saladin", "avéré", "Yusuf ibn Ayyub, un Kurde né vers 1137, devient vizir d'Égypte le 26 mars 1169. Il met fin au califat fatimide en 1171, entre à Damas en octobre 1174 et à Alep en 1183."],
  becket: ["Le trésor d'Henri II", "avéré", "En 1172, à Avranches, Henri II expie le meurtre de Thomas Becket. Il promet de payer aux Templiers l'entretien de deux cents chevaliers pendant un an. L'argent s'accumule en Orient. Gérard de Ridefort le dépensera avant Hattin."],
  mesnil: ["L'envoyé des Assassins", "avéré", "Vers 1173, le chef des Nizârites négocie avec le roi Amaury. Son envoyé est tué sur le chemin du retour par des Templiers menés par Gautier du Mesnil, un chevalier borgne. Le Maître refuse de livrer le coupable. Le roi le fait enlever de force."],
  lepreux: ["Le roi lépreux", "avéré", "Baudouin IV monte sur le trône à treize ans, en juillet 1174. Il gouverne et se bat jusqu'à sa mort, en 1185. Le masque d'argent qu'on lui voit au cinéma est une invention."],
  montgisard: ["Montgisard", "avéré", "Le 25 novembre 1177, Baudouin IV surprend l'armée de Saladin dispersée. Environ quatre-vingts Templiers venus de Gaza chargent au centre avec Eudes de Saint-Amand. Les effectifs donnés par les chroniques pour l'armée d'Égypte sont exagérés."],
  chastellet: ["Le Chastellet", "avéré", "Au gué de Jacob, le Temple et le roi bâtissent un château de l'hiver 1178 au printemps 1179. Saladin offre soixante mille, puis cent mille dinars pour qu'on le démolisse. Il le prend d'assaut le 29 août 1179."],
  litani: ["Marj Ayoun", "avéré", "Le 10 juin 1179, Eudes de Saint-Amand charge trop tôt et l'armée est battue. Pris, le Maître refuse d'être échangé, dit la tradition, et meurt en captivité."],
  verfeil: ["Bernard à Verfeil", "avéré", "À l'été 1145, Bernard de Clairvaux prêche dans le Toulousain contre le moine Henri de Lausanne et ceux que l'on appelle « tisserands ». À Verfeil, on fait tant de bruit qu'il ne peut pas se faire entendre. Un siècle plus tard, un chroniqueur du pays racontait encore sa malédiction."],
  lombers: ["Lombers, 1165", "avéré", "Un débat public entre des évêques et des « bons hommes » de l'Albigeois, devant la comtesse de Toulouse, sœur du roi, et la noblesse du pays. Ils sont condamnés, mais personne n'ose les arrêter. Leurs réponses, tirées du Nouveau Testament, sont parmi les plus anciennes que l'on ait gardées."],
  felix: ["Saint-Félix, 1167", "débattu", "Une charte raconte une grande assemblée de l'Église des bons hommes, présidée par un dignitaire venu d'Orient, Niquinta. On ne la connaît que par un livre imprimé en 1660. Faux moderne, faux médiéval ou copie honnête : les historiens en discutent encore, et avec elle toute l'idée d'une Église cathare organisée."],
  maurand: ["Pierre Maurand", "avéré", "En 1178, une mission du pape condamne ce riche Toulousain au fouet, à l'amende et à trois ans de service auprès des pauvres de Jérusalem. L'année suivante, le concile du Latran promet pour la première fois des indulgences à qui prendra les armes contre les hérétiques du Midi. En 1181, l'abbé de Clairvaux assiège Lavaur."],
  latran: ["Le concile de 1179", "avéré", "Au troisième concile du Latran, les évêques dénoncent les abus des ordres militaires. Un canon rappelle le Temple et l'Hôpital à l'obéissance. Guillaume de Tyr y assiste."],
  renaud: ["Renaud de Châtillon", "avéré", "Seigneur d'Outre-Jourdain, il lance des navires en mer Rouge en 1182 et 1183, puis attaque une caravane malgré la trêve. Saladin jure de le tuer de sa main."],
  londres: ["Le Temple de Londres", "avéré", "Le patriarche Héraclius consacre l'église ronde du Temple de Londres en février 1185. Il venait offrir à Henri II les clefs de Jérusalem. Le roi donne de l'argent, pas sa personne. Le Maître Arnaud de Torroja est mort en route, à Vérone."],
  guy: ["Le couronnement de 1186", "avéré", "À la mort de l'enfant Baudouin V, Sibylle est couronnée et choisit son mari Guy de Lusignan. Gérard de Ridefort la soutient contre Raymond de Tripoli, qu'il déteste."],
  cresson: ["La fontaine du Cresson", "avéré", "Le 1er mai 1187, environ cent trente chevaliers chargent une grande troupe de cavaliers près de Nazareth. Trois Templiers s'en sortent, dont Gérard de Ridefort. Les sources donnent de sept cents à sept mille adversaires."],
  hattin: ["Hattin", "avéré", "Les 3 et 4 juillet 1187, l'armée du royaume meurt de soif sur des collines brûlées, en vue du lac de Tibériade. Saladin fait exécuter les Templiers et les Hospitaliers prisonniers. Il épargne le Maître. Jérusalem tombe le 2 octobre."],
  entente: ["Des alliés inattendus", "avéré", "Vers 1140, Damas s'allie au royaume de Jérusalem contre Zengi. Les princes francs et musulmans se combattent, commercent et s'allient au gré de leurs intérêts."],
  maitresprov: ["Les maîtres de province", "avéré", "Dès le XIIe siècle, l'Ordre se divise en provinces : France, Angleterre, Aragon et Provence, Portugal, Italie... Chacune a son maître, qui rend des comptes et envoie des hommes et de l'argent en Orient."],
  dossier: ["Ce qu'on reprochera au Temple", "débattu", "Bien avant 1307, des clercs accusent l'Ordre d'avarice, d'orgueil et d'abus de ses privilèges. Le procès y ajoutera des crimes imaginaires. Dans le jeu, le dossier garde la trace de vos propres choix."],
});
PRENOMS.push("Gérard", "Thibaut", "Amaury", "Jacques", "Nicolas", "Enguerrand", "Gaucher", "Ansaldo");
Object.assign(TERRES, { });
