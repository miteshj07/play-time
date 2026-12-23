// Keeps a copy of the page on the iPad so it opens with no internet.
// Online: fetch the newest page and refresh the copy. Offline: use the copy.
const COPY = 'playtime-v1';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPY).then(c => c.addAll(['./', 'icon.png'])));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(COPY).then(c => c.put(e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
