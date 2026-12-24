// Les grandes batailles : cartes dessinées à la main, règles propres, conséquences sur la partie.
// Le terrain est une évocation à l'échelle d'une poignée d'hommes, pas un relevé.
import * as M from "./moteur.js";
import { accuser } from "./dettes.js";
import { HISTORIQUES } from "./donnees.js";
import { BATAILLES4, SCENES4 } from "./historiques2.js";

const n = (type, k = 0, o = {}) => ({ type, dn: k, ...o }); // dn : écart de niveau avec les vôtres
export const BATAILLES = {
  ascalon: {
    titre: "La brèche d'Ascalon", date: "16 août 1153", an: 1153, codex: "ascalon", musique: "cornes", obj: { t: "garder", n: 8 }, rang: ["serg", "serg", "arba", "serg"], plans: ["ligne", "embuscade"],
    intro: "Le mur s'est ouvert à l'aube. Vous êtes dedans, l'armée est dehors. Tenez la brèche huit manches, sinon la ville se refermera sur vous.",
    carte: {
      sol: ["__==___==__", "__==___==__", "===========", "__==___==__", "__==___==__", "===========", "==,,,,,,,==", ",,,,,,,,,,,", "____,,,____", ",,,,,,,,,,,", ",,,.....,,,", ",,.......,,", ",,.......,,"],
      z: ["44004440044", "44004440044", "00000000000", "55003330055", "33003330033", "00000000000", "00000000000", "42001210024", "66662126666", "11101010111", "11000000011", "10000000001", "00000000000"],
      obj: ["...........", "...........", "J.........K", "...........", "...........", ".J.......J.", "K.........K", "...........", "N.N.D.D.N.N", "...........", "T........KT", "...........", "..........."],
      zt: [[3, 6, 7, 9]], ze: [[0, 0, 10, 4]], but: [5, 8], ban: "t", feu: [[2, 10], [2, 11], [1, 11]],
      evts: [{ m: 3, txt: "La garnison accourt des autres portes.", u: [n("fant"), n("arch"), n("ghul")], z: [[2, 0, 3, 2], [7, 0, 8, 2]], dir: 1 }, { m: 5, txt: "On crie dans toutes les rues.", u: [n("fant"), n("bedo"), n("ghul", 1)], z: [[2, 0, 3, 2], [7, 0, 8, 2]], dir: 1 }, { m: 7, txt: "Les habitants roulent des poutres vers la brèche.", u: [n("fant"), n("fant"), n("arch")], z: [[2, 0, 8, 2]], dir: 1 }],
    },
    ennemis: () => [n("fant"), n("fant"), n("arch"), n("bedo"), n("fant"), n("ghul"), n("arch")], heros: ["tramelay", "montbard"], r: "fatimides",
  },
  boqaa: {
    titre: "Le camp de la Bocquée", date: "Été 1163", an: 1163, codex: "boqaa", musique: "bataille", obj: { t: "chef" }, chef: "Nur ad-Din", but: "Abattre Nur ad-Din, ou le chasser de son camp", rang: ["cav", "serg", "tcop"], plans: ["ligne", "choc", "embuscade"],
    intro: "C'est l'heure de la sieste. Les gardes somnolent sous le Crac et Nur ad-Din est au milieu de ses tentes. S'il atteint la sortie du vallon, il vous échappe.",
    carte: {
      sol: ["''\"\"==\"\"'''", "'\"\"\"==\"\"\"''", "\"\"\"\"==\"\"\"\"'", "\"\"\"====\"\"\"\"", "\"\"==\"\"==\"\"\"", "\"\"=\"\"\"\"=\"\"\"", "\"\"=\"\"\"\"=\"\"\"", "\"\"==\"\"==\"\"\"", "'\"\"====\"\"\"'", "''\"\"==\"\"\"''", "''\"\"==\"\"'''", "#''\"==\"\"''#", "##''==''''#"],
      z: ["33210012233", "32100011223", "21000001122", "11000000112", "10000000011", "10000000001", "10000000001", "11000000011", "21100000112", "22110001122", "33211011223", "44322112234", "55433222345"],
      obj: ["...........", "S.........S", "..T.....T..", "...........", ".T..K....T.", "....J......", "...T....T..", ".........K.", "..T........", "........B..", "S..........", ".........R.", "R.........."],
      zt: [[2, 10, 8, 12]], ze: [[1, 2, 9, 8]], dort: 1,
      evts: [{ m: 3, txt: "Des trompes sonnent. Le camp s'éveille.", u: [n("turc"), n("fant"), n("ghul"), n("turc")], z: [[0, 3, 1, 6], [9, 3, 10, 6]] }],
    },
    ennemis: () => [n("fant"), n("fant"), n("arch"), n("ghul"), n("turc"), n("fant"), n("ghul", 1), n("arch"), n("ghul"), n("emir", 2, { chef: true, grand: 1, fixe: 1, x: 5, y: 5, nom: "Nur ad-Din", rival: "nur", peau: "nura", capas: ["taille", "cri", "ecu"], fuite: [4, 0] })], heros: ["lacy", "blanquefort", "stamand"], r: "alep",
  },
  montgisard: {
    titre: "Montgisard", date: "25 novembre 1177", an: 1177, codex: "montgisard", musique: "cornes", obj: { t: "chef" }, chef: "Saladin", but: "Abattre ou chasser Saladin", rang: ["cav", "cav", "serg"], plans: ["ligne", "choc", "embuscade"], roi: "Baudouin IV",
    intro: "Le roi a seize ans et ne peut plus tenir la bride. L'armée d'Égypte est éparpillée dans les ravins. Frappez droit sur Saladin avant que ses hommes ne reviennent.",
    carte: {
      sol: ["\"\"..,,,,..\"\"\"", "\"..,,,,,,..\"\"", "..,,,,,,,,..\"", "\",,,..,,,,,\"\"", "\"\",,..,,,,\"\"\"", "\"\"\",,,,,\"\"\"\"\"", "'\"\"\",,,\"\"\"\"''", "''\"\"\",\"\"\"\"'''", "'\"\"\"\"\"\"\"\"\"\"''", "\"\"\"\"\"\"\"\"\"\"\"\"'", "\"\"\"\"\"\"\"\"\"\"\"\"\"", "''\"\"\"\"\"\"\"\"\"''", "'''\"\"\"\"\"\"\"'''"],
      z: ["2211222211122", "2112333321112", "1112344321111", "1111233321100", "2100112211001", "3210001100112", "3321000001223", "4321100011234", "3221111111233", "2211111111122", "2222222222222", "3322222222233", "4433333333344"],
      obj: ["..T.......T..", ".......T.....", "...........K.", "..K..........", ".........H...", "O...........B", "...........O.", ".O...........", "..........B..", "B............", "............O", "O............", "............."],
      zt: [[2, 9, 10, 12]], ze: [[2, 0, 10, 4]],
      evts: [{ m: 3, txt: "Des fourrageurs reviennent au galop.", u: [n("turc"), n("bedo")], z: [[0, 2, 0, 6]], dir: 0 }, { m: 5, txt: "Une aile égyptienne sort du ravin.", u: [n("mame"), n("fant")], z: [[12, 2, 12, 6]], dir: 2 }, { m: 7, txt: "Encore des cavaliers à l'ouest.", u: [n("turc"), n("fant")], z: [[0, 2, 0, 7]], dir: 0 }],
    },
    ennemis: () => [n("fant"), n("arch"), n("mame"), n("fant"), n("ghul"), n("arch"), n("mame"), n("ghul"), n("emir", 2, { chef: true, grand: 1, fixe: 1, x: 6, y: 2, nom: "Saladin", rival: "saladin", peau: "sala", capas: ["taille", "ralliement", "ecu"], dur: 1.35 })], allies: () => [n("roi", 0, { nom: "Baudouin IV" }), n("hosp")], heros: ["stamand"], r: "ayyoub",
  },
  chastellet: {
    titre: "La mine du Chastellet", date: "29 août 1179", an: 1179, codex: "chastellet", musique: "cornes", obj: { t: "garder", n: 9 }, rang: ["arba", "serg", "arba", "serg"], plans: ["ligne", "embuscade"],
    intro: "Le mur n'est pas fini et les sapeurs creusent dessous. Le roi est à une journée de marche. Tenez la bannière neuf manches.",
    carte: {
      sol: ["___________", "___________", "___________", "__,,,,,,,__", "__,,,,,,,__", "___________", ",,,,,,,,,,,", "\"\"\",,,,,\"\"\"", "\"\"\"\"\"\"\"\"\"\"\"", "\"\"\"\"\"\"\"\"\"\"\"", "--\"\"\"\"\"\"\"--", "~---\"\"\"---~", "~~~-----~~~"],
      z: ["55533333555", "52211111225", "51111111115", "54211111245", "54211111245", "66556665566", "00000000000", "00000000000", "11000000011", "10000000001", "00000000000", "00000000000", "00000000000"],
      obj: ["N.........N", "...J...K...", "...........", "...........", "K.........K", "N.N..N..N.N", "...........", ".B.......B.", ".R.......R.", "...........", "X.........X", "...........", "..........."],
      zt: [[1, 1, 9, 5]], ze: [[1, 8, 9, 11]], but: [5, 1], ban: "t",
      evts: [{ m: 2, txt: "Les échelles touchent le mur.", cases: [[1, 6, { a: "echelle", ech: 1 }], [9, 6, { a: "echelle", ech: 1 }]] }, { m: 3, txt: "La mine a brûlé ses étais. Le mur s'effondre !", choc: 1, cases: [[4, 5, { z: 2, a: "decombres", s: "terre" }], [5, 5, { z: 1, a: null, s: "terre" }], [6, 5, { z: 2, a: "decombres", s: "terre" }], [5, 4, { z: 1, a: null }], [3, 6, { feu: 1 }], [7, 6, { feu: 1 }]] }, { m: 4, txt: "Une vague de ghulams monte vers la brèche.", u: [n("ghul"), n("ghul"), n("fant")], z: [[2, 9, 8, 11]], dir: 3 }, { m: 6, txt: "Le feu gagne les poutres.", cases: [[3, 3, { feu: 1 }], [7, 3, { feu: 1 }], [7, 4, { feu: 1 }]], u: [n("fant"), n("bedo"), n("ghul")], z: [[2, 9, 8, 11]], dir: 3 }],
    },
    ennemis: () => [n("fant"), n("arch"), n("fant"), n("ghul"), n("arch"), n("bedo"), n("emir", 1, { chef: true, nom: "Taqi ad-Din" })], heros: [], r: "ayyoub",
  },
  cresson: {
    titre: "La fontaine du Cresson", date: "1er mai 1187", an: 1187, codex: "cresson", musique: "bataille", obj: { t: "percer", n: 3 }, rang: ["cav", "cav", "hosp"], plans: ["ligne", "choc"],
    intro: "Ils sont des milliers autour des sources. Dans l'histoire, trois Templiers seulement s'échappent. Faites sortir au moins trois hommes par le col, au nord.",
    carte: {
      sol: ["##\"\"\"==\"\"\"\"##", "#\"\"\"\"==\"\"\"\"\"#", "\"\"\"\"==\"\"\"\"\"\"\"", "\"\"\"==\"\"\"\"\"\"\"\"", "\"\"\"==\"\"--\"\"\"\"", "\"\"\"\"==---\"\"\"\"", "\"\"\"\"\"==\"\"\"\"\"\"", "'\"\"\"\"==\"\"\"\"\"'", "'\"\"\"\"==\"\"\"\"''", "''\"\"\"==\"\"\"'''", "'''\"\"==\"\"''''"],
      z: ["6643222234466", "5432222223445", "4322221222344", "3322211122233", "3221110011223", "3221110001123", "3322111112233", "4332211122334", "4432211123344", "5443211234455", "6554322345566"],
      obj: ["R...........R", "..O.......O..", ".............", ".B........O..", "......X......", ".........X...", "..O.......B..", ".............", ".B.........O.", "R............", ".R.........R."],
      zt: [[4, 6, 9, 9]], ze: [[0, 3, 2, 8], [10, 3, 12, 8], [3, 1, 9, 3]], sorties: [[4, 0, 7, 0]],
      evts: [{ m: 3, txt: "D'autres escadrons ferment le vallon.", u: [n("turc"), n("mame")], z: [[1, 1, 11, 2]], dir: 1 }, { m: 5, txt: "La colline en est couverte.", u: [n("turc"), n("bedo"), n("turc")], z: [[0, 3, 0, 8], [12, 3, 12, 8]] }],
    },
    ennemis: () => [n("turc"), n("mame"), n("turc"), n("bedo"), n("mame"), n("turc"), n("bedo"), n("ghul"), n("turc")], heros: ["ridefort", "mailly"], r: "ayyoub",
  },
  hattin: {
    titre: "Les Cornes de Hattin", date: "4 juillet 1187", an: 1187, codex: "hattin", musique: "cornes", obj: { t: "banniere", garde: 1 }, but: "Prendre la bannière de Saladin et la tenir une manche", rang: ["serg", "cav", "hosp", "serg"], plans: ["ligne", "choc"], roi: "Guy de Lusignan",
    intro: "Pas une goutte d'eau depuis hier. L'herbe brûle, le lac brille au bas de la pente. Votre seule chance est la bannière jaune de Saladin. Chaque manche, la soif vous coûte de la vie.",
    carte: {
      sol: [",,,,,,,,,,--~", ",,,,,,,,,,,--", ",,,,,,,,,,,,-", "''',,,,,,''',", "'''''',''''''", "'''''''''''''", "'''''''''''''", "'''''''''''''", "''''',,,'''''", "'###,,,,,###'", "'###,,,,,###'", "'###,,,,,###'", "''##',,,'##''", "'''''',''''''", "'''''''''''''"],
      z: ["2222222211000", "2122333211100", "2112333211110", "1111222211111", "2111111111112", "2221111111222", "3222111112223", "3332222222333", "4443333333444", "5665444445665", "6776444446776", "5665444445665", "4553333333554", "3333222223333", "2222222222222"],
      obj: ["T....T....X..", "...K......X..", "..........J..", ".............", "B...........B", "...B.....B...", ".B.........B.", ".....B.......", "...........R.", ".............", ".R.........R.", "....M...M....", ".............", "B...........B", "............."],
      zt: [[4, 10, 8, 13]], ze: [[2, 1, 9, 6]], but: [5, 2], ban: "e", soif: 2, feu: [[4, 7], [7, 6], [10, 6], [2, 7]],
      evts: [{ m: 2, txt: "Le vent pousse le feu vers la pente.", cases: [[3, 7, { feu: 1 }], [8, 6, { feu: 1 }], [5, 8, { feu: 1 }]] }, { m: 3, txt: "Des archers à cheval prennent les Cornes à revers.", u: [n("turc"), n("turc")], z: [[0, 13, 12, 14]], dir: 3 }, { m: 5, txt: "La fumée vous brûle la gorge.", cases: [[6, 7, { feu: 1 }], [9, 7, { feu: 1 }], [4, 8, { feu: 1 }]], u: [n("fant"), n("bedo")], z: [[0, 4, 0, 8]], dir: 0 }],
    },
    ennemis: () => [n("fant"), n("ghul"), n("arch"), n("mame"), n("fant"), n("arch"), n("ghul"), n("fant"), n("mame"), n("emir", 2, { chef: true, grand: 1, fixe: 1, x: 5, y: 2, nom: "Saladin", rival: "saladin", peau: "sala", capas: ["taille", "ralliement", "ecu"], dur: 1.3 })], allies: () => [n("roi", -1, { nom: "Guy de Lusignan" })], heros: ["ridefort"], r: "ayyoub",
  },
  porte: {
    titre: "La nuit du Temple", date: "12 octobre 1307", an: 1307, invente: 1, codex: "p_treize", musique: "cornes", obj: { t: "percer", n: 4 }, but: "Faire sortir quatre hommes par la rue", rang: ["cav", "serg", "cav", "serg"], plans: ["ligne", "choc"],
    intro: "Dans l'histoire, personne n'a tiré l'épée. Ici, la porte s'ouvre avant l'aube. Dehors, il y a des torches dans la rue et des manteaux bleus. Quatre hommes au moins doivent atteindre le bout de la rue.",
    carte: {
      nuit: 1, torches: [[4, 4, 1.4], [8, 4, 1.4], [0, 3, .4], [12, 3, .4], [2, 0, .4], [10, 0, .4], [3, 9, 1]],
      sol: ["=============", "__=========__", "__=========__", "=============", "_____===_____", ",,,,,===,,,,,", "\"\",,,===,,,\"\"", "\"\",,,===,,,__", ",,,,,===,,,__", "____,===,,,,,", "____,===,,,\"\"", "____,===,,\"\"\""],
      z: ["0000000000000", "3300000000033", "4400000000044", "0000000000000", "4444500054444", "1100000000011", "1110000000111", "1110000000122", "1110000000122", "5551000000111", "5661000000111", "5661000000111"],
      obj: [".............", "............J", "............K", ".K...........", "N.N.N...N.N.N", ".............", "O...........O", "...H.........", ".........U...", "N..........K.", ".............", "............."],
      zt: [[4, 8, 9, 11]], ze: [[2, 0, 10, 3], [5, 5, 7, 5]], sorties: [[4, 0, 8, 0]],
      evts: [{ m: 2, txt: "On sonne la cloche de Saint-Martin.", u: [n("sroi"), n("aroi")], z: [[0, 0, 1, 0], [11, 0, 12, 0]], dir: 1 }, { m: 4, txt: "Des torches arrivent par le pont.", u: [n("sroi"), n("sroi"), n("croi")], z: [[0, 3, 1, 3], [11, 3, 12, 3], [0, 0, 1, 0]], dir: 1 }, { m: 6, txt: "Toute la rue est réveillée.", u: [n("sroi"), n("aroi"), n("croi")], z: [[0, 3, 1, 3], [11, 3, 12, 3], [0, 0, 1, 0]], dir: 1 }],
    },
    ennemis: () => [n("sroi"), n("sroi"), n("aroi"), n("sroi"), n("croi"), n("aroi"), n("sroi"), n("croi", 1, { nom: "Chevalier du guet" })], heros: ["p_molay", "p_caron", "p_villiers"], r: "fatimides",
  },
  miravet: {
    titre: "Miravet", date: "Automne 1308", an: 1308, codex: "p_aragon", musique: "cornes", obj: { t: "garder", n: 8 }, rang: ["arba", "serg", "arba", "serg"], plans: ["ligne", "embuscade"],
    intro: "Le château est sur son rocher, l'Èbre en bas, le roi d'Aragon en face. Les machines ont ouvert le mur au milieu. Tenez la bannière huit manches et il préférera discuter.",
    carte: {
      sol: ["_____________", "_____________", "___,,,,,,,___", "___,,,,,,,___", "__,,,,,,,,,__", "______,______", "#''''','''''#", "''''''''''''#", "'''\"''''''''#", "''\"\"\"\"''\"''''", "\"\"\"\"\"\"\"\"\"\"\"''", "--\"\"\"\"\"\"\"\"\"--", "~~-----~~~~~~"],
      z: ["7766666666677", "7444444444447", "7444444444447", "7444444444447", "6444444444446", "6766553556676", "5433333333345", "5432222222345", "4322111112234", "3221111111223", "2211000001122", "0011000001100", "0000000000000"],
      obj: ["N.N.N.N.N.N.N", ".............", "...J.....K...", ".............", "..K.......J..", "N.N.N.D.N.N.N", ".B.........B.", "R....B......R", "...........B.", "B............", "....R....B...", ".............", ".X..........."],
      zt: [[2, 1, 10, 4]], ze: [[2, 7, 10, 11]], but: [6, 1], ban: "t",
      evts: [{ m: 2, txt: "Les échelles sont dressées.", cases: [[3, 6, { a: "echelle", ech: 1 }], [9, 6, { a: "echelle", ech: 1 }]] }, { m: 3, txt: "Les machines du fleuve tirent encore.", choc: 1, cases: [[7, 5, { z: 4, a: "decombres", s: "terre" }], [5, 5, { z: 4, a: "decombres", s: "terre" }]], u: [n("arag"), n("arag")], z: [[2, 9, 10, 11]], dir: 3 }, { m: 5, txt: "Les almogavres montent en courant.", u: [n("arag"), n("arag"), n("carg")], z: [[2, 9, 10, 11]], dir: 3 }, { m: 7, txt: "Un dernier assaut avant la nuit.", u: [n("arag"), n("arba"), n("carg")], z: [[2, 9, 10, 11]], dir: 3 }],
    },
    ennemis: () => [n("arag"), n("arag"), n("arba"), n("arag"), n("carg"), n("arba"), n("carg", 1, { chef: true, nom: "Le lieutenant du roi" })], heros: ["p_saguardia"], r: "almoravides",
  },
};

