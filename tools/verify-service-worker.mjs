#!/usr/bin/env node
/**
 * Test des service workers du dashboard (`sw.js` et `web-assets/sw.js`).
 *
 *   node tools/verify-service-worker.mjs
 *
 * Aucun navigateur n'est nécessaire : le source de chaque worker est évalué
 * dans un `vm` avec un double de l'API Service Worker (Cache, fetch, Request,
 * Response, clients). On vérifie alors le comportement observable :
 * - l'installation précharge toute la coquille ;
 * - une ressource manquante ne fait pas échouer l'installation ;
 * - l'activation évicte les caches obsolètes et prend la main sur les clients ;
 * - la navigation est servie réseau d'abord, avec repli sur le cache hors ligne ;
 * - les ressources statiques sont servies cache d'abord, puis rafraîchies ;
 * - les appels d'API vivants (crypto, météo, taux de change) ne sont jamais
 *   mis en cache ni servis depuis le cache ;
 * - les requêtes vers d'autres origines sont laissées au réseau ;
 * - le message `skip-waiting` déclenche la bascule immédiate.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

const results = [];
function check(label, condition, detail = '') {
  results.push({ label, ok: Boolean(condition), detail });
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${label}${detail ? ' — ' + detail : ''}`);
}

const ORIGIN = 'https://dashboard.test';

/** Cache double : une Map par nom de cache, les clés sont des URL normalisées. */
function createCacheStore() {
  const stores = new Map();
  const stats = { opened: [], deleted: [], put: 0 };
  const normalize = (request) => {
    if (typeof request === 'string') return new URL(request, ORIGIN).href;
    if (request && typeof request.url === 'string') return request.url;
    return String(request);
  };
  const getStore = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    return stores.get(name);
  };
  return {
    stats,
    stores,
    async open(name) {
      stats.opened.push(name);
      const store = getStore(name);
      return {
        async put(request, response) {
          const key = normalize(request);
          store.set(key, { response, body: await response.text() });
          stats.put += 1;
        },
        async match(request) {
          const key = normalize(request);
          const entry = store.get(key);
          return entry ? entry.response : undefined;
        },
        async delete(request) {
          return store.delete(normalize(request));
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name) {
      stats.deleted.push(name);
      return stores.delete(name);
    },
    async match(request) {
      const key = normalize(request);
      for (const store of stores.values()) {
        const entry = store.get(key);
        if (entry) return entry.response;
      }
      return undefined;
    },
  };
}

/** Évalue un worker dans un `vm` et renvoie les handlers et le contexte. */
function loadWorker(file, { fetchImpl } = {}) {
  const source = readFileSync(path.join(root, file), 'utf8');
  const cacheStore = createCacheStore();
  const listeners = new Map();
  const calls = { skipWaiting: 0, clientsClaim: 0 };
  const fetched = [];

  const sandbox = {
    URL,
    Request: class FakeRequest {
      constructor(input, init = {}) {
        this.url = typeof input === 'string' ? new URL(input, ORIGIN).href : input.url;
        this.method = init.method || 'GET';
        this.mode = init.mode || 'no-cors';
        this.cache = init.cache;
      }
    },
    Response: class FakeResponse {
      constructor(body, init = {}) {
        this.ok = init.ok !== false;
        this.status = init.status || 200;
        this._body = body;
      }
      async text() {
        return this._body;
      }
      clone() {
        return new FakeResponse(this._body, { ok: this.ok, status: this.status });
      }
    },
    caches: cacheStore,
    fetch: async (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      fetched.push(url);
      if (fetchImpl) return fetchImpl(url, init);
      return new sandbox.Response('network:' + url, { ok: true });
    },
    console,
    setTimeout,
    clearTimeout,
    Promise,
  };

  sandbox.self = sandbox;
  sandbox.location = { origin: ORIGIN };
  sandbox.clients = {
    claim: async () => {
      calls.clientsClaim += 1;
      return undefined;
    },
  };
  sandbox.skipWaiting = () => {
    calls.skipWaiting += 1;
    return Promise.resolve();
  };
  sandbox.addEventListener = (type, handler) => {
    listeners.set(type, handler);
  };

  vm.createContext(sandbox);
  // `const` reste dans la portée lexicale du script : on l'expose explicitement.
  vm.runInContext(`${source}\n;globalThis.__sw = { CACHE, SHELL };`, sandbox, { filename: file });

  const exported = sandbox.__sw || {};
  return {
    sandbox,
    listeners,
    cacheStore,
    calls,
    fetched,
    CACHE: exported.CACHE,
    SHELL: exported.SHELL || [],
  };
}

/** Déclenche un handler et renvoie la réponse produite (ou `null`). */
async function dispatch(worker, type, event) {
  const handler = worker.listeners.get(type);
  if (!handler) return null;
  const pending = [];
  const fakeEvent = {
    ...event,
    waitUntil: (promise) => pending.push(promise),
  };
  handler(fakeEvent);
  await Promise.all(pending);
  return fakeEvent.respondWith ? await fakeEvent.respondWithValue : undefined;
}

/** Appelle `event.respondWith(fn)` et récupère la promesse de réponse. */
function respondWith(handler, event = {}) {
  let value;
  const fakeEvent = {
    ...event,
    waitUntil: () => {},
    respondWith: (promise) => {
      value = promise;
    },
  };
  handler(fakeEvent);
  return value;
}

async function run() {
  // --- Le worker racine et celui de web-assets/ doivent rester alignés ---
  const rootWorker = loadWorker('sw.js');
  const assetsWorker = loadWorker('web-assets/sw.js');

  check('le worker racine expose un cache nommé', typeof rootWorker.CACHE === 'string' && rootWorker.CACHE.length > 0, rootWorker.CACHE);
  check('le worker web-assets expose un cache nommé', typeof assetsWorker.CACHE === 'string' && assetsWorker.CACHE.length > 0, assetsWorker.CACHE);
  const logical = (entries) =>
    entries
      .filter((entry) => entry !== './')
      .map((entry) => entry.replace(/^\.\/web-assets\//, './'))
      .sort();
  const rootLogical = logical(rootWorker.SHELL);
  const assetsLogical = logical(assetsWorker.SHELL);
  check(
    'le worker racine couvre toutes les ressources du worker web-assets',
    assetsLogical.every((entry) => rootLogical.includes(entry)),
    `${assetsLogical.length} ressources couvertes`
  );
  check(
    'le worker racine couvre en plus les pages et le manifeste racine',
    rootLogical.includes('./demo.html') && rootLogical.includes('./manifest.webmanifest'),
  );
  check(
    'le worker racine pointe vers web-assets/',
    rootWorker.SHELL.every(
      (entry) =>
        entry === './' ||
        entry === './manifest.webmanifest' ||
        entry === './index.html' ||
        entry === './demo.html' ||
        entry.startsWith('./web-assets/'),
    ),
  );
  check(
    'le worker web-assets pointe vers son propre dossier',
    assetsWorker.SHELL.every((entry) => entry === './' || !entry.startsWith('./web-assets/')),
  );
  check(
    'le worker racine précharge aussi le manifeste racine',
    rootWorker.SHELL.includes('./manifest.webmanifest'),
  );
  check(
    'le worker web-assets précharge son propre manifeste',
    assetsWorker.SHELL.includes('./manifest.webmanifest'),
  );

  // --- Installation : toute la coquille est mise en cache ---
  for (const [label, worker] of [['racine', rootWorker], ['web-assets', assetsWorker]]) {
    await dispatch(worker, 'install', {});
    const store = worker.cacheStore.stores.get(worker.CACHE);
    check(
      `installation (${label}) : la coquille est préchargée`,
      store && store.size === worker.SHELL.length,
      `${store ? store.size : 0}/${worker.SHELL.length}`
    );
    check(`installation (${label}) : bascule immédiate`, worker.calls.skipWaiting === 1);
  }

  // --- Une ressource manquante ne casse pas l'installation ---
  const broken = loadWorker('web-assets/sw.js', {
    fetchImpl: async (url) => {
      if (url.includes('three.min.js')) throw new Error('404 simulé');
      return new broken.sandbox.Response('ok:' + url, { ok: true });
    },
  });
  await dispatch(broken, 'install', {});
  const brokenStore = broken.cacheStore.stores.get(broken.CACHE);
  check(
    'installation : un fichier manquant est toléré',
    brokenStore && brokenStore.size === broken.SHELL.length - 1,
    `${brokenStore ? brokenStore.size : 0}/${broken.SHELL.length - 1}`
  );
  check('installation : la bascule a lieu malgré l’échec partiel', broken.calls.skipWaiting === 1);

  // --- Activation : éviction des caches obsolètes et prise de contrôle ---
  const worker = loadWorker('web-assets/sw.js');
  worker.cacheStore.stores.set('ancien-cache', new Map());
  await dispatch(worker, 'activate', {});
  check('activation : le cache obsolète est évicté', worker.cacheStore.stats.deleted.includes('ancien-cache'));
  check('activation : le cache courant est conservé', !worker.cacheStore.stats.deleted.includes(worker.CACHE));
  check('activation : les clients sont repris en charge', worker.calls.clientsClaim === 1);

  // --- Navigation : réseau d'abord, repli hors ligne ---
  const nav = loadWorker('web-assets/sw.js');
  const navPromise = respondWith((event) => {
    nav.listeners.get('fetch')(event);
  }, { request: new nav.sandbox.Request(`${ORIGIN}/index.html`, { mode: 'navigate' }) });
  const navResponse = await navPromise;
  const navBody = await navResponse.text();
  check('navigation : la réponse réseau est prioritaire', navBody.includes('network:'), navBody.slice(0, 40));

  const offline = loadWorker('web-assets/sw.js', {
    fetchImpl: async () => {
      throw new Error('hors ligne');
    },
  });
  const offlineStore = offline.cacheStore.stores.get(offline.CACHE) || new Map();
  offlineStore.set(`${ORIGIN}/index.html`, {
    response: new offline.sandbox.Response('cache:index', { ok: true }),
    body: 'cache:index',
  });
  offline.cacheStore.stores.set(offline.CACHE, offlineStore);
  const offlineResponse = await respondWith(
    (event) => {
      offline.listeners.get('fetch')(event);
    },
    { request: new offline.sandbox.Request(`${ORIGIN}/index.html`, { mode: 'navigate' }) },
  );
  const offlineBody = await offlineResponse.text();
  check('navigation hors ligne : le cache prend le relais', offlineBody.includes('cache:index'), offlineBody.slice(0, 40));

  // --- Ressources statiques : cache d'abord ---
  const stat = loadWorker('web-assets/sw.js');
  const statStore = stat.cacheStore.stores.get(stat.CACHE) || new Map();
  statStore.set(`${ORIGIN}/scripts/app.js`, {
    response: new stat.sandbox.Response('cache:app.js', { ok: true }),
    body: 'cache:app.js',
  });
  stat.cacheStore.stores.set(stat.CACHE, statStore);
  const statResponse = await respondWith(
    (event) => {
      stat.listeners.get('fetch')(event);
    },
    { request: new stat.sandbox.Request(`${ORIGIN}/scripts/app.js`, { mode: 'no-cors' }) },
  );
  const statBody = await statResponse.text();
  check('ressource statique : le cache est prioritaire', statBody.includes('cache:app.js'), statBody.slice(0, 40));
  check('ressource statique : le réseau est sollicité en complément', stat.fetched.some((url) => url.includes('app.js')));

  // --- Appels d'API vivants : jamais de cache ---
  for (const api of [
    'https://api.coingecko.com/api/v3/ping',
    'https://api.open-meteo.com/v1/forecast',
    'https://api.frankfurter.app/latest',
  ]) {
    const live = loadWorker('web-assets/sw.js');
    const response = await respondWith(
      (event) => {
        live.listeners.get('fetch')(event);
      },
      { request: new live.sandbox.Request(api, { mode: 'cors' }) },
    );
    check(
      `donnée vivante (${new URL(api).hostname}) : laissée au réseau`,
      response === undefined && live.cacheStore.stats.put === 0,
    );
  }

  // --- Autres origines : laissées au réseau ---
  const foreign = loadWorker('web-assets/sw.js');
  const foreignResponse = await respondWith(
    (event) => {
      foreign.listeners.get('fetch')(event);
    },
    { request: new foreign.sandbox.Request('https://cdn.example.com/lib.js', { mode: 'no-cors' }) },
  );
  check('origine tierce : laissée au réseau', foreignResponse === undefined);

  // --- Message skip-waiting ---
  const msg = loadWorker('web-assets/sw.js');
  await dispatch(msg, 'message', { data: 'skip-waiting' });
  check('message : skip-waiting déclenche la bascule', msg.calls.skipWaiting === 1);
  const msgOther = loadWorker('web-assets/sw.js');
  await dispatch(msgOther, 'message', { data: 'autre chose' });
  check('message : un message inconnu est ignoré', msgOther.calls.skipWaiting === 0);

  // --- La version de cache change quand la coquille change ---
  const rootSource = readFileSync(path.join(root, 'sw.js'), 'utf8');
  const assetsSource = readFileSync(path.join(root, 'web-assets/sw.js'), 'utf8');
  const rootCache = /const CACHE = '([^']+)'/.exec(rootSource);
  const assetsCache = /const CACHE = '([^']+)'/.exec(assetsSource);
  check('version de cache : le worker racine est versionné', Boolean(rootCache), rootCache && rootCache[1]);
  check('version de cache : le worker web-assets est versionné', Boolean(assetsCache), assetsCache && assetsCache[1]);
  check(
    'version de cache : les deux workers ne partagent pas le même nom',
    rootCache && assetsCache && rootCache[1] !== assetsCache[1],
  );

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} vérifications réussies`);
  if (failed.length) {
    console.error('Échecs :');
    for (const f of failed) console.error(` - ${f.label}${f.detail ? ' — ' + f.detail : ''}`);
    process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
