// Carte tactile, dessinée comme un vitrail : verre coloré, plombs noirs, mer bleue de Chartres.
import { ROYAUMES } from "./donnees.js";
import { CARTE, PROV, estOr, estOc, estEu, ouvert, ami, accueil, nomRoyaume } from "./moteur.js";
import { REGDE, REGIONS } from "./provinces.js";
import { figureP } from "./proces.js";
const clair = id => S.proces || estOr(id) || estOc(id) || !!S.regions?.[REGDE[id]]; // les provinces lointaines s'éclairent quand l'Ordre s'y installe

const cv = document.getElementById("carte"), ctx = cv.getContext("2d", { alpha: false });
let S = null, W = 0, H = 0, D = 1, mode = "royaumes", choisi = null, surTap = () => {}, sale = true;
export const vue = { x: 0, y: 0, s: .03 };
const calme = matchMedia("(prefers-reduced-motion:reduce)");
const F = {}; let cotes, internes, royales = null, relief, fleuves = [], marges = { d: 0, b: 0, h: 0 };
const LIM = { min: .02, max: .5 };

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mele = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`; };
const NUIT = "#10203f", MER = "#1b459f";

function polyligne(a) { const r = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; r.push(x, y); } return r; }
export function preparer() {
  const A = CARTE.arcs.map(polyligne); CARTE.A = A; const trace = (p, a, saut) => { const l = a >= 0 ? A[a] : A[~a], n = l.length; if (a >= 0) for (let i = saut ? 2 : 0; i < n; i += 2) i || saut ? p.lineTo(l[i], l[i + 1]) : p.moveTo(l[0], l[1]); else for (let i = n - (saut ? 4 : 2); i >= 0; i -= 2) i === n - 2 && !saut ? p.moveTo(l[i], l[i + 1]) : p.lineTo(l[i], l[i + 1]); };
  for (const id in CARTE.formes) { const p = new Path2D(); let b = [1e9, 1e9, -1e9, -1e9]; for (const poly of CARTE.formes[id]) for (const an of poly) { an.forEach((a, k) => trace(p, a, k > 0)); p.closePath(); for (const a of an) { const l = A[a >= 0 ? a : ~a]; for (let i = 0; i < l.length; i += 2) { if (l[i] < b[0]) b[0] = l[i]; if (l[i] > b[2]) b[2] = l[i]; if (l[i + 1] < b[1]) b[1] = l[i + 1]; if (l[i + 1] > b[3]) b[3] = l[i + 1]; } } }
    F[id] = { p, b }; const P = PROV[id]; if (P) { const g = ctx.createRadialGradient(P.c[0], P.c[1], 0, P.c[0], P.c[1], Math.max(P.rad * 2.4, 60)); g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(.45, "rgba(255,255,255,.06)"); g.addColorStop(1, "rgba(10,8,30,.3)"); F[id].g = g; } }
  cotes = new Path2D(); for (const a of CARTE.cotes) trace(cotes, +a, false); internes = new Path2D(); for (const a in CARTE.faces) trace(internes, +a, false);
  relief = new Path2D(); for (const [x, y, t] of CARTE.relief) { relief.moveTo(x - t, y); relief.lineTo(x - t * .12, y - t * 1.15); relief.lineTo(x + t * .2, y - t * .75); relief.lineTo(x + t * .42, y - t * .95); relief.lineTo(x + t, y); relief.moveTo(x - t * .12, y - t * 1.15); relief.lineTo(x - t * .02, y - t * .5); relief.lineTo(x - t * .3, y - t * .1); }
  fleuves = CARTE.fleuves.map(([r, l]) => { const q = polyligne(l), p = new Path2D(); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); return { r, p }; });
  motifs();
}
let mMer, mVerre;
function motifs() { // carreaux en losange pour la mer, stries pour le verre
  const c = document.createElement("canvas"); c.width = 288; c.height = 480; const g = c.getContext("2d"), w = 72, h = 120, T = ["#1b459f", "#1f4dab", "#183c8d", "#2454b3", "#1a4298"]; g.fillStyle = MER; g.fillRect(0, 0, 288, 480); let k = 7;
  for (let j = -1; j < 9; j++) for (let i = -1; i < 5; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * h / 2; k = (((i + 4) % 4) * 7 + ((j + 8) % 8) * 11) % 5; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w / 2, y + h); g.lineTo(x, y + h / 2); g.closePath(); g.fillStyle = T[k]; g.fill(); g.strokeStyle = "rgba(6,12,40,.55)"; g.lineWidth = 1.6; g.stroke(); }
  mMer = ctx.createPattern(c, "repeat");
  const v = document.createElement("canvas"); v.width = v.height = 256; const q = v.getContext("2d"); let r = 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 220; i++) { q.fillStyle = `rgba(${R() < .5 ? "255,255,255" : "0,0,20"},${R() * .03})`; q.save(); q.translate(R() * 256, R() * 256); q.rotate(-.5 + R() * .5); q.fillRect(-90, 0, 40 + R() * 120, 1 + R() * 5); q.restore(); } for (let i = 0; i < 130; i++) { q.beginPath(); q.arc(R() * 256, R() * 256, .6 + R() * 1.5, 0, 7); q.fillStyle = `rgba(255,255,255,${.04 + R() * .1})`; q.fill(); } mVerre = ctx.createPattern(v, "repeat");
}
export function royaumesChanges() { royales = null; etiqR = null; sale = true; }
function traceRoyales() { royales = new Path2D(); const A = CARTE.A; for (const a in CARTE.faces) { const [p, q] = CARTE.faces[a]; if ((S.prov[p]?.r || "_") !== (S.prov[q]?.r || "_")) { const l = A[a]; royales.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) royales.lineTo(l[i], l[i + 1]); } } }
let etiqR = null;
function etiquettesRoyaumes() { const G = {}; for (const id in S.prov) { const r = S.prov[id].r, P = PROV[id], a = P.aire; const g = G[r] ||= { x: 0, y: 0, a: 0, big: null }; g.x += P.c[0] * a; g.y += P.c[1] * a; g.a += a; if (!g.big || P.aire > PROV[g.big].aire) g.big = id; } etiqR = Object.entries(G).map(([r, g]) => { let x = g.x / g.a, y = g.y / g.a, best = null, bd = 1e18; for (const id in S.prov) if (S.prov[id].r === r) { const P = PROV[id], d = (P.c[0] - x) ** 2 + (P.c[1] - y) ** 2 - P.rad * P.rad * 3; if (d < bd) { bd = d; best = P; } } return { r, n: ["nur", "zengi", "saladin", "baybars"].includes(S.tetes?.[r]?.id) ? { nur: "Nur ad-Din", zengi: "Zengi", saladin: "Saladin", baybars: "Baybars" }[S.tetes[r].id] : nomRoyaume(S, r), x: best.c[0], y: best.c[1], t: Math.sqrt(g.a), o: Object.keys(S.prov).some(i => S.prov[i].r === r && clair(i)) }; }).sort((a, b) => (b.o - a.o) || b.t - a.t); }

function couleur(id) {
  const p = S.prov[id]; if (!p) return "#0d1a36"; const c = ROYAUMES[p.r]?.c || "#777777"; if (p.r === "temple") return "#ffffff"; if (!clair(id)) return mode === "royaumes" ? mele(c, NUIT, ouvert(id) ? .4 : .55) : "#182a4f"; if (S.proces) return c; if (estEu(id)) return p.maison && mode === "temple" ? "#ffffff" : mode === "royaumes" ? c : "#2b3357";
  if (mode === "temple") { if (p.maison) return "#ffffff"; const a = accueil(S, id).v, s = estOc(id) ? 34 : 12; if (!ami(p.r) && estOr(id)) return "#2b3357"; return a >= s ? mele("#f2cf57", "#ffe9a8", Math.min(1, (a - s) / 40)) : mele("#4a5f96", "#c9b26b", Math.max(0, a / s) * .75); }
  if (mode === "danger") { if (!estOr(id) || !ami(p.r)) return "#2b3357"; const v = p.inf; return v < 50 ? mele("#3f9d6d", "#f0cf5a", v / 50) : mele("#f0cf5a", "#cf2c3c", (v - 50) / 46); }
  return c;
}
// ---------- l'autre fond : le relief, tiré de Blender (blender/carte_monde.py) ----------
const RELIEF = [["monde", 0, 0, 38320, 26960, 0], ["occident", 600, 3100, 15000, 14600, .034], ["orient", 26000, 15500, 11000, 10400, .034]]; let fondC = "vitrail", IM = {};
export const fond = () => fondC;
export function changerFond(k) { fondC = k; try { localStorage.setItem("non-nobis-fond", k); } catch { } if (k === "relief") chargerRelief(); else IM = {}; sale = true; vCopie = null; netOk = false; }
function chargerRelief() { for (const [n] of RELIEF) if (!IM[n]) { const i = IM[n] = new Image(); i.src = `img/s/relief_${n}.webp`; const ok = () => { i.pret = i.naturalWidth > 0; sale = true; }; i.decode ? i.decode().then(ok, () => { i.onload = ok; if (i.complete) ok(); }) : i.onload = ok; } }
const enRelief = () => fondC === "relief" && IM.monde?.pret;
function dessinerRelief(vis, k, s, x0, y0, x1, y1) {
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.fillStyle = "#1c5c8c"; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = "high"; ctx.setTransform(k * s, 0, 0, k * s, -vue.x * s * k, -vue.y * s * k);
  for (const [n, x, y, l, h, m] of RELIEF) if (IM[n]?.pret && s >= m && x < x1 && x + l > x0 && y < y1 && y + h > y0) { ctx.globalAlpha = m ? Math.min(1, (s - m) / .012 + .05) : 1; ctx.drawImage(IM[n], x, y, l, h); } ctx.globalAlpha = 1;
  const a = Math.max(.24, Math.min(.44, .5 - (s - .03) * 2.6)); for (const id of vis) { const p = S.prov[id]; if (!p) { ctx.fillStyle = "rgba(20,26,48,.18)"; ctx.fill(F[id].p); continue; } const c = ROYAUMES[p.r]?.c || "#777777"; if (mode === "royaumes" || S.proces) { ctx.globalAlpha = p.r === "temple" ? .5 : clair(id) ? (estOr(id) && ami(p.r) ? Math.min(.5, a + .14) : a) : a * .72; ctx.fillStyle = p.r === "temple" ? "#ffffff" : c; } else { const q = couleur(id), nuit = q === "#2b3357" || q === "#182a4f"; ctx.globalAlpha = nuit ? .42 : .56; ctx.fillStyle = nuit ? "#141c3a" : q; } ctx.fill(F[id].p); if (p.rav > 0 && ouvert(id)) { ctx.globalAlpha = .42; ctx.fillStyle = "#4a0a12"; ctx.fill(F[id].p); } } ctx.globalAlpha = 1;
  if (!royales) traceRoyales(); const pl = Math.min(1.5, Math.max(.7, s / .05)); if (s > .045) { ctx.setLineDash([5 / s, 4 / s]); ctx.strokeStyle = "rgba(30,22,14,.5)"; ctx.lineWidth = 1.1 * pl / s; ctx.stroke(internes); ctx.setLineDash([]); } ctx.strokeStyle = "rgba(18,12,10,.85)"; ctx.lineWidth = 3.4 * pl / s; ctx.stroke(royales); ctx.strokeStyle = "rgba(255,246,222,.9)"; ctx.lineWidth = 1.2 * pl / s; ctx.stroke(royales);
}
const lum = c => { const m = c.startsWith("#") ? hex(c) : c.match(/\d+/g).map(Number); return (m[0] * .3 + m[1] * .59 + m[2] * .11) / 255; };
export const X = x => (x - vue.x) * vue.s, Y = y => (y - vue.y) * vue.s;

export function dessiner(t = 0) {
  if (!S || !W) return; const s = vue.s, k = D; ctx.setTransform(k, 0, 0, k, 0, 0);
  const z = s / Math.pow(2, Math.round(Math.log2(s / .05))) / .05 * .8; ctx.save(); ctx.translate(-vue.x * s, -vue.y * s); ctx.scale(z, z); ctx.fillStyle = mMer; ctx.fillRect(vue.x * s / z, vue.y * s / z, W / z, H / z); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "rgba(120,170,255,.16)"); g.addColorStop(.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(3,6,30,.45)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const x0 = vue.x, y0 = vue.y, x1 = x0 + W / s, y1 = y0 + H / s, vis = []; ctx.setTransform(k * s, 0, 0, k * s, -vue.x * s * k, -vue.y * s * k); ctx.lineJoin = "round"; ctx.lineCap = "round"; const R3 = enRelief(); if (R3) { for (const id in F) { const b = F[id].b; if (!(b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y1)) vis.push(id); } dessinerRelief(vis, k, s, x0, y0, x1, y1); }
  if (!R3) for (const id in F) { const b = F[id].b; if (b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y1) continue; vis.push(id); const c = couleur(id); ctx.fillStyle = c; ctx.fill(F[id].p); if (F[id].g && (clair(id) || mode === "royaumes")) { ctx.globalAlpha = clair(id) ? 1 : .5; ctx.fillStyle = F[id].g; ctx.fill(F[id].p); ctx.globalAlpha = 1; } if (S.prov[id]?.rav > 0 && ouvert(id)) { ctx.fillStyle = "rgba(60,8,16,.42)"; ctx.fill(F[id].p); } }
  if (!R3) { ctx.strokeStyle = "rgba(20,18,40,.33)"; ctx.lineWidth = Math.max(9, 1.1 / s); ctx.stroke(relief); }
  if (!R3) for (const f of fleuves) { if (f.r > 6 && s < .05) continue; ctx.strokeStyle = "rgba(20,30,80,.55)"; ctx.lineWidth = 3.2 / s; ctx.stroke(f.p); ctx.strokeStyle = "#7db4f0"; ctx.lineWidth = 1.5 / s; ctx.stroke(f.p); }
  if (!royales) traceRoyales(); const pl = Math.min(1.5, Math.max(.7, s / .05)); if (!R3) { ctx.strokeStyle = "rgba(10,9,18,.72)"; ctx.lineWidth = 1.2 * pl / s; ctx.stroke(internes); ctx.strokeStyle = "#0b0a12"; ctx.lineWidth = 3.6 * pl / s; ctx.stroke(royales); ctx.strokeStyle = "#0b0a12"; ctx.lineWidth = 3.1 * pl / s; ctx.stroke(cotes); ctx.strokeStyle = "rgba(190,200,225,.38)"; ctx.lineWidth = .9 * pl / s; ctx.stroke(royales); }
  if (choisi && F[choisi]) { ctx.strokeStyle = "#0b0a12"; ctx.lineWidth = 7 / s; ctx.stroke(F[choisi].p); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.4 / s; ctx.stroke(F[choisi].p); }
  const bx = X(0), by = Y(0), bw = CARTE.l * s, bh = CARTE.h * s; ctx.setTransform(k, 0, 0, k, 0, 0); if (bx > 0 || by > 0 || bx + bw < W || by + bh < H) { ctx.beginPath(); ctx.rect(-9, -9, W + 18, H + 18); ctx.rect(bx, by, bw, bh); ctx.fillStyle = "#0f0d16"; ctx.fill("evenodd"); ctx.strokeStyle = "#5d6480"; ctx.lineWidth = 2; ctx.strokeRect(bx - 5, by - 5, bw + 10, bh + 10); }
  ctx.setTransform(k, 0, 0, k, 0, 0); if (!R3) { ctx.save(); ctx.translate(-((vue.x * s) % 256), -((vue.y * s) % 256)); ctx.fillStyle = mVerre; ctx.fillRect(-256, -256, W + 768, H + 768); ctx.restore(); }
  jetons(vis, t);
}
const POL = "Grenze, Georgia, serif", GOT = "'Grenze Gotisch', Grenze, Georgia, serif";
let boites = [];
function libre(x, y, w, h) { for (const b of boites) if (x < b[2] && x + w > b[0] && y < b[3] && y + h > b[1]) return false; boites.push([x, y, x + w, y + h]); return true; }
function texte(t, x, y, taille, fond, pol = POL, gras = 600, force = false) { if (enRelief()) fond = .2; ctx.font = `${gras} ${taille}px ${pol}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const w = ctx.measureText(t).width; if (!force && !libre(x - w / 2 - 3, y - taille * .55, w + 6, taille * 1.1)) return false; const clair = fond > .47; ctx.lineWidth = Math.max(2.5, taille * .2); ctx.strokeStyle = clair ? "rgba(255,255,255,.6)" : "rgba(8,10,30,.8)"; ctx.strokeText(t, x, y); ctx.fillStyle = clair ? "#14121c" : "#f3f4fb"; ctx.fillText(t, x, y); return true; }
const taillePion = P => Math.max(7, Math.min(36, P.rad * vue.s * 1.15));
export function ecu(c, x, y, t, croix, niv = 0, chantier = false) { // l'écu de l'Ordre : beaucéant, puis croix rouge
  const w = t, h = t * 1.2; c.save(); c.translate(x, y - h * .5); c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2, h * .42); c.bezierCurveTo(w / 2, h * .72, w * .22, h * .9, 0, h); c.bezierCurveTo(-w * .22, h * .9, -w / 2, h * .72, -w / 2, h * .42); c.closePath(); c.fillStyle = chantier ? "#c9c9c9" : "#fff"; c.fill(); c.save(); c.clip(); if (croix) { c.fillStyle = "#c3122b"; const a = w * .1, b = w * .2, m = h * .42; for (let i = 0; i < 4; i++) { c.save(); c.translate(0, m); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(-a * .6, 0); c.lineTo(-b, -w * .4); c.lineTo(b, -w * .4); c.lineTo(a * .6, 0); c.fill(); c.restore(); } } else { c.fillStyle = "#14121c"; c.fillRect(-w / 2, 0, w, h * .4); } c.restore(); c.lineWidth = Math.max(1.4, t * .09); c.strokeStyle = "#0b0a12"; c.stroke();
  if (t > 15 && niv > 1) for (let i = 0; i < niv; i++) { const u = t * .24, xx = (i - (niv - 1) / 2) * u * 1.25; c.fillStyle = "#0b0a12"; c.fillRect(xx - u / 2 - 1, -u * 1.05, u + 2, u); c.fillStyle = "#f2cf57"; c.fillRect(xx - u / 2, -u, u, u * .9); c.fillStyle = "#0b0a12"; c.fillRect(xx - u * .12, -u, u * .24, u * .35); } c.restore(); }