{ const L = Object.entries(BATAILLES), k = L.findIndex(([, H]) => H.an > 1200); for (const c in BATAILLES) delete BATAILLES[c]; for (const [c, H] of [...L.slice(0, k), ...Object.entries(BATAILLES4), ...L.slice(k)]) BATAILLES[c] = H; }
// ---------- ce que ces combats changent dans la partie ----------
const rap = (S, titre, img, ton, txt, codex) => S.file.push({ type: "rapport", titre, img, ton, txt, codex });
const pris = (S, p, r) => { if (!M.ami(S.prov[p].r)) M.changerMain(S, p, r); }, tombe = (S, p, r) => { if (M.ami(S.prov[p].r)) M.changerMain(S, p, r); };
export const SCENES = {
  gue(S, ok) { if (ok) { M.appliquer(S, { prestige: 5, cohesion: 3, or: 12, route: 4 }); M.noter(S, "Première escorte réussie au gué du Jourdain.", "bon"); } else { M.appliquer(S, { prestige: -3 }); M.noter(S, "L'escorte du Jourdain tourne mal.", "mauvais"); } rap(S, ok ? "Les pèlerins ont passé" : "Le gué est perdu", "desert", ok ? "bon" : "mauvais", ok ? "Ils s'agenouillent dans l'eau brune et chantent. Un vieux Frison donne sa bourse aux frères. Les autres raconteront l'histoire." : "Les survivants rentrent à Jéricho en portant leurs morts. Il faudra revenir plus nombreux."); },
  ascalon(S, ok, o) {
    pris(S, "asc", "jerusalem"); S.prov.asc.rav = 2; if (ok) { M.appliquer(S, { prestige: 14, cohesion: 6, rel: { jerusalem: 16 }, or: o.x?.seuls ? 140 : 40 }); if (!S.prov.asc.maison) S.prov.asc.maison = { niv: 1, ch: 3, se: 6, cmd: null }; M.noter(S, "Ascalon est prise par la brèche que le Temple a tenue.", "bon"); rap(S, "Ascalon est prise", "tour", "bon", "L'armée s'est engouffrée derrière vos boucliers. Ce jour-là, personne n'ose parler de butin.\n\nDans l'histoire, les Templiers entrés les premiers sont tous morts dans la brèche. La ville s'est rendue quelques jours plus tard.", "ascalon"); }
    else { M.appliquer(S, { prestige: -3, cohesion: -6, ch: -8 }); M.noter(S, "La brèche d'Ascalon se referme sur les frères. La ville se rend trois jours plus tard.", "mauvais"); rap(S, "La brèche s'est refermée", "flamme", "mauvais", "On a pendu les corps aux créneaux. Le roi a failli lever le siège, puis il a donné un dernier assaut et la ville s'est rendue. C'est, à peu de chose près, ce qui s'est passé en 1153.", "ascalon"); }
  },
  boqaa(S, ok, o) { S.force.alep *= ok ? .78 : .95; if (ok) { M.appliquer(S, { prestige: 9, rel: { tripoli: 14 }, or: 70 }); M.noter(S, "Le camp de Nur ad-Din est pris sous le Crac.", "bon"); if (!o.chute) rap(S, "Le camp est à vous", "desert", "bon", "Nur ad-Din s'est enfui à moitié vêtu, sur un cheval encore entravé. Il jure de ne plus dormir sous un toit avant de s'être vengé.", "boqaa"); } else { M.appliquer(S, { prestige: -2 }); M.noter(S, "La surprise de la Bocquée échoue.", "mauvais"); } },
  montgisard(S, ok, o) { if (ok) { S.force.ayyoub *= .72; M.appliquer(S, { prestige: 16, cohesion: 8, faveur: 5, rel: { jerusalem: 20 } }); M.noter(S, "Victoire de Montgisard. Le roi lépreux et le Temple sauvent Jérusalem.", "bon"); if (!o.chute) rap(S, "Montgisard", "couronne", "bon", "Saladin a fui sur un chameau de course. Le roi, qu'on a dû porter pour descendre de cheval, pleure de joie. L'Orient respire pour un an.", "montgisard"); } else { M.appliquer(S, { prestige: -6, rel: { jerusalem: 4 } }); M.creerMenace(S, "ayyoub", M.ami(S.prov.jer.r) ? "jer" : "jaf", "campagne", S.force.ayyoub * 1.1); M.noter(S, "L'armée du roi est rejetée. La route de Jérusalem est ouverte.", "mauvais"); } },
  chastellet(S, ok) { if (ok) { S.force.ayyoub *= .85; M.appliquer(S, { prestige: 14, cohesion: 8, rel: { jerusalem: 12 } }); S.flags.chastellet = "tenu"; if (S.prov.gal.maison) S.prov.gal.maison.niv = 3; M.noter(S, "Le Chastellet a tenu.", "bon"); rap(S, "Le Chastellet a tenu", "tour", "bon", "Au soir du sixième jour, les bannières du roi sont apparues sur la crête. Dans l'histoire, il est arrivé trop tard : on voyait la fumée depuis Tibériade.", "chastellet"); } else { S.flags.chastellet = "perdu"; M.appliquer(S, { prestige: -8, cohesion: -6, ch: -10, se: -14 }); if (S.prov.gal.maison) { S.prov.gal.maison.niv = Math.max(1, S.prov.gal.maison.niv - 1); } M.noter(S, "Saladin prend et rase le Chastellet.", "mauvais"); rap(S, "Le Chastellet est rasé", "flamme", "mauvais", "Le commandeur s'est jeté dans les flammes plutôt que de se rendre. Saladin a fait démonter les murs pierre après pierre.", "chastellet"); } },
  cresson(S, ok) { if (ok) { M.appliquer(S, { prestige: 5, ch: -3 }); M.noter(S, "Les frères percent au Cresson.", "bon"); rap(S, "Sortis du vallon", "epees", "bon", "Vous avez laissé des morts près de la source, mais l'escadron existe encore. On racontera qu'un chevalier en blanc, seul au milieu d'eux, leur a semblé être saint Georges.", "cresson"); } else { M.appliquer(S, { prestige: -6, cohesion: -5, ch: -14, se: -10 }); M.noter(S, "Désastre à la fontaine du Cresson.", "mauvais"); rap(S, "La fontaine du Cresson", "flamme", "mauvais", "Il ne reste presque personne. L'ennemi repart avec des têtes au bout des lances et passe sous les murs de Tibériade.", "cresson"); } },
  hattin(S, ok, o) { ok ? victoireHattin(S, o) : desastre(S); },
  frontiere(S, ok, o) { ok ? o.prendre(S, o.x.p) : (M.appliquer(S, { prestige: -3 }), M.noter(S, "L'assaut échoue sur la frontière d'Espagne.", "mauvais")); if (S.regions?.iberie) S.regions.iberie.front = ok ? 25 : 40; },
};
function victoireHattin(S, o) { S.force.ayyoub *= .55; S.flags.hattin = "gagne"; M.appliquer(S, { prestige: 25, cohesion: 14, faveur: 14, rel: { jerusalem: 25 } }); M.noter(S, "Aux Cornes de Hattin, la bannière de Saladin tombe. L'histoire a changé de cours.", "bon"); rap(S, "La bannière est tombée", "couronne", "bon", `${o.chute ? "" : "Saladin a tourné bride au dernier instant. "}Les hommes ont couru jusqu'au lac et bu à plat ventre, en armure.\n\nDans l'histoire, l'armée du royaume est anéantie ce jour-là. Jérusalem tombe trois mois plus tard. Ici, la suite n'est écrite nulle part.`, "hattin"); }
export function desastre(S) {
  S.flags.hattin = "perdu"; M.appliquer(S, { prestige: -18, cohesion: -10, faveur: 6 }); accuser(S, "hattin"); S.force.ayyoub += 12; S.force.jerusalem = Math.max(12, S.force.jerusalem * .35); for (const i of M.maisons(S, M.estOr)) { const m = S.prov[i].maison; m.ch = Math.floor(m.ch * .4); m.se = Math.floor(m.se * .45); }
  const L = []; for (const [p, k] of [["gal", 1], ["nap", .95], ["acr", .92], ["jaf", .9], ["ces", .9], ["jeri", .95], ["heb", .95], ["sid", .85], ["bey", .85], ["asc", .8], ["gaz", .75], ["jer", .8], ["tyr", .12], ["mon", .3]]) { if (!M.ami(S.prov[p].r)) continue; const m = S.prov[p].maison, g = m ? M.valeur(m.ch, m.se) * [1, 1.2, 1.7, 2.4][m.niv] : 0; if (M.rnd(S) < k - Math.min(.55, g / 90)) { tombe(S, p, "ayyoub"); L.push(M.PROV[p].ville); } }
  M.noter(S, `Désastre de Hattin. Tombent : ${L.join(", ")}.`, "mauvais"); rap(S, "Les Cornes de Hattin", "flamme", "mauvais", `Le roi est pris, la Vraie Croix est perdue. Deux jours plus tard, les Templiers prisonniers sont décapités un par un devant les tentes.\n\nLes villes s'ouvrent les unes après les autres : ${L.join(", ") || "aucune, contre toute attente"}.${M.ami(S.prov.jer.r) ? "\n\nJérusalem, elle, tient encore." : ""}`, "hattin");
}
export const heros = b => b.heros.map(k => HISTORIQUES[k]);
Object.assign(SCENES, SCENES4);
