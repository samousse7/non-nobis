// Portraits et médaillons en SVG, dans l'esprit d'un vitrail : aplats de verre, plombs noirs.
import { PROV, posteDe } from "./moteur.js";
import { ROYAUMES } from "./donnees.js";
import { visage, colonne, habit, prince } from "./visages.js";
const N = "#0f0d16";
// un buste sur son médaillon de verre : l'habit d'abord, la tête ensuite, dans le même cadre
let nPor = 0;
function buste(nom, fond, mot, taille, couches, plombs) {
  const id = "v" + ++nPor, z = taille < 62 ? [22, 8, 212] : [4, 2, 248];
  return `<svg class="portrait" viewBox="0 0 100 100" width="${taille}" height="${taille}" role="img" aria-label="Portrait de ${nom}"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="46"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${fond}"/><g stroke="${N}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M0,0 H50 V24 L0,30Z" fill="#fff" opacity=".2" stroke="none"/><path d="${plombs}"/></g>${couches.map(([f, c, n]) => `<svg x="4" y="4" width="92" height="92" viewBox="${c * 256 + z[0]} ${z[1]} ${z[2]} ${z[2]}"><image href="img/v/${f}.webp" width="${256 * n}" height="256" preserveAspectRatio="none"/></svg>`).join("")}</g><circle cx="50" cy="50" r="47" fill="none" stroke="${N}" stroke-width="5"/>${mot}</svg>`;
}
export function portrait(S, f, taille = 56) { const v = visage(S, f), n = v.startsWith("p_") ? 2 : 3; return buste(f.nom, ROYAUMES[PROV[f.terre]?.r]?.c || "#8fc0ee", "", taille, [["h_" + habit(S, f), 0, 1], [v, colonne(S, f), n]], "M0,30 L38,50 L0,72 M100,30 L62,50 L100,72 M50,0 V24"); }
export function portraitRival(S, R, taille = 56) { return buste(R.n, ROYAUMES[R.r]?.c || "#a8445f", "", taille, [prince(S, R)], "M50,0 L100,50 L50,100 L0,50Z M50,18 L82,50 L50,82 L18,50Z"); }
export function portraitQ(cle, nom, taille = 56) { return buste(nom, "#b9c6e8", "", taille, [["q_" + cle.replace(/_$/, ""), 0, 1]], "M0,30 L38,50 L0,72 M100,30 L62,50 L100,72 M50,0 V24"); } // les personnages des récits
const MOTIFS = {
  epees: `<path d="M34,32 L80,82 L85,85 L83,79 L37,29Z M86,32 L40,82 L35,85 L37,79 L83,29Z" fill="#eef1f8"/><path d="M69,81 L81,69 M51,81 L39,69" stroke-width="7" stroke="#0f0d16"/><path d="M69,81 L81,69 M51,81 L39,69" stroke-width="3.4" stroke="#f2cf57"/>`,
  couronne: `<path d="M33,78 L30,42 L44,57 L52,36 L60,55 L68,36 L76,57 L90,42 L87,78Z" fill="#f2cf57"/><path d="M33,78 H87 V86 H33Z" fill="#c3122b"/><circle cx="60" cy="68" r="5" fill="#8fc0ee"/><circle cx="44" cy="70" r="3.5" fill="#5fb583"/><circle cx="76" cy="70" r="3.5" fill="#5fb583"/>`,
  nef: `<path d="M58,26 h4 v48 h-4z" fill="#a56b35"/><path d="M34,34 C48,40 72,40 86,34 C92,50 88,62 82,68 C70,62 50,62 38,68 C32,62 28,50 34,34Z" fill="#fff"/><path d="M57,40 h6 v8 h8 v6 h-8 v10 h-6 v-10 h-8 v-6 h8z" fill="#c3122b" stroke="none"/><path d="M26,68 L36,76 H84 L94,66 L88,86 C76,96 44,96 32,86Z" fill="#a56b35"/><path d="M22,94 q8,-6 16,0 t16,0 t16,0 t16,0 t12,0" fill="none" stroke="#fff" stroke-width="3"/>`,
  tour: `<path d="M38,92 V48 H82 V92Z" fill="#dfe3ee"/><path d="M32,48 V32 H42 V38 H50 V32 H70 V38 H78 V32 H88 V48Z" fill="#f3f5fb"/><path d="M53,92 V76 C53,66 67,66 67,76 V92Z" fill="#a56b35"/><path d="M58,54 h4 v10 h-4z" fill="#0f0d16"/><path d="M38,62 h10 M72,62 h10 M38,76 h8 M74,78 h8" stroke-width="2"/>`,
  livre: `<path d="M60,42 C50,32 34,34 28,38 V82 C36,78 50,78 60,86 C70,78 84,78 92,82 V38 C86,34 70,32 60,42Z" fill="#fff"/><path d="M60,42 V86" /><path d="M35,48 h16 M35,56 h16 M35,64 h12 M69,56 h16 M69,64 h16 M69,72 h10" stroke-width="2.4"/><path d="M69,42 h9 v9 h-9z" fill="#c3122b"/>`,
  clefs: `<path d="M42,34 a11,11 0 1 0 .1,0 M46,55 L78,88 M70,80 l7,-7 M62,72 l6,-6" fill="none" stroke-width="10"/><path d="M42,34 a11,11 0 1 0 .1,0 M46,55 L78,88 M70,80 l7,-7 M62,72 l6,-6" fill="none" stroke="#f2cf57" stroke-width="5"/><path d="M78,34 a11,11 0 1 0 .1,0 M74,55 L42,88 M50,80 l-7,-7 M58,72 l-6,-6" fill="none" stroke-width="10"/><path d="M78,34 a11,11 0 1 0 .1,0 M74,55 L42,88 M50,80 l-7,-7 M58,72 l-6,-6" fill="none" stroke="#eef1f8" stroke-width="5"/>`,
  coffre: `<path d="M30,58 C30,38 90,38 90,58Z" fill="#a56b35"/><path d="M30,58 H90 V86 H30Z" fill="#8a5426"/><path d="M42,43 V86 M78,43 V86" stroke="#f2cf57" stroke-width="5"/><path d="M53,54 h14 v14 h-14z" fill="#f2cf57"/><circle cx="60" cy="60" r="2.6" fill="#0f0d16"/><circle cx="84" cy="92" r="6" fill="#f2cf57"/><circle cx="72" cy="94" r="6" fill="#f2cf57"/>`,
  desert: `<circle cx="60" cy="46" r="14" fill="#f2cf57"/><path d="M14,80 C34,58 48,62 62,76 C76,62 92,62 108,78 V110 H14Z" fill="#e9a95b"/><path d="M14,92 C40,78 70,92 108,86 V110 H14Z" fill="#cf7f3f"/><path d="M52,96 C56,86 64,86 62,78" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 7"/>`,
  flamme: `<path d="M52,58 h16 v34 h-16z" fill="#fff"/><path d="M60,22 C74,38 72,50 60,54 C48,50 46,38 60,22Z" fill="#f2cf57"/><path d="M60,36 C66,43 65,49 60,51 C55,49 54,43 60,36Z" fill="#e0502f"/><path d="M42,92 h36" stroke-width="7"/><path d="M42,92 h36" stroke="#f2cf57" stroke-width="3"/>`,
  sceau: `<circle cx="60" cy="60" r="30" fill="#f3f5fb"/><path d="M34,70 C38,58 46,58 52,58 L72,56 C80,54 80,48 84,44 L90,50 L86,58 C84,66 80,68 76,70 L78,84 M72,72 V84 M44,72 L40,84 M50,72 V84" fill="#a56b35"/><path d="M46,58 C44,50 46,44 50,42 C54,44 55,50 54,58Z M58,57 C56,49 58,43 62,41 C66,43 67,49 66,57Z" fill="#fff"/><circle cx="50" cy="39" r="4.4" fill="#c4cbd9"/><circle cx="62" cy="38" r="4.4" fill="#c4cbd9"/><path d="M50,48 L84,34" stroke-width="2.4"/>`,
};
export function medaillon(m, ton = "") {
  const c = ton === "mauvais" ? ["#8c1526", "#5c1230", "#b32338", "#3b1030"] : ton === "bon" ? ["#1f4dab", "#c3122b", "#2a5cc0", "#a3101f"] : ["#1f4dab", "#173a86", "#2a5cc0", "#14306f"], q = [];
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, p = (r, t) => `${(60 + r * Math.cos(t)).toFixed(1)},${(60 + r * Math.sin(t)).toFixed(1)}`; q.push(`<path d="M${p(40, a)} L${p(56, a)} A56,56 0 0 1 ${p(56, b)} L${p(40, b)} A40,40 0 0 0 ${p(40, a)}Z" fill="${i % 2 ? c[1] : i % 4 ? "#f2cf57" : "#fff"}" stroke-width="2.4"/>`); }
  return `<svg class="medaillon" viewBox="0 0 120 120" aria-hidden="true"><g stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="60" r="57" fill="${c[3]}"/>${q.join("")}<circle cx="60" cy="60" r="41" fill="${c[0]}"/><path d="M60,19 L95,40 L95,80 L60,101 L25,80 L25,40Z" fill="${c[2]}" stroke-width="2"/><clipPath id="mm"><circle cx="60" cy="60" r="39.5"/></clipPath><g clip-path="url(#mm)">${MOTIFS[m] || MOTIFS.sceau}</g><path d="M30,34 A40,40 0 0 1 60,21" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="60" cy="60" r="57" fill="none" stroke-width="5"/></g></svg>`;
}
const I = {
  or: `<circle cx="12" cy="12" r="8.5" fill="#f2cf57"/><path d="M12,7 v10 M8.5,9.5 h7"/>`,
  ch: `<path d="M5,20 V12 C5,5 9,3 12,2.5 C15,3 19,5 19,12 V20 H14.5 V13 H9.5 V20Z" fill="#dfe3ee"/><path d="M12,3 V13"/>`,
  se: `<path d="M12,2 L15,8 L12,10 L9,8Z" fill="#dfe3ee"/><path d="M12,10 V22"/>`,
  prestige: `<path d="M12,2.5 L14.7,9 L21.5,9.5 L16.3,14 L18,20.8 L12,17 L6,20.8 L7.7,14 L2.5,9.5 L9.3,9Z" fill="#f2cf57"/>`,
  faveur: `<circle cx="8" cy="7" r="4" fill="#f2cf57"/><path d="M11,10 L20,20 M17,17 l3,-2.5 M14,13.5 l2.6,-2.2"/>`,
  cohesion: `<circle cx="9" cy="12" r="5.5" fill="#fff" fill-opacity=".5"/><circle cx="15" cy="12" r="5.5" fill="#fff" fill-opacity=".5"/>`,
  conseil: `<path d="M4,9 h16 v3 h-16z" fill="#dfe3ee"/><path d="M6,12 v8 M18,12 v8 M8,6 a2,2 0 1 0 .1,0 M16,6 a2,2 0 1 0 .1,0"/>`,
  freres: `<circle cx="12" cy="7.5" r="4" fill="#dfe3ee"/><path d="M4,21 C4,14 20,14 20,21Z" fill="#dfe3ee"/>`,
  son: `<path d="M4,9.5 h4 l5,-4.5 v14 l-5,-4.5 h-4z" fill="#dfe3ee"/><path d="M16,9 c1.6,1.8 1.6,4.2 0,6 M18.6,6.4 c3,3.2 3,8 0,11.2"/>`,
  princes: `<path d="M4,18 L3,7 L8.5,12 L12,5 L15.5,12 L21,7 L20,18Z" fill="#f2cf57"/>`,
  dossier: `<path d="M5,3 h10 l4,4 v14 h-14z" fill="#fff"/><path d="M8.5,9 h7 M8.5,13 h7"/><circle cx="16" cy="18.5" r="3" fill="#c3122b"/>`,
  codex: `<path d="M12,6 C9,3.5 5,4 3,5 V19 C6,17.5 9,17.5 12,20 C15,17.5 18,17.5 21,19 V5 C19,4 15,3.5 12,6Z M12,6 V20" fill="#fff"/>`,
  menu: `<path d="M4,7 h16 M4,12 h16 M4,17 h16"/>`, retour: `<path d="M14,5 L7,12 L14,19"/>`, x: `<path d="M6,6 L18,18 M18,6 L6,18"/>`, oeil: `<path d="M3,12 C7,5 17,5 21,12 C17,19 7,19 3,12Z" fill="#fff"/><circle cx="12" cy="12" r="3" fill="currentColor"/>`, route: `<path d="M12,3 L21,19 H3Z" fill="#f2cf57"/><path d="M12,9 v5 M12,16.5 v.5"/>`,
};
export const icone = (n, t = 22) => `<svg class="ico" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${I[n] || ""}</svg>`;