export function chevalier(c, x, y, h, croix, blanc) { // figurine du Maître avec sa bannière
  c.save(); c.translate(x, y); c.scale(h / 100, h / 100); c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#0b0a12"; c.lineWidth = 4; const f = (col, d, st = true) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); if (st) c.stroke(p); };
  c.fillStyle = "rgba(5,6,20,.4)"; c.beginPath(); c.ellipse(0, 0, 30, 8, 0, 0, 7); c.fill();
  f("#8a5a2b", "M27,-2 L30,-2 L30,-112 L27,-112Z"); f("#14121c", "M30,-111 L62,-107 L62,-92 L30,-92Z"); f("#fff", "M30,-92 L62,-92 L58,-76 L30,-74Z");
  const mt = blanc ? "#fbfbfa" : "#7b7f93"; f(mt, "M-13,-66 C-28,-50 -31,-20 -29,-4 L29,-4 C31,-20 28,-50 13,-66Z"); f("rgba(40,50,90,.18)", "M4,-66 C16,-50 20,-22 18,-4 L29,-4 C31,-20 28,-50 13,-66Z", false); f("#9aa3b8", "M-9,-62 L9,-62 L12,-10 L-12,-10Z"); f(blanc ? "#fff" : "#a9553f", "M-9,-58 L9,-58 L13,-20 L-13,-20Z"); if (croix) { f("#c3122b", "M-3,-54 L3,-54 L3,-46 L10,-46 L10,-40 L3,-40 L3,-28 L-3,-28 L-3,-40 L-10,-40 L-10,-46 L-3,-46Z", false); }
  f("#d8dce6", "M-2.5,-44 L2.5,-44 L2.5,-6 L0,0 L-2.5,-6Z"); f("#e5b13a", "M-9,-46 L9,-46 L9,-42 L-9,-42Z"); f("#aeb6c8", "M-13,-72 C-14,-90 14,-90 13,-72 L11,-60 L-11,-60Z"); f("#e9bd94", "M-7,-78 C-7,-84 7,-84 7,-78 L6,-68 C3,-63 -3,-63 -6,-68Z"); f("#6e4526", "M-6,-72 C-3,-69 3,-69 6,-72 L5,-65 C2,-60 -2,-60 -5,-65Z", false); f("#c4cbd9", "M-13,-80 C-12,-94 -4,-99 0,-101 C4,-99 12,-94 13,-80Z"); f("#c4cbd9", "M-1.8,-82 L1.8,-82 L1.8,-72 L-1.8,-72Z"); c.restore(); }
