/* Magazzino VR Ops — service worker: salva l'app nel visore per l'uso senza rete.
   Quando pubblichi una nuova versione del simulatore, cambia il numero qui sotto (v1 → v2…). */
const VERSION = 'magazzino-vr-v1';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
const LIB = ['three.module.js', 'addons/webxr/VRButton.js', 'addons/environments/RoomEnvironment.js',
  'addons/utils/BufferGeometryUtils.js'];
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.165.0/';
const CDN_LIB = [CDN + 'build/three.module.js', CDN + 'examples/jsm/webxr/VRButton.js',
  CDN + 'examples/jsm/environments/RoomEnvironment.js', CDN + 'examples/jsm/utils/BufferGeometryUtils.js'];

async function tryAdd(cache, urls) {
  let ok = 0;
  for (const u of urls) {
    try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) { await cache.put(u, r); ok++; } } catch (_) {}
  }
  return ok;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(CORE);
    // copia locale di Three.js se presente nella cartella lib/, altrimenti quella del CDN
    const local = await tryAdd(c, LIB.map(f => './lib/three/' + f));
    if (local < LIB.length) await tryAdd(c, CDN_LIB);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
    for (const cl of await self.clients.matchAll()) cl.postMessage('cached');
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return;
  if (url.origin !== location.origin && url.hostname !== 'cdn.jsdelivr.net') return;

  // pagina: prima la rete (per ricevere gli aggiornamenti), se manca la rete la copia salvata
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej('timeout'), 4000))]);
        if (r && r.ok) c.put('./index.html', r.clone());
        return r;
      } catch (_) {
        return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  // tutto il resto: prima la copia salvata, poi la rete (e la salva)
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true, ignoreMethod: true });
    if (hit) return req.method === 'HEAD' ? new Response(null, { status: hit.status, headers: hit.headers }) : hit;
    try {
      const r = await fetch(req);
      if (req.method === 'GET' && r.ok) c.put(req, r.clone());
      return r;
    } catch (_) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
