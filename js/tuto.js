// Les leçons : un guide posé sur les vrais écrans. La partie d'essai (S.demo) n'est jamais enregistrée.
// Une étape : t (texte), f (ce qu'il faut faire), c (cible), ok (c'est fait), av (avant), b (bouton), lib (tout est permis).
import * as M from "./moteur.js";
import * as C from "./carte.js";
import * as K from "./combat.js";
import * as G from "./guerre.js";
import * as X from "./proces.js";
import { essaiBataille as E, filtrerBataille, fermerBataille } from "./bataille.js";
import { ARMES } from "./donnees.js";
import { effet } from "./son.js";

let h; const $ = i => document.getElementById(i), S = () => h.S(), ui = () => h.ui(), etroit = () => innerWidth < 600, P = () => S().proces;
const file0 = () => S().file[0], vide = () => !S().file.length, onglet = k => h.A.onglet(k), bloc = (sel, cible) => () => [...document.querySelectorAll(sel)].map(e => e.closest(cible)).find(Boolean) || null;
const titre = t => () => [...document.querySelectorAll("#contenu h3")].find(e => e.textContent.startsWith(t))?.closest("section") || null, prenom = f => f.nom.split(/ de | d'| des | du /)[0];
const CHOIX = "#fenetre .choix, #fenetre .fort";

// ---------- leçon 1 : la première année ----------
const bases = {
  n: "Votre première année", d: "La carte, les ordres, l'or, une menace. On joue 1119 ensemble.", duree: "environ 8 minutes",
  etat: () => M.nouvelle(1119, 1119),
  pas: [
    { t: "Vous dirigez <b>l'Ordre du Temple</b>, pas un seul homme. Les Maîtres meurent, l'Ordre continue.\n\nOn joue ici la première année ensemble, sur les vrais écrans. Rien ne touche à votre partie.", b: "Commencer" },
    { c: "#fenetre .tete .puces", t: "Le jeu avance par <b>scènes</b>. L'étiquette dit si celle-ci est avérée, débattue, légendaire ou inventée." },
    { c: "#fenetre [data-a='choix:2']", t: "Sous chaque réponse, vous voyez ce qu'elle change : un gain en vert, une perte en rouge. Ici, il nous faut de l'argent.", f: "Touchez « Chercher d'abord de quoi vivre »", ok: vide },
    { c: "[data-a='dessein:route']", t: "Chaque Maître se donne un <b>dessein</b>. S'il est tenu, l'Ordre reçoit la récompense écrite dessous. Rien n'empêche de faire autre chose entre-temps.", f: "Touchez « Tenir la route des pèlerins »", ok: () => !S().desseinsChoix },
    { c: "prov:jer", t: "Voici la carte. <b>Un doigt</b> pour la déplacer, <b>deux doigts</b> pour zoomer.\n\nUn écu noir et blanc marque une maison du Temple. Vous n'en avez qu'une, à Jérusalem.", carte: 1 },
    { c: "#ressources button:nth-child(-n+2)", tous: 1, t: () => `Vous avez <b>deux trésors</b>. Celui d'Orient paie les hommes et les forteresses. Celui d'Occident se remplit en France. Entre les deux, il y a la mer.${etroit() ? "" : "\n\nLe petit chiffre dit ce que vous gagnez ou perdez à chaque saison."}` },
    { c: "#ressources button:nth-child(n+3)", tous: 1, t: "Ensuite : vos <b>chevaliers</b>, votre <b>prestige</b>, la <b>faveur du pape</b> et la <b>cohésion</b> de l'Ordre. Si la cohésion tombe à zéro, l'Ordre se déchire et la partie s'arrête.\n\nToucher une icône l'explique, à tout moment." },
    { c: "#ordres", t: "Ces écus rouges sont vos <b>ordres</b> : trois par saison. Quêter, fonder, secourir ou négocier coûte un ordre. Nommer un frère est gratuit." },
    { c: "[data-o=freres]", t: "L'argent est en France, mais personne n'y parle pour vous. Il faut y envoyer un frère.", f: "Touchez « Frères »", ok: () => ui().onglet === "freres" },
    { c: "[data-a='office:precepteur']", t: "Voici les charges de l'Ordre. Celle qui presse, c'est la France.", f: "Touchez « Précepteur de France »", ok: () => !!document.querySelector("#fenetre [data-a^='nommer:precepteur']") && !$("voile").hidden },
    { c: "#fenetre [data-a^='nommer:precepteur:f']", t: () => { const f = M.vivants(S()).filter(x => x.id !== S().maitre).sort((a, b) => M.val(b, "D") - M.val(a, "D"))[0]; return `Un frère a quatre qualités : guerre, gestion, parole et piété. Un précepteur vit de sa <b>parole</b>. La liste est triée, ${f.nom} arrive en tête.`; }, f: "Touchez le premier de la liste", ok: () => !!S().offices.precepteur },
    { c: "prov:jaf", av: () => C.cadrer(C.region("orient"), 1.12), t: "Il embarque et sera en France l'été prochain. En attendant, regardons l'Orient : les pèlerins débarquent à Jaffa, et la route est dangereuse.", f: "Touchez Jaffa sur la carte", ok: () => ui().prov === "jaf" },
    { c: bloc("[data-a='fonder:jaf']", "section"), t: "Pour fonder une maison, il faut être assez <b>bien accueilli</b>. Le trait sur la jauge marque le minimum. Au-dessous, le détail : votre réputation, le prince du lieu, les services rendus." },
    { c: "[data-a='fonder:jaf']", t: "Une maison coûte de l'or et un ordre. Trois chevaliers quitteront Jérusalem pour la tenir.", f: "Touchez « Fonder une maison fortifiée »", ok: () => !!S().prov.jaf.maison },
    { c: "#fin", t: "Les travaux prennent une saison. Il reste deux ordres, mais presque plus d'or. On a le droit de ne pas tout utiliser.", f: "Touchez « Finir le printemps »", ok: () => S().tour === 1 },
    { c: CHOIX, tous: 1, t: "Une saison passe et le monde bouge sans vous. Au nord, le prince d'Antioche vient de perdre son armée.\n\nAucune réponse n'est un piège. Elles ne mènent simplement pas au même Ordre.", f: "Choisissez comme vous le sentez", ok: vide },
    { c: "[data-a='region:occident']", t: () => `C'est l'été, et ${S().freres[S().offices.precepteur]?.nom || "votre précepteur"} est arrivé. Ces boutons vous emmènent d'un coup à l'autre bout de la carte.`, f: "Touchez « France »", ok: "clic" },
    { c: "prov:cha", t: "La Champagne est le pays d'Hugues de Payns. C'est là qu'on vous connaît le mieux.", f: "Touchez la Champagne", ok: () => ui().prov === "cha" },
    { c: "[data-a='quete:cha']", t: "<b>Quêter</b> rapporte de l'or et fait monter l'accueil. Revenir trop vite au même endroit rapporte deux fois moins.", f: "Touchez « Quêter et prêcher »", ok: () => S().prov.cha.quete === S().tour },
    { c: "prov:bou", t: () => `Une première commanderie coûtera ${M.coutMaison("cha", 1, S())} besants et vous en avez ${Math.floor(S().or.oc)}. Changeons de province pour ne pas lasser.`, f: "Touchez la Bourgogne, juste au sud", ok: () => ui().prov === "bou" },
    { c: "[data-a='quete:bou']", t: "Même geste, autre bourse.", f: "Touchez « Quêter et prêcher »", ok: () => S().prov.bou.quete === S().tour },
    { c: "prov:idf", t: "Encore un ordre. Le dernier de l'été ira à Paris.", f: "Touchez l'Île-de-France", ok: () => ui().prov === "idf" },
    { c: "[data-a='quete:idf']", t: "Le roi n'est pas votre ami, mais il laisse faire. Quêter améliore aussi un peu la relation avec le prince du lieu.", f: "Touchez « Quêter et prêcher »", ok: () => S().prov.idf.quete === S().tour },
    { c: "#fin", t: "Plus d'ordre : la saison est jouée.", f: "Touchez « Finir l'été »", ok: () => S().tour === 2 },
    { c: "#fenetre [data-a='choix:1'], #fenetre .fort", t: "Certaines scènes peuvent devenir des <b>combats</b>. On garde cela pour la leçon suivante.", f: "Touchez « Laisser faire le maréchal »", ok: vide },
    { c: "[data-a='fonder:cha']", av: () => { const s = S(), c = M.coutMaison("cha", 1, s); if (s.or.oc < c) { s.or.oc = c + 2; s.donLecon = 1; } h.selection("cha", true); }, t: () => `${S().donLecon ? "Pour la leçon, le comte de Champagne complète la somme. " : ""}Une <b>commanderie</b> rapporte de l'or et des recrues à chaque saison, sans rien vous demander. C'est le moteur du jeu.`, f: "Touchez « Fonder une commanderie »", ok: () => !!S().prov.cha.maison },
    { c: ".carte-m", av: () => { const s = S(); s.menaces = []; M.creerMenace(s, "fatimides", "jaf", "razzia", 32); onglet("conseil"); h.haut(); C.cadrer(C.region("orient"), 1.12); }, t: "Pendant ce temps, une <b>menace</b> : des cavaliers vont piller Jaffa. On compare leur force à celle de la défense, avec un avis honnête. Tout se règle à la fin de la saison." },
    { c: "[data-a^='secours:']", t: "Une razzia vole et repart. Une armée en marche, elle, vient prendre la ville. Dans les deux cas, vous pouvez envoyer des hommes.", f: "Touchez « Secourir »", ok: () => !$("voile").hidden && !!document.querySelector("#fenetre [data-k]") },
    { c: "#fenetre .corps", t: "Faites glisser la réglette de Jérusalem : la comparaison change en direct.\n\nQui part ne garde plus sa maison. Envoyez ce qu'il faut, pas tout le monde.", f: "Réglez, puis touchez « Envoyer »", ok: () => S().menaces.some(m => m.secours) },
    { c: "#fin", t: "Les hommes sont en route. Ils rentreront d'eux-mêmes après le combat.", f: "Touchez « Finir l'automne »", ok: () => S().tour === 3 },
    { c: "#fenetre .corps", t: "Les petits combats se règlent tout seuls et vous lisez le résultat. Pour les grands, on vous proposera de <b>prendre le commandement</b>.", f: "Lisez, puis touchez « Continuer »", ok: () => vide() || file0().type === "evt" },
    { c: CHOIX, tous: 1, si: () => !vide(), t: "Trois chemins différents : du prestige, un revenu, ou la faveur de l'Église. Demandez-vous ce qui vous manque le plus.", f: "Choisissez", ok: vide },
    { c: "[data-o=tresor]", t: "C'est l'hiver, et <b>la mer est fermée</b> : ni voyage, ni convoi, ni siège. En échange, personne ne vous attaque.", f: "Touchez « Trésor »", ok: () => ui().onglet === "tresor" && !ui().prov },
    { c: bloc("[data-a=passage]", "section"), t: "Au printemps, le <b>passage d'outre-mer</b> enverra l'or et les recrues de France vers l'Orient. Un ordre, un petit risque de naufrage, et une saison de mer.\n\nPlus tard, une Règle obtenue à Rome permettra des convois réguliers." },
    { c: "[data-o=conseil]", t: "Dernière chose, la plus utile.", f: "Touchez « Conseil »", ok: () => ui().onglet === "conseil" && !ui().prov },
    { c: titre("Le chapitre suggère"), t: "Quand vous ne savez plus quoi faire, regardez ici. Le chapitre propose jusqu'à trois idées, avec le bouton qui y mène.\n\nEn bas de chaque écran, un lien ouvre aussi la page du guide qui l'explique." },
    { t: "Vous connaissez maintenant la boucle du jeu : <b>quêter</b> en France, <b>fonder</b>, <b>faire passer</b> l'or et les hommes, <b>protéger</b> la route.\n\nLa partie court jusqu'en 1306, avec un bilan en 1152 et un autre en 1188. Elle ne s'arrête avant que si la cohésion tombe à zéro, ou s'il ne reste plus de chevaliers ou de maison.", b: "Terminer la leçon" },
  ],
};

// ---------- leçon 2 : le combat ----------
const TERRE = {
  sol: ["##''''##", "#''''''#", "''''''''", "''''''''", "#'''''''", "##''''''", "##''''''", "''''''''", "''''''''"],
  z: ["33222233", "32111123", "21111112", "21111112", "31111111", "43111111", "32111111", "21111111", "11111111"],
  obj: ["O......S", "........", ".......B", "........", "........", "R.......", "........", "........", "O......O"],
  zt: [[1, 6, 6, 8]], ze: [[1, 1, 6, 4]],
};
function champ(s) { // un petit combat réglé d'avance : chacun joue dans l'ordre où on l'explique
  const f = i => Object.values(s.freres)[i], u = (x, q, o) => ({ type: ARMES[x.arme].t, nom: x.nom, fid: x.id, G: M.val(x, "G"), P: M.val(x, "P"), traits: x.traits.filter(t => t !== "loyal"), niv: q, ...o });
  const B = K.creer({ main: TERRE, graine: 11, objectif: { t: "tous" }, plan: "ligne", liens: {}, info: { a: "lecon", lieu: "Une leçon d'escrime", musique: "bataille", but: "Vaincre tous les ennemis" },
    allies: [u(f(0), 3), u(f(1), 3), { type: "arba", niv: 2, nom: "Arbalétrier" }, u(f(7), 3), { type: "serg", niv: 2, nom: "Sergent" }],
    ennemis: [{ type: "bedo", niv: 1, dur: .72 }, { type: "fant", niv: 1, dur: .8 }, { type: "arch", niv: 1, dur: .7 }, { type: "bedo", niv: 1, dur: .72 }] });
  const pl = [[3, 7, 140], [5, 7, 132], [1, 7, 124], [4, 8, 92], [3, 8, 58], [2, 4, 40, 3], [5, 3, 108, 1], [2, 1, 100, 1], [6, 1, 116, 1]]; B.unites.forEach((x, i) => { [x.x, x.y, x.ct] = pl[i]; if (pl[i][3] != null) x.dir = pl[i][3]; x.fv = Math.max(x.fv, 2); });
  const ser = B.unites[4]; ser.pv = Math.round(ser.pvm * .45); s.bataille = { B, a: "lecon", test: true }; s.lecU = B.unites.map(x => x.id); return B;
}
const un = n => K.U(E.B, S().lecU[n]), actif = n => { const e = E.etat(); return E.B?.phase === "joue" && E.B.actif === S().lecU[n] && !e.occupe && e.resoudre; }, aJoue = n => { const u = un(n); return !E.B || E.B.fini || u.agi || E.B.actif !== u.id; };
const combat = {
  n: "Le combat", d: "Se déplacer, frapper au bon endroit, charger, tirer, soigner.", duree: "environ 6 minutes",
  etat: () => { const s = M.nouvelle(7, 1119); s.file = []; s.desseinsChoix = null; return s; }, lancer: s => h.combattre(champ(s)),
  pas: [
    { c: "#b-titre", si: () => true, attend: () => E.B && $("b-charge").hidden, t: "Un combat se joue tour par tour, sur des cases en relief. Votre <b>but</b> est toujours écrit en haut : ce n'est pas toujours de tuer tout le monde." },
    { c: "[data-b=commencer]", t: "Avant le premier coup, vous placez vos hommes : on touche un homme, puis une case dorée. Cette fois, ils sont déjà bien placés.", f: "Touchez « Commencer »", ok: () => E.B.phase === "joue" && actif(0) },
    { c: "#b-ordre", t: "Voici qui va jouer, dans l'ordre. Cercle blanc, c'est un des vôtres. Cercle rouge, un ennemi. Les plus rapides reviennent plus souvent." },
    { c: "case:2,5", t: "C'est à Hugues. En <b>bleu</b>, où il peut aller. En <b>rouge</b>, qui il peut frapper.\n\nUn pillard lui tourne le dos. Un coup dans le dos fait 45 % de dégâts en plus, de flanc 20 %.", f: "Touchez la case entourée, derrière lui", ok: () => (un(0).x === 2 && un(0).y === 5 && !E.etat().occupe) || aJoue(0) },
    { c: "case:2,4", t: "Il est au contact. On peut aussi frapper d'abord et bouger ensuite : l'ordre est libre.", f: "Touchez le pillard", ok: () => !!E.etat().visee || aJoue(0) },
    { c: "#b-bas", t: "Avant chaque coup, le jeu annonce tout : les dégâts, la chance de toucher, et pourquoi. « Mortel » veut dire qu'il tombera à coup sûr si le coup porte.", f: "Touchez « Frapper »", ok: () => aJoue(0) },
    { c: "[data-b='cap:charge']", attend: () => actif(1), t: "Geoffroy est à cheval. Sa <b>charge</b> part en ligne droite : plus l'élan est long, plus le choc est rude.\n\nLes losanges sont la <b>ferveur</b>. Une technique en dépense, chaque tour en rend un.", f: "Touchez « Charge »", ok: () => E.etat().mode === "cap:charge" || aJoue(1) },
    { c: "#b-bas", t: "Un seul ennemi est dans l'axe, il est déjà visé. Un relief trop raide, un arbre ou de l'eau couperaient la charge.", f: "Touchez « Frapper »", ok: () => aJoue(1) },
    { c: "case:1,5", attend: () => actif(2), t: "Voici un arbalétrier. <b>La hauteur</b> l'aide deux fois : chaque niveau ajoute des dégâts et de la précision. Et les tireurs portent plus loin.", f: "Faites-le monter sur la butte", ok: () => (un(2).x === 1 && un(2).y === 5 && !E.etat().occupe) || aJoue(2) },
    { c: "case:2,1", t: "D'ici, il voit leur archer. Un tireur frappe de loin, mais mal au contact : gardez-le derrière les autres.", f: "Touchez l'archer", ok: () => !!E.etat().visee || aJoue(2) },
    { c: "#b-bas", t: "Il est loin : c'est un peu moins sûr, mais la hauteur compense.", f: "Touchez « Frapper »", ok: () => aJoue(2) },
    { attend: () => E.B.fini || E.B.actif === null || K.U(E.B, E.B.actif)?.camp === "e" || actif(3), t: "À eux de jouer. Regardez où ils vont : ils cherchent vos flancs, eux aussi.", ok: () => actif(3) || !!E.B.fini, attente: 1 },
    { c: "[data-b='cap:soin']", t: "Gondemare est <b>infirmier</b>. Il se bat mal, mais il soigne à deux cases. Le sergent à côté de lui est mal en point.", f: "Touchez « Soigner »", ok: () => E.etat().mode === "cap:soin" || aJoue(3) },
    { c: () => E.etat().visee ? "#b-bas" : "case:3,8", t: () => E.etat().visee ? "Le sergent est choisi." : "Choisissez qui soigner.", f: () => E.etat().visee ? "Touchez « Confirmer »" : "Touchez le sergent", ok: () => aJoue(3) },
    { c: "[data-b=attendre]", attend: () => !E.etat().occupe, t: "Il a agi, mais il peut encore marcher. On s'arrête là.\n\nUn homme qui ne fait qu'une des deux choses rejoue un peu plus tôt.", f: "Touchez « Finir »", ok: () => E.etat().mode === "attente" || E.B.actif !== S().lecU[3] },
    { c: "[data-b=garder]", fleches: 1, t: "Dernier choix du tour : <b>où regarder</b>. Tournez toujours vos hommes vers le danger, pour ne pas offrir leur dos. Les flèches changent la direction.", f: "Touchez « Garder »", ok: () => E.B.actif !== S().lecU[3] },
    { c: "#b-menu", t: "En haut : <b>Auto</b> laisse le maréchal jouer à votre place, <b>Rapide</b> accélère, <b>Retraite</b> arrête le combat sans victoire.\n\nUn frère qui tombe affiche un compte à rebours. Un voisin peut le <b>relever</b> avant zéro." },
    { t: "À vous de finir. Toucher un ennemi montre ses forces et où il peut aller. Restez groupés, prenez-les de côté, et laissez l'infirmier derrière.", b: "Je termine le combat" },
    { lib: 1, muet: () => true, av: () => { E.B.info.facile = 1; E.B.coups = 0; }, t: "", ok: () => $("bataille").hidden && ui().ouverte === "scene" },
    { c: "#fenetre .corps", t: () => /perdu/.test($("fenetre").textContent) ? "Perdu, cela arrive. Vous pourrez refaire la leçon.\n\nDans une partie, un frère tombé peut être blessé, prisonnier ou tué. Une bataille perdue n'arrête pas le jeu." : "Le champ est à vous.\n\nDans une partie, chaque frère gagne de l'expérience et des souvenirs de ceux qui l'ont aidé. Un frère tombé peut être blessé, prisonnier ou tué.", b: "Terminer la leçon" },
  ],
};

// ---------- leçon 3 : princes, argent, siège ----------
const guerre = {
  n: "Princes, argent et siège", d: "1152 : parler à Nur ad-Din, prêter au roi, ouvrir une province, assiéger Ascalon.", duree: "environ 7 minutes",
  etat: () => M.nouvelle(5, 1152),
  pas: [
    { t: "Nous sommes en 1152. L'Ordre est riche et il a cinq ordres par saison. Voyons ce qui s'ouvre une fois les bases acquises.", b: "Commencer" },
    { c: "#fenetre [data-a='choix:0']", t: "Une réponse peut servir un projet. Le roi de Jérusalem rêve d'Ascalon : l'aider maintenant le fera venir avec nous.", f: "Touchez « Regarder d'abord vers Ascalon »", ok: vide },
    { c: "[data-a='dessein:ascalon']", t: "Et voilà le dessein qui va avec.", f: "Touchez « Faire tomber Ascalon »", ok: () => !S().desseinsChoix },
    { c: "[data-o=princes]", t: "En face, ce ne sont pas des chiffres, mais des hommes.", f: "Touchez « Princes »", ok: () => ui().onglet === "princes" },
    { c: "[data-a='prince:alep']", t: "Le nombre à droite est <b>l'estime</b> qu'il vous porte. Sa force décide de ce qu'il peut lancer contre vous.", f: "Touchez Nur ad-Din", ok: () => !$("voile").hidden && !!document.querySelector("[data-a='negocier:alep']") },
    { c: "[data-a='negocier:alep']", t: "Des <b>espions</b> révèlent ses projets. Une <b>trêve</b> l'arrête deux ans, s'il l'accepte. Rompre sa parole coûte cher, et tous l'apprennent.\n\nCommençons par un présent.", f: "Touchez « Envoyer un présent »", ok: () => S().flags.neg_alep === S().tour },
    { c: "#fenetre [data-a=ferme-f]", t: "Son estime a bougé. Plus elle est haute, plus une trêve a de chances. Les adversaires se souviennent de tout : captifs rendus, villes prises, paroles tenues.", f: "Refermez sa fiche", ok: () => $("voile").hidden },
    { c: "[data-a='prince:roi']", t: "Passons aux alliés. Le roi de France a toujours besoin d'argent, et vous en avez.", f: "Touchez le roi de France", ok: () => !!document.querySelector("#fenetre [data-a='pret:roi']") && !$("voile").hidden },
    { c: "[data-a='pret:roi']", t: "Un prince qui vous doit de l'or peut payer en <b>services</b> : des terres, des chevaliers, une lettre au pape, ou sa venue en Orient.", f: "Touchez « Lui prêter de l'or »", ok: () => !!document.querySelector("#g-chateau") && !$("voile").hidden },
    { c: "#fenetre .corps", t: "Choisissez la somme et le gage. « Sur parole » lui plaît mais risque gros. Un <b>gage</b> vous protège s'il ne paie pas. L'échéance est dans deux ans.", f: "Réglez, puis touchez « Signer »", ok: () => S().dettes.some(d => d.r === "roi") },
    { c: () => document.querySelector("#fenetre h3")?.closest("section"), t: "L'<b>emprise</b> monte avec la dette et ouvre ces services. Mais la <b>jalousie</b> monte aussi, surtout si vos coffres débordent. Trop haute, le roi se servira lui-même. En 1307, on s'en souviendra." },
    { c: "#fenetre [data-a=ferme-f]", t: "Dosez : quelques dettes utiles valent mieux qu'un roi étranglé.", f: "Refermez sa fiche", ok: () => $("voile").hidden },
    { c: "[data-o=tresor]", t: "Votre or d'Occident peut aussi ouvrir l'Europe.", f: "Touchez « Trésor »", ok: () => ui().onglet === "tresor" },
    { c: "[data-a='region_:italie']", t: "Quatre grandes provinces, qui s'ouvrent avec le temps. Chacune a son atout : l'argent anglais, la guerre d'Espagne, les navires d'Italie, les hommes de l'Empire.", f: "Touchez « Italie »", ok: () => !!document.querySelector("#fenetre [data-a='ouvrir:italie']") && !$("voile").hidden },
    { c: "[data-a='ouvrir:italie']", t: "Vous y envoyez un maître de province. Ensuite il agit seul : vous ne gérez pas chaque maison.", f: "Touchez « Y envoyer un frère »", ok: () => !!document.querySelector("#fenetre [data-a^='ouvrir2:italie']") && !$("voile").hidden },
    { c: "#fenetre .corps", t: "Les frères sans charge sont en haut de la liste. En Italie, la parole compte plus que l'épée.", f: "Choisissez un frère", ok: () => !!S().regions.italie },
    { c: "[data-a='region_:italie']", av: () => { onglet("tresor"); }, t: "La province est ouverte.", f: "Touchez de nouveau « Italie »", ok: () => !!document.querySelector("#fenetre [data-a^='consigne:italie']") && !$("voile").hidden },
    { c: bloc("[data-a^='consigne:italie']", "section"), t: "Une seule chose à lui dire : la <b>consigne</b>. Quêter envoie l'or, bâtir fonde des maisons, la troisième est propre au pays. Vous pouvez en changer quand vous voulez.", b: "Suivant", fin: () => h.fermer() },
    { c: "prov:asc", av: () => { h.fermer(); h.haut(); h.panneau(); C.cadrer(["jer", "jaf", "asc", "gaz", "heb"], 1.5); }, t: "Et maintenant, Ascalon. Il reste deux ordres : c'est le prix d'un siège.", f: "Touchez Ascalon sur la carte", ok: () => ui().prov === "asc" },
    { c: "[data-a='siege:asc']", t: "On n'assiège qu'une province voisine d'une terre amie, jamais en hiver, et une fois par an.", f: "Touchez « Assiéger Ascalon »", ok: () => !!document.querySelector("#m-b") && !$("voile").hidden },
    { c: "#fenetre .corps", t: () => `Chaque réglette retire des hommes à une maison. Le roi vient parce que sa relation atteint 30${S().rel.jerusalem >= 30 ? "" : " d'habitude"}, mais il voudra la ville.\n\nL'<b>assaut</b> se joue cette saison. Le <b>blocus</b> dure et coûte, mais il affaiblit les murs. Pour la leçon, gardez l'assaut.`, f: "Touchez « Lever l'ost »", ok: () => S().sieges.length > 0 },
    { c: "#fin", t: "Tout se jouera à la fin de la saison.", f: "Touchez « Finir le printemps »", ok: () => !vide() || S().tour > 132 },
    { c: "#fenetre .equipe", attend: () => file0()?.type === "prep" && !$("voile").hidden, t: "Vous pouvez prendre le commandement. D'abord, <b>qui y va</b> : cinq frères au plus, avec si possible un infirmier. Un frère qui tombe peut mourir." },
    { c: () => document.querySelector("#fenetre [data-a='plan:ligne']")?.closest(".bloc"), t: "Ensuite, <b>quel plan</b>. Certains demandent un chef hardi ou expérimenté, d'autres une doctrine. Un plan grisé dit ce qui lui manque." },
    { c: "[data-a=deleguer]", t: "Vous pouvez aussi laisser faire vos hommes : le résultat suit le rapport de force. Une bataille bien menée fait mieux que les chiffres.\n\nPour la leçon, restons sur la carte.", f: "Touchez « Laisser faire »", ok: () => file0()?.type !== "prep" },
    { c: "#fenetre .corps", si: () => !vide(), t: "Gagné ou perdu, l'histoire continue. Lisez ce que cela change.", f: "Répondez, jusqu'à revenir à la carte", tous: 1, ok: vide },
    { c: "[data-o=rome]", av: () => h.selection(null), t: "Un dernier écran, discret mais important.", f: "Touchez « Rome »", ok: () => ui().onglet === "rome" },
    { c: titre("Ce qu'on murmure"), t: "Certains de vos choix laissent une trace dans <b>le dossier du Temple</b>. Il pèse peu aujourd'hui. Mais si vous allez jusqu'au procès, on vous lira cette liste, avec les dates." },
    { t: "Vous savez jouer une grande partie.\n\nDans « Frères », l'onglet <b>Guerre</b> ouvre des doctrines et règle la difficulté des combats. L'onglet <b>Liens</b> offre une action gratuite par saison : pensez-y.", b: "Terminer la leçon" },
  ],
};

// ---------- leçon 4 : le procès ----------
const sauter = (f) => { const s = S(); s.file = []; h.fermer(); f(s); h.suite(); };
const proces = {
  n: "Le procès", d: "Les six jauges, le bruit, la nuit, les cellules, le concile.", duree: "environ 7 minutes",
  etat: () => X.depart(null, "chevalier", 1306),
  pas: [
    { t: "Novembre 1306. Dans onze mois, tous les Templiers de France seront arrêtés. Vous le savez, eux non.\n\nCe chapitre a ses propres règles : moins de batailles, plus de choix. Cette leçon en montre les grands moments, sans en raconter la fin.", b: "Commencer" },
    { c: CHOIX, tous: 1, t: "Chaque tour s'ouvre par une scène. Comme ailleurs, les effets sont écrits dessous.", f: "Choisissez comme vous le sentez", ok: vide },
    { c: "[data-r=p_bruit]", t: "La jauge à surveiller d'abord : <b>le bruit</b>. Tout ce que vous mettez à l'abri en fait. À 100, le roi comprend et frappe plus tôt. Il retombe un peu à chaque tour." },
    { c: "[data-r=p_roi]", t: "<b>La main du roi</b>. Elle monte presque toute seule. Vous ne la ferez pas reculer beaucoup : il faut construire autour." },
    { c: "[data-r=p_pape]", t: "<b>Le courage du pape</b>. Il fond à chaque tour, et c'est lui qui tranchera à la fin. Plaider auprès de lui le ranime." },
    { c: "[data-r=p_vent], [data-r=p_espoir]", tous: 1, t: "Puis <b>la rumeur</b>, ce qu'on croit de vous dans les rues, et <b>l'espoir des frères</b>, qui les aide à tenir en prison." },
    { c: "[data-a=p_or0]", t: () => `Vous avez trois ordres par tour. La tour de Paris contient ${P().or.paris} besants : tout ce qui y restera ira au roi. Ce que vous cachez paiera votre défense.`, f: "Touchez « Faire partir de l'or »", ok: () => !!document.querySelector("#p-n") && !$("voile").hidden },
    { c: "#fenetre .corps", t: "Une grosse somme fait plus de bruit. Choisissez un royaume dont <b>l'appui</b> est élevé : s'il vous lâche plus tard, l'or sera bloqué.", f: "Réglez, puis touchez « Charger les mules »", ok: () => X.ROYS.some(k => k !== "chypre" && P().R[k].or > 0) || P().R.chypre.or > 60 },
    { c: "[data-a=p_arch0]", t: "Vos archives seront vos <b>preuves</b>. Trois coffres, trois occasions.", f: "Touchez « Envoyer un coffre d'archives »", ok: () => !!document.querySelector("#fenetre [data-a^='p_arch:']") && !$("voile").hidden },
    { c: "#fenetre .corps", t: "Même question : qui les gardera vraiment ?", f: "Choisissez un royaume", ok: () => P().archives < 3 },
    { c: "[data-a=p_prep0]", t: "Envoyer un frère à l'étranger le sauve, et il travaillera pour vous là-bas. Prévenir un frère fait moins de bruit, et l'aidera à <b>tenir</b> devant les juges.", f: "Touchez « Prévenir un frère »", ok: () => !!document.querySelector("#fenetre [data-a^='p_preparer:']") && !$("voile").hidden },
    { c: "#fenetre .corps", t: "Le chiffre est sa <b>tenue</b> s'il était pris aujourd'hui. Elle dépend de sa piété, de son âge et de ce qu'il sait.", f: "Choisissez un frère", ok: () => Object.values(P().F).some(f => f.prep) },
    { c: "[data-o=princes]", t: "Les autres rois ne sont pas obligés d'obéir à celui de France.", f: "Touchez « Royaumes »", ok: () => ui().onglet === "princes" },
    { c: "#contenu .bloc", t: "Sept royaumes, sept <b>appuis</b>. Après l'arrestation, il faudra environ 48 pour qu'un roi protège les frères, 31 pour qu'il gagne du temps. À 55, vous pourrez y préparer un <b>refuge</b>, où l'Ordre vivrait sous un autre nom.\n\nToucher un royaume permet de parler à son prince." },
    { c: "[data-o=dossier]", t: "Et ce que vous rassemblez pour la défense ?", f: "Touchez « Dossier »", ok: () => ui().onglet === "dossier" },
    { c: "#contenu .bloc", t: "Ici s'accumulent vos <b>pièces</b> : archives sauvées, témoins, avis d'évêques. Chacune dit à quelle accusation elle répond. Tout servira au concile." },
    { t: "Il y a sept tours comme celui-ci. Un bon équilibre : un peu d'or, les archives, quelques frères clés, deux ou trois princes, et des espions.\n\nSautons à la dernière nuit.", b: "Aller au 12 octobre 1307", fin: () => sauter(s => { s.proces.indices = Math.max(s.proces.indices, 2); s.proces.bruit = 40; X.nuitCommence(s); }) },
    { c: "#fenetre .bougies", t: "Chaque bougie est une <b>heure</b> avant l'aube. Vous en avez trois, plus une par indice rapporté par vos espions, jusqu'à six ou sept. Tout ne tiendra pas : c'est le moment de choisir." },
    { c: "[data-a='p_h:veiller']", t: "De l'or, des coffres, des cavaliers, ou les hommes. Le nombre d'heures est à droite.", f: "Touchez « Réunir les frères à la chapelle »", ok: () => !!P().nuit?.fait.veiller },
    { c: "[data-a=p_aube]", t: "Plus bas, vous pouvez faire partir des frères un par un, ou même ouvrir la porte l'épée à la main : c'est un combat de nuit, inventé.\n\nPour la leçon, attendons l'aube.", f: "Touchez « Attendre l'aube »", ok: () => P().acte === 3 },
    { c: "#fenetre .fort", t: "Tout ce qui n'a pas été mis à l'abri est perdu.", f: "Touchez « Continuer »", ok: () => file0()?.type === "inter" },
    { c: "#fenetre .corps > div:first-child", t: "On interroge vos frères, l'un après l'autre. Sa <b>tenue</b> est ce qu'il peut encore supporter. Le trait montre ce que coûterait un « non »." },
    { c: "#fenetre .choix", t: "<b>Nier</b> coûte beaucoup, mais donne du courage aux autres. S'il casse, il avoue tout d'un coup. <b>Concéder un mot</b> coûte peu et laisse une trace. <b>Inventer</b> une énormité peut discréditer l'enquête, ou être percé à jour. <b>Tout avouer</b> le repose et vous affaiblit.\n\nUne bonne règle : nier tant que la jauge le permet, concéder ensuite.", f: "Répondez une fois, comme vous voulez", ok: () => (P().inter?.q || 0) > 0 },
    { t: "Vous ferez cela pour cinq hommes, avec deux ou trois mots cachés dans du pain pour redresser celui qui flanche.\n\nVient ensuite le long acte des <b>rois et du pape</b> : douze tours pour trouver des témoins, préparer un refuge, soutenir le pape, soulager les prisonniers. Votre or caché paie tout.\n\nSautons au concile.", b: "Aller à Vienne, 1311", fin: () => sauter(s => { const p = s.proces; p.pieces = { regle: 2, temoins: 2, comptes: 1, reforme: 2, denonciateur: 1, contradictions: 1 }; for (const k of X.ROYS) p.R[k].appui = Math.max(p.R[k].appui, 48); p.pape = 48; p.vent = 38; p.quand = "Octobre 1311"; X.concile(s); }) },
    { c: "#fenetre .accuse", t: "Cinq accusations, lues une par une. Chaque pièce <b>ne sert qu'une fois</b>. Les accusations suivantes sont annoncées : gardez vos meilleures pièces pour les plus fortes." },
    { c: "#fenetre .choix", t: "L'étiquette à droite dit si la pièce est forte, utile ou à côté. La meilleure réponse n'est pas toujours la première à jouer.", f: "Posez une pièce, ou taisez-vous", ok: () => (P().concile?.i || 0) > 0 },
    { c: "#fenetre .votes", t: "Les évêques votent par nations. L'appui des rois, la rumeur et vos réponses font bouger ces barres. La France restera contre vous." },
    { t: "Puis le roi arrive avec une armée, et vous proposez une issue au pape. Exiger le vote est le plus dur. L'union avec l'Hôpital demande un pape courageux, ou d'avoir accepté l'idée en 1307. Vivre hors de France demande un <b>refuge prêt</b>.\n\nN'essayez pas de tout sauver. Choisissez tôt ce que vous voulez garder.", b: "Terminer la leçon" },
  ],
};
export const LECONS = { bases, combat, guerre, proces };

// ---------- le guidage ----------
let L = null, idL = null, i = -1, pas = null, clic = false, tic = 0, bulle = null, trou = null, cle = "", defile = 0, prete = false, vuR = 0, imprevu = false, serre = false;
export const enCours = () => idL;
export const LUES = "non-nobis-lecons";
export const faites = () => { try { return JSON.parse(localStorage.getItem(LUES)) || {}; } catch { return {}; } };
const vaut = x => typeof x === "function" ? x() : x;
const surCarte = c => typeof c === "string" && /^(prov|case):/.test(c);
function elements(c) { c = vaut(c); if (!c || surCarte(c)) return []; if (c instanceof Element) return [c]; const l = [...document.querySelectorAll(c)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); return pas?.tous ? l : l.slice(0, 1); }
function zone() { // où est la cible, en pixels
  const c = vaut(pas.c); if (!c) return null; if (typeof c === "string" && c.startsWith("prov:")) { if (!$("voile").hidden) return null; const p = M.PROV[c.slice(5)], r = 34; return { x: C.X(p.v[0]) - r, y: C.Y(p.v[1]) - r, w: 2 * r, h: 2 * r, rond: 1 }; }
  if (typeof c === "string" && c.startsWith("case:")) { if (!E.B) return null; const [a, b] = c.slice(5).split(",").map(Number), [x, y] = E.ecran(a, b), r = Math.max(24, 88 * E.echelle()); return { x: x - r, y: y - r * .62, w: 2 * r, h: r * 1.24, rond: 1 }; }
  const l = elements(c); if (!l.length) return null; let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9]; for (const e of l) { const r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); }
  const boite = l[0].closest("#fenetre, #contenu, #ressources"); if (boite) { const b = boite.getBoundingClientRect(); const tient = y1 - y0 < b.height - 12, cache = tient ? y1 > b.bottom + 2 || y0 < b.top - 2 || x0 > b.right - 30 || x1 < b.left + 30 : y0 + 60 > b.bottom || y1 < b.top + 20; if (cache && performance.now() - defile > 900) { defile = performance.now(); l[0].scrollIntoView({ block: y1 - y0 > b.height ? "start" : "center", inline: "nearest" }); } x0 = Math.max(x0, b.left); x1 = Math.min(x1, b.right); y0 = Math.max(y0, b.top); y1 = Math.min(y1, b.bottom); if (y1 - y0 < 8 || x1 - x0 < 8) return null; }
  return { x: x0 - 5, y: y0 - 5, w: x1 - x0 + 10, h: y1 - y0 + 10 };
}
function placer(r) { // la bulle se met là où elle cache le moins
  const W = innerWidth, H = innerHeight, m = 10, T = $("bataille").hidden ? ($("haut").hidden ? 12 : $("haut").offsetHeight + 10) : $("b-haut").offsetHeight + 10; let best = null; const g = elements(pas.c)[0]?.closest("#fenetre, #outils, #onglets, #ressources, #b-bas")?.getBoundingClientRect(), autour = g && { x: g.left, y: g.top, w: g.width, h: g.height }; const larges = W < 600 ? [W - 2 * m] : [350, 300, 250];
  for (const w of larges) { bulle.style.width = w + "px"; const hh = bulle.offsetHeight, bas = H - hh - m, dr = W - w - m, cand = []; if (r) { const cy = Math.max(T, Math.min(bas, r.y + r.h / 2 - hh / 2)), cx = Math.max(m, Math.min(dr, r.x + r.w / 2 - w / 2)); cand.push([r.x - w - 14, cy, 0], [r.x + r.w + 14, cy, 1], [cx, r.y - hh - 14, 2], [cx, r.y + r.h + 14, 3], [m, T, 5], [dr, T, 5], [m, bas, 6], [dr, bas, 6]); } else { const pan = $("panneau").hidden || !$("bataille").hidden || !$("voile").hidden || W < 900 ? 0 : $("panneau").offsetWidth; cand.push(pas.attente ? [dr, T, 0] : [(W - pan - w) / 2, Math.max(T, (H - hh) / 2), 0]); }
    for (const [x, y, k] of cand) { const dehors = Math.max(0, m - x) + Math.max(0, x - dr) + Math.max(0, 6 - y) + Math.max(0, y - bas); const sur = q => q ? Math.max(0, Math.min(x + w, q.x + q.w) - Math.max(x, q.x)) * Math.max(0, Math.min(y + hh, q.y + q.h) - Math.max(y, q.y)) : 0, cout = dehors * 900 + sur(r) + sur(autour) * .06 + k * 40 + (350 - w) * 3; if (!best || cout < best[0]) best = [cout, Math.max(m, Math.min(dr, x)), Math.max(6, Math.min(bas, y)), w]; } }
  if (r && W < 900 && !$("voile").hidden && autour && best[0] > 9000) { serre = true; bulle.style.width = Math.min(W - 2 * m, 520) + "px"; $("voile").style.paddingBottom = bulle.offsetHeight + 2 * m + "px"; cle = ""; } // une grande fenêtre se resserre pour laisser voir son bas
  if (serre) { const w = Math.min(W - 2 * m, 520); bulle.style.width = w + "px"; $("voile").style.paddingBottom = bulle.offsetHeight + 2 * m + "px"; bulle.style.transform = `translate(${Math.round((W - w) / 2)}px,${H - bulle.offsetHeight - m}px)`; return; }
  bulle.style.width = best[3] + "px"; bulle.style.transform = `translate(${Math.round(best[1])}px,${Math.round(best[2])}px)`;
}
function peindre() {
  const f = imprevu ? "Répondez, la leçon reprend juste après" : vaut(pas.f), info = !pas.ok && !imprevu; bulle.innerHTML = `<div class="tu-haut"><span>${L.n}</span><b>${i + 1} sur ${L.pas.length}</b></div><div class="tu-txt">${h.lisse(imprevu ? "Un imprévu, comme il y en a dans toute partie." : vaut(pas.t)).split("\n\n").map(p => `<p>${p}</p>`).join("")}</div>${f ? `<p class="tu-faire">${h.lisse(f)}</p>` : ""}<div class="tu-bas"><button type="button" data-tu="quitter">Quitter la leçon</button>${info ? `<button type="button" class="fort" data-tu="suite">${pas.b || "Suivant"}</button>` : ""}</div>`;
}
function suivante() {
  pas?.fin?.(); do { i++; pas = L.pas[i]; } while (pas && pas.si && !pas.si()); if (!pas) return terminer(true); clic = false; prete = false; cle = ""; vuR = performance.now(); imprevu = false; bulle.hidden = trou.hidden = true; battre();
}
const desserrer = () => { serre = false; $("voile").style.paddingBottom = ""; };
function commencerPas() { prete = true; desserrer(); pas.av?.(); if (typeof vaut(pas.c) === "string" && vaut(pas.c).startsWith("prov:") && !C.visible(vaut(pas.c).slice(5))) C.montrer(vaut(pas.c).slice(5)); if (surCarte(vaut(pas.c)) && vaut(pas.c).startsWith("case:")) { const [x, y] = vaut(pas.c).slice(5).split(",").map(Number); E.centrer(x, y); } peindre(); cle = ""; }
function battre() { // dix fois par seconde : la cible a-t-elle bougé, l'étape est-elle faite ?
  if (!L) return; try {
    if (!prete) { if (pas.attend && !pas.attend()) return; commencerPas(); }
    if (pas.ok && (pas.ok === "clic" ? clic : pas.ok())) return suivante();
    const muet = !!pas.muet?.(), r = muet ? null : zone(); if (r || !pas.c || $("voile").hidden || ui().ouverte !== "scene") vuR = performance.now(); const im = performance.now() - vuR > 1200; if (im !== imprevu) { imprevu = im; cle = ""; bulle.dataset.t = ""; } const t = im ? "imprévu" : vaut(pas.t) + (vaut(pas.f) || ""); bulle.hidden = muet; if (muet) { trou.hidden = true; return; }
    const k = [r ? [r.x, r.y, r.w, r.h].map(v => Math.round(v / 3)).join() : "", innerWidth, innerHeight, t].join("|"); if (k === cle) return; if (t !== bulle.dataset.t) { peindre(); bulle.dataset.t = t; }
    cle = k; const carte = surCarte(vaut(pas.c)); trou.hidden = !r && !(pas.c == null && !pas.attente); trou.className = carte ? "rond" : !r ? "plein" : ""; if (r) Object.assign(trou.style, { transform: `translate(${Math.round(r.x)}px,${Math.round(r.y)}px)`, width: Math.round(r.w) + "px", height: Math.round(r.h) + "px" }); else Object.assign(trou.style, { transform: "none", width: "0", height: "0" });
    placer(r && carte && !$("bataille").hidden ? { ...r, x: r.x - 60, w: r.w + 120, y: r.y - 60, h: r.h + 120 } : r);
  } catch (e) { console.error("leçon", idL, i, e); }
}
function secouer() { bulle.classList.remove("non"); void bulle.offsetWidth; bulle.classList.add("non"); }
function permis(t) { if (bulle.contains(t) || pas.lib || imprevu && $("fenetre").contains(t)) return true; if (!pas.ok) return false; return elements(pas.c).some(e => e.contains(t)); }
addEventListener("click", e => { if (!L) return; const b = e.target.closest?.("[data-tu]"); if (b) { e.stopPropagation(); if (b.dataset.tu === "suite") suivante(); else terminer(false); return; } if (permis(e.target)) { clic = true; return; } e.stopPropagation(); e.preventDefault(); if (!["carte", "champ"].includes(e.target.id)) secouer(); }, true);
addEventListener("keydown", e => { if (L && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); } }, true);
export function touche(id) { if (!L || pas.lib) return true; if (pas.ok && vaut(pas.c) === "prov:" + id) return true; if (!pas.carte) secouer(); return false; } // une province touchée sur la carte
filtrerBataille((cs, u) => { if (!L || pas.lib || pas.fleches && !cs) return true; const c = vaut(pas.c); if (pas.ok && surCarte(c)) { const q = c.slice(5); if (cs?.join() === q || u && u.x + "," + u.y === q) return true; } secouer(); return false; });

