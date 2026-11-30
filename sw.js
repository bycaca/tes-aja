/* Perpustakaanku – service worker (offline).
   Taruh di folder yang SAMA dengan index.html. Hanya menyentuh cache berawalan "pk-app-".
   Cache PDF milik aplikasi ("mbf-v1"), IndexedDB, dan localStorage TIDAK disentuh. */
const VER = 'v1';
const CACHE = 'pk-app-' + VER;
const CDN_CACHE = 'pk-app-cdn-' + VER; /* mesin OCR (Tesseract) – tersimpan setelah dipakai sekali saat online */
const CORE = ['./', './index.html', './manifest.webmanifest'];
const CDN_HOSTS = ['cdn.jsdelivr.net', 'tessdata.projectnaptha.com'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    /* satu per satu: kalau ada yang tidak ada (mis. manifest), instalasi tetap lanjut */
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [CACHE, CDN_CACHE];
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.indexOf('pk-app-') === 0 && keep.indexOf(k) < 0).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const timeout = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); p.then(v => { clearTimeout(t); ok(v) }, x => { clearTimeout(t); no(x) }); });

async function navigate(req) {
  const c = await caches.open(CACHE);
  try {
    /* online: ambil versi terbaru (maks 4 dtk, kalau lambat pakai salinan tersimpan) */
    const r = await timeout(fetch(req), 4000);
    if (r && r.ok) { c.put(req.url.split('#')[0].split('?')[0], r.clone()).catch(() => {}); c.put('./', r.clone()).catch(() => {}) }
    return r;
  } catch (err) {
    return (await c.match(req, { ignoreSearch: true })) || (await c.match('./')) || (await c.match('./index.html')) ||
      new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:16px sans-serif;padding:24px"><b>Sedang offline</b><p>Buka aplikasi ini sekali saat online supaya bisa dipakai tanpa internet.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function swr(req, name) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()).catch(() => {}); return r }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
  if (req.headers.has('range')) return; /* biarkan PDF/media berjalan normal */
  if (u.origin === self.location.origin) {
    if (u.pathname.indexOf('/__pdf/') === 0) return; /* kunci cache PDF aplikasi */
    if (u.pathname.slice(-6) === 'sw.js') return;
    if (req.mode === 'navigate') { e.respondWith(navigate(req)); return }
    e.respondWith(swr(req, CACHE));
    return;
  }
  if (CDN_HOSTS.indexOf(u.hostname) >= 0) { e.respondWith(swr(req, CDN_CACHE)); return }
  /* situs lain (pencarian buku, terjemahan, dll.): tidak diubah sama sekali */
});