function nef(c, x, y, h) { c.save(); c.translate(x, y); c.scale(h / 60, h / 60); c.strokeStyle = "#0b0a12"; c.lineWidth = 3; c.lineJoin = "round"; const f = (col, d) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.stroke(p); }; f("#8a5a2b", "M-30,4 L-34,-10 L-22,-4 L22,-4 L34,-12 L29,6 C20,18 -20,18 -30,4Z"); f("#8a5a2b", "M-1.5,-4 L1.5,-4 L1.5,-46 L-1.5,-46Z"); f("#fff", "M-18,-42 C-6,-38 6,-38 18,-42 C22,-28 20,-18 16,-10 C6,-14 -6,-14 -16,-10 C-20,-18 -22,-28 -18,-42Z"); c.fillStyle = "#14121c"; c.fillRect(-17, -40, 34, 11); c.restore(); }
function surRoute(u) { const r = CARTE.route, L = []; let T = 0; for (let i = 1; i < r.length; i++) { const d = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); L.push(d); T += d; } let q = u * T; for (let i = 0; i < L.length; i++) { if (q <= L[i]) { const f = q / L[i]; return [r[i][0] + (r[i + 1][0] - r[i][0]) * f, r[i][1] + (r[i + 1][1] - r[i][1]) * f]; } q -= L[i]; } return r[r.length - 1]; }

