/* Novena de Aguinaldos — funciona sin internet.
   Estrategia "red primero": siempre intenta la versión más nueva y,
   si no hay señal, usa la copia guardada. */
const CACHE = 'novena-v10b';
const ARCHIVOS = ['./', 'index.html', 'estilos.css?v=10b', 'textos.js?v=10b', 'musica.js?v=10b', 'app.js?v=10b', 'canto.js?v=10b', 'manifest.webmanifest', 'icono-192.png', 'icono-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const propio = url.origin === location.origin;
  const fuentes = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!propio && !fuentes) return;
  e.respondWith(
    // la página siempre se revalida (así nadie se queda con una versión vieja)
    fetch(req.mode === 'navigate' ? new Request(req, { cache: 'no-cache' }) : req)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((r) => r || caches.match('index.html')))
  );
});
