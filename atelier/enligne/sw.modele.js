// Fabriqué par atelier/depot.sh. Chaque fichier est gardé sous son empreinte : une mise à jour ne recopie que ce qui a changé.
const FICHIERS = /*FICHIERS*/{}, COEUR = /*COEUR*/[], MO = /*MO*/0, CACHE = "non-nobis";
const BASE = new URL("./", self.location).href, cle = f => `${BASE}${f}?e=${FICHIERS[f][0]}`;
const hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 16);
async function garder(c, f) { // télécharge, vérifie l'empreinte, range
  if (await c.match(cle(f))) return; const r = await fetch(BASE + f, { cache: "no-cache" }); if (!r.ok) throw new Error(f); const b = await r.arrayBuffer();
  if (hexa(await crypto.subtle.digest("SHA-256", b)) !== FICHIERS[f][0]) throw new Error("version en cours de publication : " + f);
  await c.put(cle(f), new Response(b, { headers: { "content-type": r.headers.get("content-type") || "application/octet-stream", "content-length": String(b.byteLength) } }));
}
async function parLots(L, n, faire) { const file = [...L]; await Promise.all(Array.from({ length: n }, async () => { for (let f; (f = file.shift());) await faire(f); })); }
self.addEventListener("install", e => e.waitUntil((async () => { const c = await caches.open(CACHE); await parLots(COEUR, 6, f => garder(c, f)); })()));
self.addEventListener("activate", e => e.waitUntil((async () => { // les anciennes empreintes s'en vont
  const c = await caches.open(CACHE), bons = new Set(Object.keys(FICHIERS).map(cle)); for (const k of await c.keys()) if (!bons.has(k.url)) await c.delete(k); await self.clients.claim(); })()));
const dire = async m => { for (const w of await self.clients.matchAll()) w.postMessage({ t: "copie", mo: MO, ...m }); };
let enCours = null;
async function toutCopier() {
  const c = await caches.open(CACHE), L = Object.keys(FICHIERS), poids = f => FICHIERS[f][1], total = L.reduce((n, f) => n + poids(f), 0), la = new Set((await c.keys()).map(k => k.url)), reste = L.filter(f => !la.has(cle(f))); let fait = total - reste.reduce((n, f) => n + poids(f), 0), vu = 0;
  if (!reste.length) return dire({ fait: total, total, fini: true }); await dire({ fait, total });
  try { await parLots(reste, 5, async f => { await garder(c, f); fait += poids(f); if (Date.now() - vu > 300) { vu = Date.now(); dire({ fait, total }); } }); await dire({ fait: total, total, fini: true }); } catch { await dire({ fait, total, coupe: true }); }
}
self.addEventListener("message", e => { const t = e.data?.t; if (t === "remplacer") self.skipWaiting(); if (t === "copier") e.waitUntil(enCours ||= toutCopier().finally(() => { enCours = null; })); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !u.href.startsWith(BASE)) return; let f = decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length)); if (f === "") f = "index.html"; if (!FICHIERS[f]) return;
  e.respondWith((async () => { const c = await caches.open(CACHE), k = await c.match(cle(f)); if (k) return k; try { await garder(c, f); return (await c.match(cle(f))) || fetch(e.request); } catch { return fetch(e.request); } })());
});