function jetons(vis, t) {
  boites = []; const s = vue.s, croix = !!S.priv.croix, mer = S.convois.length || S.voyage > S.tour;
  if (mer) { ctx.beginPath(); CARTE.route.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](X(p[0]), Y(p[1]))); ctx.setLineDash([3, 8]); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.2; ctx.stroke(); ctx.setLineDash([]); }
  const M = S.menaces.filter(m => F[m.cible]); const pulse = calme.matches ? .5 : .5 + .5 * Math.sin(t / 260);
  for (const m of M) { const a = PROV[m.src], b = PROV[m.cible]; if (!a) continue; const x0 = X(a.c[0]), y0 = Y(a.c[1]), x1 = X(b.v[0]), y1 = Y(b.v[1]), d = Math.hypot(x1 - x0, y1 - y0); if (d < 14) continue; const ux = (x1 - x0) / d, uy = (y1 - y0) / d, e = Math.max(d - 16, d * .6), w = m.type === "campagne" ? 7 : 4; ctx.lineCap = "round"; for (const [c, l] of [["#0b0a12", w + 4], ["#d81f35", w]]) { ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 - uy * d * .16, (y0 + y1) / 2 + ux * d * .16, x0 + ux * e, y0 + uy * e); ctx.stroke(); const q = l * 1.2 + 4; ctx.beginPath(); ctx.moveTo(x0 + ux * (e + q), y0 + uy * (e + q)); ctx.lineTo(x0 + ux * e - uy * q * .8, y0 + uy * e + ux * q * .8); ctx.lineTo(x0 + ux * e + uy * q * .8, y0 + uy * e - ux * q * .8); ctx.fill(); } }
  for (const q of S.sieges) { const b = PROV[q.cible]; ctx.beginPath(); ctx.arc(X(b.v[0]), Y(b.v[1]), taillePion(b) * .95 + 5, 0, 7); ctx.strokeStyle = "#0b0a12"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.5; ctx.stroke(); }
  // pions
  for (const id of vis) { const P = PROV[id], p = S.prov[id]; if (!P || !p) continue; const x = X(P.v[0]), y = Y(P.v[1]), tp = taillePion(P); if (p.maison) boites.push([x - tp * .55, y - tp * .75, x + tp * .55, y + tp * .6]); }
  const lx = S.proces ? figureP(S) : S.lieu === "or" ? "jer" : S.prov.cha.maison ? "cha" : S.prov.idf.maison ? "idf" : "cha", enMer = S.voyage > S.tour, pm = enMer || !lx ? null : S.proces ? PROV[lx] : PROV[S.lieu === "or" && !S.prov.jer.maison ? Object.keys(S.prov).find(i => estOr(i) && S.prov[i].maison) || "acr" : lx];
  if (pm) { const h = Math.max(32, Math.min(76, pm.rad * s * 2.3)), kx = X(pm.v[0]) - h * .1, ky = Y(pm.v[1]) - (S.prov[pm.id].maison ? taillePion(pm) * .42 : 0); chevalier(ctx, kx, ky, h, croix, !!S.priv.regle); boites.push([kx - h * .3, ky - h * 1.05, kx + h * .62, ky]); }
  for (const id of vis) { const P = PROV[id], p = S.prov[id]; if (!P || !ouvert(id) && !p.maison) continue; const x = X(P.v[0]), y = Y(P.v[1]), tp = taillePion(P);
    if (p.maison) { ecu(ctx, x, y, tp, croix, p.maison.niv, !p.maison.niv); if (tp > 21 && estOr(id)) { const n = p.maison.ch; ctx.font = `700 ${Math.round(tp * .46)}px ${POL}`; const w = Math.max(tp * .56, ctx.measureText(n).width + 8), bx = x + tp * .32, by = y + tp * .3; ctx.fillStyle = "#c3122b"; ctx.strokeStyle = "#0b0a12"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(bx, by, w, tp * .5, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(n, bx + w / 2, by + tp * .27); } }
    else if (tp > 11 && clair(id)) { ctx.beginPath(); ctx.arc(x, y, Math.min(4.5, tp * .16), 0, 7); ctx.fillStyle = "#0b0a12"; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, Math.min(2, tp * .07), 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); }
    const m = M.find(m => m.cible === id); if (m) { ctx.beginPath(); ctx.arc(x, y, tp * .85 + 4 + pulse * 7, 0, 7); ctx.strokeStyle = `rgba(216,31,53,${.95 - pulse * .55})`; ctx.lineWidth = 3.5; ctx.stroke(); if (m.secours) ecu(ctx, x - tp * .75, y - tp * .5, Math.max(12, tp * .55), croix); } }
  if (mer) { if (S.convois.length) { const [a, b] = surRoute(.45); nef(ctx, X(a), Y(b), 40); } if (enMer) { const [a, b] = surRoute(S.lieu === "or" ? .7 : .3); nef(ctx, X(a), Y(b), 44); chevalier(ctx, X(a) + 26, Y(b) + 2, 40, croix, !!S.priv.regle); } }
  // noms
  if (!etiqR) etiquettesRoyaumes(); const loin = s < .062;
  if (loin) for (const e of etiqR) { const x = X(e.x), y = Y(e.y); if (x < -80 || x > W + 80 || y < 0 || y > H + 20) continue; const px = Math.max(12, Math.min(25, e.t * 8 * s * .085 + 7)); if (e.t * 8 * s < (e.o ? 14 : 40)) continue; const id = Object.keys(S.prov).find(i => S.prov[i].r === e.r); texte(e.n, x, y, px, mode === "royaumes" ? lum(couleur(id)) : .2, GOT, 500); }
  else for (const id of [...vis].sort((a, b) => poids(b) - poids(a))) { const P = PROV[id]; if (!P) continue; const r = P.rad * s; if (r < 17) continue; const tp = taillePion(P), o = ouvert(id), px = Math.max(12.5, Math.min(18, 8 + r * .11)); let x = X(P.c[0]), y = Y(P.c[1]); const vx = X(P.v[0]), vy = Y(P.v[1]); if (Math.abs(vy - y) < tp && Math.abs(vx - x) < tp * 2.4 && o) y = vy + tp * (S.prov[id]?.maison ? .86 : .4) + px * .62; const l = lum(couleur(id)); if (!texte(P.nom, x, y, px, l, POL, 700)) texte(P.nom, vx, vy - tp * .75 - px * .5, px, l, POL, 700); if (r > 55 && P.ville !== P.nom && o) texte(P.ville, vx, vy - tp * .8 - 9, 13, l, POL, 500); }
}