export function brancher(outils) { h = outils; }
export function lancer(id) {
  if (!LECONS[id]) return; if (L) nettoyer(); L = LECONS[id]; idL = id; i = -1; pas = null; if (!bulle) { trou = document.createElement("div"); trou.id = "tu-trou"; bulle = document.createElement("section"); bulle.id = "tu-bulle"; bulle.setAttribute("role", "status"); bulle.setAttribute("aria-live", "polite"); document.body.append(trou, bulle); }
  const s = L.etat(); s.demo = 1; s.lecon = id; h.demarrer(s); L.lancer?.(S()); document.body.classList.add("lecon"); effet("parchemin"); tic = setInterval(battre, 100); suivante();
}
function nettoyer() { clearInterval(tic); desserrer(); L = null; pas = null; idL = null; if (bulle) bulle.hidden = trou.hidden = true; document.body.classList.remove("lecon"); if (!$("bataille").hidden) fermerBataille(); }
function terminer(ok) { const id = idL; if (ok) try { localStorage.setItem(LUES, JSON.stringify({ ...faites(), [id]: 1 })); } catch { } nettoyer(); h.apres(id, ok); }
export const essaiTuto = { get i() { return i; }, get pas() { return pas; }, get prete() { return prete; }, vaut, zone: () => pas && zone(), elements: () => elements(pas.c) };
