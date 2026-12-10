/* Loja Vita: guarda o app no aparelho para abrir rápido e funcionar sem internet */
const CACHE = 'loja-vita-v2';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './img/2.jpg', './img/3.jpg', './img/4.jpg', './img/5.jpg', './img/6.jpg', './img/7.jpg', './img/8.jpg', './img/9.jpg', './img/10.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* arquivos do app: primeiro o que está guardado; fontes e o código do Firebase ficam guardados na primeira visita.
   As conversas com o banco (Firestore e login) nunca passam pelo cache. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/firestore\.googleapis\.com|identitytoolkit|securetoken|firebaseapp\.com|googleapis\.com\/(?!css)/.test(req.url) && !/fonts\.googleapis/.test(req.url)) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      const own = req.url.startsWith(self.location.origin);
      const fonts = /fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com\/firebasejs\//.test(req.url);
      if ((own && res.ok) || (fonts && (res.ok || res.type === 'opaque'))) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