const poids = id => (S.prov[id]?.maison ? 4 : 0) + (S.menaces.some(m => m.cible === id) ? 5 : 0) + (PROV[id] && ouvert(id) ? 1 + (ami(S.prov[id].r) ? 1 : 0) : 0) + (PROV[id] ? PROV[id].w / 10 : 0);
// ---------- gestes ----------
const minS = () => Math.max(LIM.min, Math.min((W - marges.d) / CARTE.l, (H - marges.h - marges.b) / CARTE.h) * .98);
function borner() { vue.s = Math.max(minS(), Math.min(LIM.max, vue.s)); const lw = (W - marges.d) / vue.s, lh = (H - marges.b) / vue.s, mx = lw * .25, my = lh * .25; vue.x = Math.max(-mx, Math.min(CARTE.l - lw + mx, vue.x)); vue.y = Math.max(-my - marges.h / vue.s, Math.min(CARTE.h - lh + my, vue.y)); }
function zoomer(f, cx, cy) { const wx = vue.x + cx / vue.s, wy = vue.y + cy / vue.s; vue.s = Math.max(minS(), Math.min(LIM.max, vue.s * f)); vue.x = wx - cx / vue.s; vue.y = wy - cy / vue.s; borner(); sale = true; }
const doigts = new Map(); let depart = null, vit = [0, 0], dernierTap = 0, anim = null;
function sous(x, y) { const wx = vue.x + x / vue.s, wy = vue.y + y / vue.s; ctx.setTransform(1, 0, 0, 1, 0, 0); for (const id in F) { const b = F[id].b; if (S.prov[id] && wx >= b[0] && wx <= b[2] && wy >= b[1] && wy <= b[3] && ctx.isPointInPath(F[id].p, wx, wy)) return id; } let m = null, md = 26; for (const id in S.prov) if (ouvert(id)) { const P = PROV[id], d = Math.hypot(X(P.v[0]) - x, Y(P.v[1]) - y); if (d < md) { md = d; m = id; } } return m; }
cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.offsetX, e.offsetY]); anim = null; vit = [0, 0]; if (doigts.size === 1) depart = { x: e.offsetX, y: e.offsetY, t: performance.now(), bouge: false }; else if (depart) depart.bouge = true; });
cv.addEventListener("pointermove", e => { const p = doigts.get(e.pointerId); if (!p) return; const n = [e.offsetX, e.offsetY]; if (doigts.size === 1) { if (!depart.bouge && Math.hypot(n[0] - depart.x, n[1] - depart.y) < 8) return; depart.bouge = true; vue.x -= (n[0] - p[0]) / vue.s; vue.y -= (n[1] - p[1]) / vue.s; vit = [vit[0] * .6 + (n[0] - p[0]) * .4, vit[1] * .6 + (n[1] - p[1]) * .4]; borner(); sale = true; } else { const o = [...doigts].find(d => d[0] !== e.pointerId)[1]; const d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(n[0] - o[0], n[1] - o[1]); vue.x -= (n[0] - p[0]) / 2 / vue.s; vue.y -= (n[1] - p[1]) / 2 / vue.s; if (d0 > 5) zoomer(d1 / d0, (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); } doigts.set(e.pointerId, n); });
const lache = e => { if (!doigts.delete(e.pointerId)) return; if (!doigts.size && depart && !depart.bouge && e.type === "pointerup" && performance.now() - depart.t < 600) { const t = performance.now(); if (t - dernierTap < 300) { zoomer(1.8, e.offsetX, e.offsetY); dernierTap = 0; } else { dernierTap = t; surTap(sous(e.offsetX, e.offsetY)); } vit = [0, 0]; } if (calme.matches) vit = [0, 0]; };
cv.addEventListener("pointerup", lache); cv.addEventListener("pointercancel", lache);
cv.addEventListener("wheel", e => { e.preventDefault(); zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.offsetX, e.offsetY); }, { passive: false });
for (const n of ["gesturestart", "gesturechange"]) document.addEventListener(n, e => e.preventDefault());

