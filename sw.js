// Guarda o app no celular. Abre do cache e atualiza em segundo plano.
const C = 'nc-missoes-2';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('nc-missoes-') && n !== C).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : r;
  const net = fetch(r).then(async a => {
    if (a.ok) await (await caches.open(C)).put(key, a.clone());
    return a;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(C).then(c => c.match(key)).then(hit => hit || net));
});
