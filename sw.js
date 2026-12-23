/* Keeps a copy of Play Time on the device so it opens with no internet. */
const CACHE = 'playtime-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; };
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  if (/\/(img|font)\//.test(u.pathname)) e.respondWith(cached().then(hit => hit || fetch(e.request).then(keep)));   // pictures never change: saved copy first
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => cached().then(hit => hit || caches.match('./'))));     // the app itself: newest when online
});
