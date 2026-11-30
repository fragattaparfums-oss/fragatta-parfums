
// Fragatta: permite instalar la tienda como app y abrirla aunque falle el internet.
// Solo guarda las páginas de la tienda; los perfumes y pedidos siempre van en vivo a Firebase.
const CACHE = 'fragatta-v3';
const SHELL = ['./', './index.html', './catalogo.html', './logo-fragatta.png', './manifest.webmanifest', './estilos-tienda.css'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/sistema\.html$/.test(url.pathname)) return;
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
