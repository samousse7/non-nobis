// Version GitHub seulement : garder le jeu entier sur l'appareil, pour jouer sans connexion. Le travail est fait par sw.js.
const E = { etat: "attente", fait: 0, total: 0, mo: 0 }; let neuf = null, demande = false;
const PHRASES = {
  attente: () => "Le jeu peut fonctionner sans connexion. Le téléchargement va commencer.",
  charge: () => `Copie sur cet appareil : ${Math.round(100 * E.fait / Math.max(1, E.total))} % de ${E.mo} Mo. Gardez cette page ouverte.`,
  pret: () => "Prêt hors connexion. Tout le jeu est sur cet appareil.",
  coupe: () => `Copie interrompue à ${Math.round(100 * E.fait / Math.max(1, E.total))} %. Elle reprendra quand la connexion reviendra.`,
  impossible: () => "Ce navigateur ne permet pas de jouer sans connexion ici.",
};
const texte = () => neuf ? "Une version plus récente est prête." : PHRASES[E.etat]();
const bouton = () => neuf ? '<button type="button" class="lien" data-hl="maj">L\'utiliser maintenant</button>' : "";
export const bloc = () => `<section class="bloc"><h3>Hors connexion</h3><p data-hl="texte">${texte()}</p><div data-hl="bouton">${bouton()}</div></section>`;
function montrer() { for (const e of document.querySelectorAll('[data-hl="texte"]')) e.textContent = texte(); for (const e of document.querySelectorAll('[data-hl="bouton"]')) e.innerHTML = bouton(); }
window.NNHorsLigne = bloc;
const titre = document.querySelector("#titre small"); if (titre) { const s = document.createElement("small"); s.dataset.hl = "texte"; s.setAttribute("role", "status"); titre.after(s); const b = document.createElement("div"); b.dataset.hl = "bouton"; s.after(b); }
document.addEventListener("click", e => { if (e.target.closest?.('[data-hl="maj"]') && neuf) { demande = true; neuf.postMessage({ t: "remplacer" }); } });
const auTitre = () => !document.getElementById("titre")?.hidden;
async function lancer() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) { E.etat = "impossible"; return montrer(); }
  navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {}; if (d.t === "copie") { Object.assign(E, { fait: d.fait, total: d.total, mo: d.mo, etat: d.fini ? "pret" : d.coupe ? "coupe" : "charge" }); montrer(); } });
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (demande) location.reload(); else copier(); });
  let r; try { r = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); } catch { E.etat = navigator.onLine === false && navigator.serviceWorker.controller ? "pret" : "impossible"; if (navigator.serviceWorker.controller) copier(); return montrer(); }
  const prete = w => { neuf = w; if (auTitre() && performance.now() < 20000) { demande = true; w.postMessage({ t: "remplacer" }); } montrer(); };
  if (r.waiting && navigator.serviceWorker.controller) prete(r.waiting);
  r.addEventListener("updatefound", () => { const w = r.installing; w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) prete(w); }); });
  await navigator.serviceWorker.ready; copier(); navigator.storage?.persist?.().catch(() => { });
}
const copier = async () => { const r = await navigator.serviceWorker.ready; r.active?.postMessage({ t: "copier" }); };
addEventListener("online", copier); document.addEventListener("visibilitychange", () => { if (!document.hidden && E.etat !== "pret") copier(); });
montrer(); lancer();
