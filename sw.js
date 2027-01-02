/*
 * Service worker du dashboard — point d'entrée à la racine du dépôt.
 *
 * Les pages `index.html` et `demo.html` de la racine chargent leurs ressources
 * depuis `web-assets/`. Ce worker couvre donc la racine du dépôt et rend ces
 * pages installables et utilisables hors ligne ; après un déploiement GitHub
 * Pages (où `web-assets/` devient la racine du site), c'est `web-assets/sw.js`
 * qui prend le relais. Les deux fichiers partagent le même format de coquille,
 * mais ne partagent pas la même portée : un poste ne peut pas être contrôlé
 * par les deux à la fois.
 *
 * La constante `CACHE` doit être incrémentée à chaque modification de la
 * coquille : c'est elle qui déclenche l'installation d'un nouveau worker et
 * donc l'éviction des ressources périmées sur les postes déjà visités.
 */
const CACHE = 'liquid-dashboard-root-v3';
const SHELL = [
  './',
  './index.html',
  './demo.html',
  './web-assets/styles/main.css',
  './web-assets/scripts/app.js',
  './web-assets/scripts/pronote.js',
  './web-assets/vendor/three.min.js',
  './web-assets/vendor/gsap.min.js',
  './web-assets/assets/icon.svg',
  './web-assets/assets/icon-192.png',
  './web-assets/assets/icon-512.png',
  './web-assets/manifest.webmanifest',
  './manifest.webmanifest'
];

function isNetworkOnly(url) {
  return /coingecko|open-meteo|frankfurter|index-education|appelfonction/.test(url.hostname + url.pathname);
}

async function cacheShell() {
  const cache = await caches.open(CACHE);
  await Promise.all(SHELL.map(async url => {
    try {
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (response && response.ok) await cache.put(url, response);
    } catch (_) { /* ressource absente : la coquille reste utilisable */ }
  }));
}

self.addEventListener('install', event => {
  event.waitUntil(cacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isNetworkOnly(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
