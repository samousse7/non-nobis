// Musique et bruitages. Les thèmes sont des fichiers composés pour le jeu (son/composer.py).
// Les bruits de combat sont fabriqués sur place par le navigateur. Rien ne démarre avant le premier toucher.
const CLE = "non-nobis-son"; let ac = null, gM, gE, sortie, bruit, voulu = null, cours = null, durees = null, pret = false; const tampons = {};
export const reglages = { m: .55, e: .75 }; try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE)) || {}); } catch { }
const T = () => ac.currentTime;
export function regler(k, v) { reglages[k] = Math.max(0, Math.min(1, +v)); try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { } if (!ac) return; (k === "m" ? gM : gE).gain.setTargetAtTime(reglages[k] * (k === "m" ? .8 : 1), T(), .05); if (k === "m") { if (!reglages.m) couper(.3); else if (voulu && !cours) musique(voulu); } }
function eveiller() {
  if (!ac) { const A = self.AudioContext || self.webkitAudioContext; if (!A) return; try { ac = new A(); } catch { return; } sortie = ac.createDynamicsCompressor(); sortie.threshold.value = -14; sortie.ratio.value = 4; sortie.connect(ac.destination); gM = ac.createGain(); gE = ac.createGain(); gM.gain.value = reglages.m * .8; gE.gain.value = reglages.e; gM.connect(sortie); gE.connect(sortie); bruit = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; pret = true; if (voulu) musique(voulu); }
  if (ac.state !== "running") ac.resume().catch(() => { });
}
for (const e of ["pointerup", "touchend", "keydown", "click"]) addEventListener(e, eveiller, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => { }); else ac.resume().catch(() => { }); });
async function charger(n) { if (tampons[n]) return tampons[n]; if (!durees) durees = await fetch("son/son.json").then(r => r.json()); const b = await fetch(`son/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); return tampons[n] = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); p?.catch?.(no); }); }
function couper(s = 1.4) { const c = cours; cours = null; if (!c) return; c.g.gain.cancelScheduledValues(T()); c.g.gain.setTargetAtTime(0, T(), s / 3); try { c.s.stop(T() + s + .2); } catch { } }
export async function musique(n) { // fondu d'un thème à l'autre ; null : silence
  voulu = n; if (!pret) return; if (!n || !reglages.m) return couper(); if (cours?.n === n) return; let b; try { b = await charger(n); } catch { return; } if (voulu !== n || cours?.n === n) return; couper(1.6); const s = ac.createBufferSource(), g = ac.createGain(), L = durees[n]; s.buffer = b; if (L) { s.loop = true; s.loopStart = .2; s.loopEnd = .2 + L; } g.gain.value = 0; s.connect(g); g.connect(gM); s.start(0, L ? .2 : 0); g.gain.setTargetAtTime(1, T(), L ? .55 : .03); cours = { n, s, g }; if (!L) s.onended = () => { if (cours?.s === s) cours = null; };
}
export const themeCarte = S => S?.proces ? "proces" : S?.tour >= 276 && !S.recit ? "acre" : "route"; // la carte change de musique quand Jérusalem est perdue, en 1188
export function jingle(n, apres) { musique(n).then(() => { }); setTimeout(() => { if (voulu === n) musique(apres); }, 6800); }

// ---------- bruitages ----------
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function ton(f, t, d, v, type = "sine", f2 = null, pan = 0) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .004, v, d); o.connect(g); poser(g, pan); o.start(t); o.stop(t + d + .1); }
function souffle(t, d, v, f, q = 1, type = "bandpass", f2 = null, pan = 0) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .004, v, d); s.connect(b); b.connect(g); poser(g, pan); s.start(t, Math.random()); s.stop(t + d + .1); }
function poser(g, pan) { if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(gE); } else g.connect(gE); }
const alea = (a, b) => a + Math.random() * (b - a);
const BRUITS = {
  epee(t, p) { const k = alea(.9, 1.12); for (const [f, v, d] of [[2150, .1, .16], [3340, .08, .22], [4720, .05, .14], [6100, .03, .1]]) ton(f * k, t, d, v, "triangle", null, p); souffle(t, .05, .28, 5200, .7, "highpass", null, p); },
  touche(t, p) { ton(150, t, .13, .5, "sine", 62, p); souffle(t, .08, .34, 900, .8, "lowpass", null, p); },
  terrible(t, p) { ton(120, t, .3, .7, "sine", 42, p); souffle(t, .16, .45, 700, .7, "lowpass", null, p); for (const f of [1800, 2750, 4100]) ton(f, t, .5, .05, "triangle", null, p); },
  rate(t, p) { souffle(t, .17, .2, 700, 1.4, "bandpass", 2600, p); },
  arc(t, p) { ton(320, t, .07, .16, "triangle", 150, p); souffle(t + .02, .22, .14, 3200, 2.2, "bandpass", 1300, p); },
  charge(t, p) { for (let i = 0; i < 9; i++) { const u = t + i * .085 + (i % 3 === 2 ? .03 : 0); ton(95, u, .07, .34, "sine", 48, p); souffle(u, .045, .13, 480, 1, "bandpass", null, p); } },
  pas(t, p) { souffle(t, .035, .05, alea(500, 900), 1.2, "bandpass", null, p); },
  soin(t, p) { [523, 659, 784, 1047].forEach((f, i) => ton(f, t + i * .07, .5, .07, "sine", null, p)); },
  geste(t, p) { [392, 587, 784].forEach((f, i) => ton(f, t + i * .05, .4, .06, "triangle", null, p)); },
  tombe(t, p) { ton(110, t, .32, .5, "sine", 38, p); souffle(t + .05, .2, .22, 380, .7, "lowpass", null, p); },
  cor(t) { for (const [f, d, u] of [[147, 1.1, 0], [220, 1.3, .32]]) for (const k of [1, 2, 3, 4]) ton(f * k * alea(.997, 1.003), t + u, d, .12 / k, "sawtooth"); },
  feu(t, p) { souffle(t, .4, .16, 1300, .6, "bandpass", 500, p); for (let i = 0; i < 4; i++) souffle(t + alea(0, .35), .02, .18, 3500, 2, "bandpass", null, p); },
  mur(t) { ton(70, t, 1.1, .8, "sine", 28); souffle(t, 1.2, .6, 500, .5, "lowpass", 120); for (let i = 0; i < 8; i++) souffle(t + alea(.1, 1), .06, .22, alea(300, 1400), 1.5); },
  cloche(t) { for (const [r, v, d] of [[.5, .1, 2.6], [1, .16, 2.2], [1.19, .08, 1.5], [1.5, .06, 1.3], [2, .07, 1.1], [2.52, .04, .7], [3.01, .03, .5]]) ton(294 * r, t, d, v); },
  parchemin(t) { for (let i = 0; i < 3; i++) souffle(t + i * .05, .07, .07, alea(2600, 4600), .9); },
  or(t) { for (let i = 0; i < 4; i++) { const u = t + i * .06, f = alea(3600, 5200); ton(f, u, .16, .06, "triangle"); ton(f * 1.52, u, .1, .035); } },
  pierre(t) { ton(190, t, .06, .22, "triangle", 120); souffle(t, .07, .22, 1700, 1.2); ton(170, t + .16, .06, .2, "triangle", 110); souffle(t + .16, .07, .2, 1500, 1.2); },
  mer(t) { souffle(t, 1.3, .16, 420, .5, "lowpass", 900); },
  sceau(t) { ton(130, t, .1, .4, "sine", 70); souffle(t, .05, .18, 700, 1, "lowpass"); },
};
let dernier = {}; export function effet(n, pan = 0) { if (!pret || !reglages.e || ac.state !== "running") return; const t = T(); if (t - (dernier[n] || -1) < .035) return; dernier[n] = t; try { BRUITS[n]?.(t + .001, pan); } catch { } }
export const etatSon = () => ({ pret, etat: ac?.state, voulu, joue: cours?.n || null });
