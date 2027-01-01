/*
 * Service worker du dashboard (PWA).
 *
 * Objectifs :
 * - servir la coquille de l'application depuis le cache pour un démarrage
 *   instantané et un fonctionnement hors ligne ;
 * - ne jamais mettre en cache les appels d'API (crypto, météo, taux de change)
 *   ni les requêtes Pronote : ces données doivent rester fraîches et ne
 *   contiennent aucune donnée sensible.
 *
 * Le worker est enregistré à côté du manifeste, ce qui garantit un chemin
 * correct aussi bien à la racine du dépôt qu'après un déploiement Pages
 * (où `web-assets/` devient la racine du site).
 */
const CACHE = 'liquid-dashboard-v2';
const SHELL = [
  './',
  './index.html',
  './styles/main.css',
  './scripts/app.js',
  './scripts/pronote.js',
  './vendor/three.min.js',
  './vendor/gsap.min.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './manifest.webmanifest'
];

/** Les requêtes à ne jamais servir depuis le cache. */
function isNetworkOnly(url) {
  return /coingecko|open-meteo|frankfurter|index-education|appelfonction/.test(url.hostname + url.pathname);
}

/** Ajoute chaque ressource séparément : un seul fichier manquant ne casse pas l'installation. */
async function cacheShell() {
  const cache = await caches.open(CACHE);
  await Promise.all(SHELL.map(async url => {
    try {
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (response && response.ok) await cache.put(url, response);
    } catch (_) { /* ressource absente : le reste de la coquille reste disponible */ }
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
  if (url.origin !== self.location.origin) return;      // services tiers
  if (isNetworkOnly(url)) return;                      // données vivantes

  // Navigation : réseau d'abord, coquille en secours (mode hors ligne).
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

  // Ressources statiques : cache d'abord, réseau en complément.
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
