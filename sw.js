/* Keeps a copy of Play Time on the device, so it opens at once and with no internet.
   The page and its scripts are saved as one set for each release: an old page never meets new scripts, and a set with a file missing or out of date is never used.
   publish.sh fills in V, the sum of all those files. Pictures are saved one by one and never change; if one ever has to, raise the number in PICS here and in app.js. */
const V = 'b2d64d6a', CODE = 'playtime-code-' + V, PICS = 'playtime-v2';
self.addEventListener('install', e => e.waitUntil(caches.open(CODE).then(async c => {
  const get = async f => { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r.clone()); return r.blob(); };
  const page = await get('./'), list = [...(await page.text()).matchAll(/(?:src|href)="([\w-]+\.\w+)"/g)].map(m => m[1]);
  const all = new Blob([page, ...await Promise.all(['privacy.html', ...list].map(get))]);
  const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-1', await all.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 8);
  if (V !== 'dev' && sum !== V) throw new Error('files of two releases');   // GitHub can hand out an old copy for some minutes: the release before stays, and the browser tries again at the next opening
  await self.skipWaiting();
})));
/* Other apps can live at the same address: only this app's own old copies are removed. */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('playtime') && k !== CODE && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const pics = /\/(img|font)\//.test(u.pathname), key = u.pathname.replace(/index\.html$/, '');   // looked up by path alone: a link with ?something is the same page
  e.respondWith(caches.open(pics ? PICS : CODE).then(c => c.match(key).then(hit => hit || fetch(e.request).then(r => { if (pics && r.ok) c.put(key, r.clone()); return r; }))));
});