export function allerA(x, y, s, ms = 480) { const lw = W - marges.d, lh = H - marges.b - marges.h, f = { x: x - lw / 2 / s, y: y - (marges.h + lh / 2) / s, s }; if (calme.matches || !ms) { Object.assign(vue, f); borner(); sale = true; return; } const cx0 = vue.x + lw / 2 / vue.s, cy0 = vue.y + (marges.h + lh / 2) / vue.s; anim = { t0: performance.now(), ms, a: { cx: cx0, cy: cy0, s: vue.s }, b: { cx: x, cy: y, s } }; }
export function cadrer(ids, marge = 1.12, ms) { let b = [1e9, 1e9, -1e9, -1e9]; for (const i of ids) { const q = F[i].b; b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; } const s = Math.min((W - marges.d) / (b[2] - b[0]), (H - marges.b - marges.h) / (b[3] - b[1])) / marge; allerA((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.min(LIM.max, s), ms); }
export const region = r => r === "orient" ? ["jer", "jaf", "acr", "gal", "asc", "gaz", "heb", "tyr", "sid", "bey", "nap", "jeri"] : r === "nord" ? ["ant", "ede", "tri", "ale", "ham"] : r === "occident" ? Object.keys(S.prov).filter(estOc) : r === "europe" ? ["lon", "yor", "por", "gre", "bar", "sic", "rme", "aut", "bruc", "cha"].filter(i => F[i]) : REGIONS[r] ? REGIONS[r].p.filter(i => F[i]) : Object.keys(F).filter(i => PROV[i] && ouvert(i));
export function montrer(id) { const P = PROV[id]; allerA(P.v[0], P.v[1], Math.max(vue.s, Math.min(.3, 44 / P.rad))); }
export function visible(id) { const x = X(PROV[id].v[0]), y = Y(PROV[id].v[1]); return x > 30 && x < W - marges.d - 30 && y > marges.h + 20 && y < H - marges.b - 20 && PROV[id].rad * vue.s > 14; }
export function choisirProvince(id) { choisi = id; sale = true; }
export function changerMode(m) { mode = m; sale = true; }
export function lierEtat(e) { S = e; royaumesChanges(); }
export function surToucher(f) { surTap = f; }
export function salir() { sale = true; }
export function dimensions(m) { marges = m || marges; const r = cv.getBoundingClientRect(); D = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); if (S && CARTE) borner(); sale = true; vCopie = null; netOk = false; }
// Si l'appareil peine pendant un geste, on déplace une image de la carte et on redessine à l'arrêt.
let netOk = false, vueNette = { ...vue }, ema = 16, dernier = 0, lent = false, copie = null, vCopie = null, net = 0, pouls = 0;
function rapide() { const c = copie, r = vue.s / vCopie.s; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#163a86"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(c, (vCopie.x - vue.x) * vue.s * D, (vCopie.y - vue.y) * vue.s * D, c.width * r, c.height * r); }
function boucle(t) {
  const dt = t - dernier; dernier = t; const bouge = doigts.size > 0 && depart?.bouge || !!anim || Math.abs(vit[0]) + Math.abs(vit[1]) > .6; if (bouge && dt < 200) { ema = ema * .85 + dt * .15; if (ema > 27) lent = true; }
  if (anim) { const u = Math.min(1, (t - anim.t0) / anim.ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, { a, b } = anim; vue.s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * e); const cx = a.cx + (b.cx - a.cx) * e, cy = a.cy + (b.cy - a.cy) * e; vue.x = cx - (W - marges.d) / 2 / vue.s; vue.y = cy - (marges.h + (H - marges.b - marges.h) / 2) / vue.s; if (u >= 1) { anim = null; borner(); } sale = true; }
  else if (!doigts.size && (Math.abs(vit[0]) > .3 || Math.abs(vit[1]) > .3)) { vue.x -= vit[0] / vue.s; vue.y -= vit[1] / vue.s; vit = [vit[0] * .92, vit[1] * .92]; borner(); sale = true; }
  if (S && bouge && lent && netOk && sale) { if (!copie || !vCopie) { copie ||= document.createElement("canvas"); copie.width = cv.width; copie.height = cv.height; copie.getContext("2d").drawImage(cv, 0, 0); vCopie = { ...vueNette }; } rapide(); sale = false; net = t; }
  else if (S && (sale || net && t - net > 90 && !bouge || S.menaces.length && !calme.matches && !bouge && t - pouls > 110)) { sale = false; net = 0; vCopie = null; pouls = t; vueNette = { ...vue }; netOk = true; dessiner(t); } requestAnimationFrame(boucle);
}
try { if (localStorage.getItem("non-nobis-fond") === "relief") changerFond("relief"); } catch { }
requestAnimationFrame(boucle);
