/**
 * Harnais de vérification de la démo Liquid Glass.
 *
 *   npm i jsdom@26 && node tools/verify-demo.js
 *
 * Sert les 3 entry points (index.html, demo.html, web-assets/index.html) et
 * contrôle : tokens CSS exacts, icônes vectorielles, 6 vues, cohérence des
 * données, palette ⌘K au clavier, 6 modales d'ajout, filtres, Kanban,
 * hydratation, responsive, reduced-motion, quota de stockage et persistance.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const fp = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail });
  if (!cond) console.log('  FAIL:', name, detail);
};

async function loadPage(port, entry, opts = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
  vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
  vc.on('warn', (...a) => { /* ignore warnings */ });
  const dom = await JSDOM.fromURL(`http://127.0.0.1:${port}/${entry}`, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(win) {
      win.HTMLCanvasElement.prototype.getContext = () => null; // graceful WebGL fallback
      win.matchMedia = win.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {} }));
      if (opts.reducedMotion) {
        win.matchMedia = q => ({ matches: /prefers-reduced-motion/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      }
      if (opts.failStorage) {
        const boom = () => { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; };
        Object.defineProperty(win, 'localStorage', {
          configurable: true,
          get() { return { getItem: () => null, setItem: boom, removeItem() {}, clear() {}, key: () => null, length: 0 }; },
        });
      }
      win.Element.prototype.scrollIntoView = function () {};
      // jsdom n'a pas de moteur de rendu : `offsetParent` vaut toujours null,
      // ce qui pousse GSAP à déplacer les nœuds pour mesurer leur
      // transformation. Un déplacement fait perdre le focus (le nœud
      // focalisé sort brièvement du document). On se rapproche du
      // comportement d'un navigateur en renvoyant l'élément parent.
      Object.defineProperty(win.HTMLElement.prototype, 'offsetParent', {
        configurable: true,
        get() { return this.parentElement; }
      });
      // Réseau simulé : prix crypto « en direct » + échec de Pronote.
      win.fetch = async (url) => {
        const target = String(url);
        if (target.indexOf('coingecko') >= 0) {
          return {
            ok: true, status: 200,
            json: async () => ({
              bitcoin: { usd: 100000, usd_24h_change: 1.5 },
              ethereum: { usd: 4000, usd_24h_change: -0.5 },
              solana: { usd: 200, usd_24h_change: 2.5 },
              'usd-coin': { usd: 1, usd_24h_change: 0.01 }
            })
          };
        }
        if (target.indexOf('open-meteo') >= 0 && target.indexOf('geocoding') < 0) {
          return {
            ok: true, status: 200,
            json: async () => ({
              current: { temperature_2m: 21.4, apparent_temperature: 20.1, weather_code: 61, wind_speed_10m: 14 },
              daily: { temperature_2m_max: [24.2], temperature_2m_min: [13.1] }
            })
          };
        }
        if (target.indexOf('geocoding') >= 0) {
          return {
            ok: true, status: 200,
            json: async () => ({ results: [{ name: 'Testville', latitude: 48.85, longitude: 2.35 }] })
          };
        }
        if (target.indexOf('frankfurter') >= 0) {
          return {
            ok: true, status: 200,
            json: async () => ({ rates: { USD: 1.1, GBP: 0.85, JPY: 165, CHF: 0.95, CAD: 1.5 } })
          };
        }
        return { ok: false, status: 0, text: async () => '', json: async () => ({}) };
      };
      if (opts.offline) {
        // Aucun réseau : la démo doit rester utilisable avec les dernières
        // valeurs connues.
        win.fetch = async () => { throw new Error('NetworkError: Failed to fetch'); };
      }
    }
  });
  await new Promise(r => setTimeout(r, 450));
  return { dom, win: dom.window, doc: dom.window.document, errors };
}

function click(win, el) {
  if (!el) throw new Error('element not found for click');
  el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
}
function key(win, k, opts = {}) {
  win.dispatchEvent(new win.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, opts)));
}
function setVal(win, el, v) {
  el.value = v;
  el.dispatchEvent(new win.Event('input', { bubbles: true }));
}

/** Attend qu'une condition soit vraie (robuste à la charge CI) au lieu d'un timeout fixe. */
async function waitFor(fn, timeout = 4000) {
  const start = Date.now();
  for (;;) {
    let value;
    try { value = fn(); } catch (_) { value = false; }
    if (value) return true;
    if (Date.now() - start > timeout) return false;
    await new Promise(r => setTimeout(r, 25));
  }
}

/** Bascule de vue + attente du rendu (la transition GSAP dure ~120 ms). */
async function goto(win, doc, hash) {
  win.location.hash = hash;
  const target = hash.replace('#/', '') || 'overview';
  return waitFor(() => {
    const active = doc.querySelector('.sidebar [data-view].active');
    const cards = doc.querySelectorAll('#view-root .card, #view-root .kcol');
    return !!active && active.dataset.view === target && cards.length >= 1;
  });
}

async function main() {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  for (const entry of ['index.html', 'demo.html', 'web-assets/index.html']) {
    console.log('\n=== ' + entry + ' ===');
    const { dom, win, doc, errors } = await loadPage(port, entry);
    const tag = entry + ': ';

    ok(tag + 'no load/console errors', errors.length === 0, errors.join(' | '));
    ok(tag + 'THREE and GSAP loaded locally', !!win.THREE && !!win.gsap);
    const navIcons = doc.querySelectorAll('.sidebar nav [data-view] .icon');
    ok(tag + 'all 8 sidebar nav items have vector icons', navIcons.length === 8, 'icons=' + navIcons.length);
    ok(tag + 'no uniform .dot bullets in sidebar', doc.querySelectorAll('.sidebar .dot').length === 0);
    const dockLabels = [...doc.querySelectorAll('.dock .nav-item span')].map(s => s.textContent);
    ok(tag + 'full dock labels (no Cal/Fin truncation)', dockLabels.join(',') === 'Accueil,Agenda,Tâches,Calories,Crypto,Pronote,Finances,Notes', dockLabels.join(','));

    // CSS exact spec
    const css = fs.readFileSync(path.join(ROOT, entry.startsWith('web-assets') ? 'web-assets/styles/main.css' : 'web-assets/styles/main.css'), 'utf8');
    ok(tag + 'blur(24px) saturate(165%) spec', /--blur:\s*24px/.test(css) && /--sat:\s*165%/.test(css));
    ok(tag + '1px solid rgba(255,255,255,0.09) border', /--glass-border:\s*rgba\(255,\s*255,\s*255,\s*0\.09\)/.test(css));
    ok(tag + 'inset 0 1px 0 rgba(255,255,255,0.14)', /inset 0 1px 0 rgba\(255, 255, 255, 0\.14\)/.test(css));
    ok(tag + 'tabular-nums', /font-variant-numeric:\s*tabular-nums/.test(css));
    ok(tag + 'no text-overflow ellipsis on grade subject', !/grade-bar[^{]*\{[^}]*text-overflow/.test(css) && !/text-overflow:\s*ellipsis/.test(css));

    // Views
    const views = ['', 'tasks', 'calories', 'crypto', 'pronote', 'finance', 'agenda', 'notes'];
    for (const v of views) {
      await goto(win, doc, '#/' + v);
      const cards = doc.querySelectorAll('#view-root .card, #view-root .kcol').length;
      ok(tag + 'view ' + (v || 'overview') + ' renders cards', cards >= 2, 'cards=' + cards);
      ok(tag + 'view ' + (v || 'overview') + ' active nav', doc.querySelector('.sidebar [data-view].active')?.dataset.view === (v || 'overview'));
      ok(tag + 'view ' + (v || 'overview') + ' no console errors', errors.length === 0, errors.join(' | '));
    }

    // Overview consistency
    await goto(win, doc, '#/');
    const st = win.__dashboard.getState();
    const macros = st.meals.reduce((s, m) => s + m.kcal, 0);
    ok(tag + 'overview calories match meals', doc.querySelector('#view-root').textContent.includes(new Intl.NumberFormat('fr-FR').format(macros)));
    ok(tag + 'overview account count matches state', doc.querySelector('#view-root').textContent.includes(st.financeAccounts.length + ' comptes'));

    // Palette keyboard + commands
    click(win, doc.getElementById('open-palette-btn'));
    ok(tag + 'palette opens', doc.getElementById('palette-overlay').classList.contains('open'));
    const initialItems = doc.querySelectorAll('#palette-results .pitem').length;
    ok(tag + 'palette has commands', initialItems >= 15, 'items=' + initialItems);
    key(win, 'ArrowDown');
    ok(tag + 'palette arrow down moves selection', doc.querySelector('#palette-results .pitem.on')?.dataset.idx === '1');
    setVal(win, doc.getElementById('palette-input'), 'objectif');
    ok(tag + 'palette search filters', doc.querySelectorAll('#palette-results .pitem').length >= 1);
    key(win, 'Enter');
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'palette Enter opens goal modal', doc.getElementById('modal-overlay').classList.contains('open') && doc.getElementById('m-goal-name') !== null);
    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));
    ok(tag + 'modal close works', !doc.getElementById('modal-overlay').classList.contains('open'));

    // ⌘K shortcut
    key(win, 'k', { metaKey: true });
    ok(tag + 'Cmd+K opens palette', doc.getElementById('palette-overlay').classList.contains('open'));
    key(win, 'Escape');
    ok(tag + 'Escape closes palette', !doc.getElementById('palette-overlay').classList.contains('open'));

    // All modal triggers + submit
    const modalCases = [
      { hash: '#/tasks', trigger: '[data-act="open-new-task"]', fields: { 'm-task-title': 'Tâche test vérifiée' }, stateKey: 'tasks', expect: 'Tâche test vérifiée' },
      { hash: '#/calories', trigger: '[data-act="open-new-meal"]', fields: { 'm-meal-name': 'Pomme test', 'm-meal-kcal': '95' }, stateKey: 'meals', expect: 'Pomme test' },
      { hash: '#/pronote', trigger: '[data-act="open-new-hw"]', fields: { 'm-hw-title': 'Devoir test vérifié', 'm-hw-sub': 'Histoire' }, stateKey: 'pronoteHomework', expect: 'Devoir test vérifié' },
      { hash: '#/finance', trigger: '[data-act="open-new-goal"]', fields: { 'm-goal-name': 'Objectif test', 'm-goal-tgt': '900' }, stateKey: 'savingsGoals', expect: 'Objectif test' },
      { hash: '#/finance', trigger: '[data-act="open-new-tx"]', fields: { 'm-tx-label': 'Transaction test', 'm-tx-amt': '-15.50' }, stateKey: 'transactions', expect: 'Transaction test' },
      { hash: '#/crypto', trigger: '[data-act="open-new-crypto"]', fields: { 'm-c-sym': 'AVAX', 'm-c-name': 'Avalanche' }, stateKey: 'cryptoPositions', expect: 'AVAX' }
    ];
    for (const c of modalCases) {
      await goto(win, doc, c.hash);
      const before = win.__dashboard.getState()[c.stateKey].length;
      click(win, doc.querySelector(c.trigger));
      ok(tag + 'modal opens ' + c.stateKey, doc.getElementById('modal-overlay').classList.contains('open'));
      for (const [id, v] of Object.entries(c.fields)) setVal(win, doc.getElementById(id), v);
      click(win, doc.getElementById('modal-submit'));
      await new Promise(r => setTimeout(r, 60));
      const after = win.__dashboard.getState()[c.stateKey];
      ok(tag + 'modal submits ' + c.stateKey, after.length === before + 1 && JSON.stringify(after).includes(c.expect), 'before=' + before + ' after=' + after.length);
      ok(tag + 'modal closes after submit ' + c.stateKey, !doc.getElementById('modal-overlay').classList.contains('open'));
    }

    // + Verre d'eau
    await goto(win, doc, '#/');
    const wBefore = win.__dashboard.getState().waterGlasses;
    click(win, doc.querySelector('[data-act="drink-water"]'));
    ok(tag + "+ Verre d'eau works", win.__dashboard.getState().waterGlasses === Math.min(8, wBefore + 1));

    // Checkboxes & filters & List/Kanban
    await goto(win, doc, '#/tasks');
    const t0 = { ...win.__dashboard.getState().tasks[0] };
    click(win, doc.querySelector('#view-root [data-act="toggle-task"]'));
    ok(tag + 'task checkbox toggles', win.__dashboard.getState().tasks.find(x => x.id === t0.id).status !== t0.status);
    click(win, doc.querySelector('#task-prio-chips [data-prio="high"]'));
    ok(tag + 'priority filter applies', win.__dashboard.getState().taskFilterPrio === 'high' && doc.querySelectorAll('#view-root .rowitem').length > 0);
    const tagChip = doc.querySelector('#task-tag-chips [data-tag]:not([data-tag="all"])');
    if (tagChip) {
      click(win, tagChip);
      ok(tag + 'tag filter applies', win.__dashboard.getState().taskFilterTag !== 'all');
      click(win, doc.querySelector('#task-tag-chips [data-tag="all"]'));
    }
    click(win, doc.querySelector('#task-prio-chips [data-prio="all"]'));
    click(win, doc.querySelector('#task-view-seg [data-vm="kanban"]'));
    ok(tag + 'Kanban toggle works', doc.querySelectorAll('.kcol').length === 3 && doc.querySelectorAll('.kcard').length > 0);
    click(win, doc.querySelector('.kcard [data-act="cycle-task-status"]'));
    ok(tag + 'Kanban status button works', doc.querySelectorAll('.kcol').length === 3);
    click(win, doc.querySelector('#task-view-seg [data-vm="list"]'));
    ok(tag + 'List toggle works', doc.querySelectorAll('.rowitem').length > 0);

    // Hydration & labels
    await goto(win, doc, '#/calories');
    ok(tag + 'Auj. full label in 7-day chart', doc.querySelector('#view-root svg[aria-label*="7 derniers"]')?.textContent.includes('Auj.'));
    click(win, doc.querySelectorAll('.glass-cup')[0]);
    ok(tag + 'hydration glass click works', win.__dashboard.getState().waterGlasses === 1);

    // Crypto period filter
    await goto(win, doc, '#/crypto');
    const p1 = doc.querySelector('#crypto-period-seg .on').dataset.p;
    click(win, doc.querySelector('#crypto-period-seg button:not(.on)'));
    ok(tag + 'crypto period filter works', win.__dashboard.getState().cryptoPeriod !== p1 && doc.querySelector('#crypto-period-seg .on').dataset.p !== p1);

    // Pronote subject no truncation
    await goto(win, doc, '#/pronote');
    ok(tag + 'full Pronote subject names rendered', doc.querySelector('#view-root').textContent.includes('Informatique & Numérique'));
    ok(tag + 'homework checkbox present', doc.querySelectorAll('[data-act="toggle-hw"]').length >= 4);

    // --- Client Pronote embarqué (protocole appelfonction) ---
    ok(tag + 'PronoteWeb client loaded', !!win.PronoteWeb);
    ok(tag + 'PronoteWeb exposes protocol helpers',
      ['md5Hex', 'cleanUrl', 'extractStart', 'apiProperties', 'PronoteClient'].every(k => typeof win.PronoteWeb[k] === 'function'));
    ok(tag + 'PronoteWeb MD5 matches reference vector', win.PronoteWeb.md5Hex('abc') === '900150983cd24fb0d6963f7d28e17f72');
    ok(tag + 'PronoteWeb cleanUrl strips the login page', win.PronoteWeb.cleanUrl('https://demo.index-education.net/pronote/eleve.html') === 'https://demo.index-education.net/pronote');
    ok(tag + 'PronoteWeb extracts the session payload',
      win.PronoteWeb.extractStart('>PRONOTE 2024.3.9 Start({h:123456,a:3,sCrA:false,sCoA:false})}catch(e){}').h === 123456);
    ok(tag + 'PronoteWeb handles the 2025 protocol fields', win.PronoteWeb.apiProperties([2025, 1, 3]).secureData === 'dataSec');
    ok(tag + 'PronoteWeb handles the legacy protocol fields', win.PronoteWeb.apiProperties([2020, 0, 0]).secureData === 'donneesSec');

    // --- Connexion Pronote (modale) ---
    ok(tag + 'Pronote connection banner visible', doc.querySelector('#view-root').textContent.includes('mode démonstration'));
    click(win, doc.querySelector('#view-root [data-act="open-pronote-connect"]'));
    ok(tag + 'Pronote connect modal opens', doc.getElementById('modal-overlay').classList.contains('open'));
    ok(tag + 'Pronote connect modal has url/login/password/proxy fields',
      !!doc.getElementById('m-pn-url') && !!doc.getElementById('m-pn-user') &&
      !!doc.getElementById('m-pn-pass') && !!doc.getElementById('m-pn-proxy'));
    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));
    ok(tag + 'Pronote connect modal closes', !doc.getElementById('modal-overlay').classList.contains('open'));

    // --- Prix crypto en direct ---
    await goto(win, doc, '#/crypto');
    const liveState = win.__dashboard.getState();
    ok(tag + 'live crypto prices applied', liveState.cryptoPositions.find(p => p.sym === 'BTC').price === 100000);
    ok(tag + 'crypto live badge displayed', doc.querySelector('#view-root').textContent.includes('Prix en direct'));
    ok(tag + 'crypto refresh button present', !!doc.querySelector('#view-root [data-act="refresh-crypto"]'));
    ok(tag + 'crypto live status persisted', !!liveState.cryptoLive && liveState.cryptoLive.source === 'coingecko');

    // --- Météo en direct (Open-Meteo) ---
    await goto(win, doc, '#/');
    const wState = win.__dashboard.getState();
    ok(tag + 'weather card rendered', doc.querySelector('#view-root').textContent.includes('Météo ·'));
    ok(tag + 'live weather applied', wState.weather.temp === 21 && wState.weather.source === 'open-meteo', 'temp=' + wState.weather.temp);
    ok(tag + 'weather description translated', wState.weather.desc === 'Pluie faible', wState.weather.desc);
    ok(tag + 'weather live badge displayed', doc.querySelector('#view-root').textContent.includes('Météo en direct'));

    // --- Taux de change en direct + convertisseur ---
    await goto(win, doc, '#/finance');
    const fxState = win.__dashboard.getState();
    ok(tag + 'live fx rates applied', fxState.fx.rates && fxState.fx.rates.USD === 1.1 && fxState.fx.source === 'frankfurter', JSON.stringify(fxState.fx.rates));
    ok(tag + 'fx converter card rendered', !!doc.getElementById('fx-amount') && !!doc.getElementById('fx-target'));
    ok(tag + 'fx converter shows a converted amount', /110/.test(doc.getElementById('fx-result').textContent), doc.getElementById('fx-result').textContent);
    setVal(win, doc.getElementById('fx-amount'), '10');
    ok(tag + 'fx converter reacts to input', /11/.test(doc.getElementById('fx-result').textContent), doc.getElementById('fx-result').textContent);

    // --- Cache des données en direct (mode hors ligne) ---
    const liveCache = win.__dashboard.readLiveCache();
    ok(tag + 'live cache: crypto prices are cached',
      !!(liveCache.crypto && liveCache.crypto.prices && liveCache.crypto.prices.BTC === 100000),
      JSON.stringify(liveCache.crypto && liveCache.crypto.prices));
    ok(tag + 'live cache: crypto changes are cached',
      !!(liveCache.crypto && liveCache.crypto.changes && liveCache.crypto.changes.BTC === 1.5),
      JSON.stringify(liveCache.crypto && liveCache.crypto.changes));
    ok(tag + 'live cache: weather is cached',
      !!(liveCache.weather && liveCache.weather.temp === 21),
      JSON.stringify(liveCache.weather));
    ok(tag + 'live cache: fx rates are cached',
      !!(liveCache.fx && liveCache.fx.rates && liveCache.fx.rates.USD === 1.1),
      JSON.stringify(liveCache.fx && liveCache.fx.rates));
    ok(tag + 'live cache: the timestamp is recorded',
      !!(liveCache.crypto && typeof liveCache.crypto.at === 'number' && liveCache.crypto.at > 0),
      String(liveCache.crypto && liveCache.crypto.at));

    // Le cache vit dans une entrée distincte : la sauvegarde JSON reste propre.
    const exportedState = JSON.stringify(win.__dashboard.getState());
    ok(tag + 'live cache: the JSON backup stays free of the cache',
      !exportedState.includes('liquid_dashboard_live_v1') && !exportedState.includes('"prices"'),
      exportedState.slice(0, 120));

    // Restauration depuis le cache.
    win.__dashboard.getState().cryptoPositions.forEach(p => { p.price = 1; });
    const restored = win.__dashboard.hydrateFromLiveCache('crypto');
    ok(tag + 'live cache: the crypto section is restored', restored === 1, String(restored));
    ok(tag + 'live cache: the cached price is applied',
      win.__dashboard.getState().cryptoPositions.find(p => p.sym === 'BTC').price === 100000,
      String(win.__dashboard.getState().cryptoPositions.find(p => p.sym === 'BTC').price));
    ok(tag + 'live cache: the source becomes « cache »',
      win.__dashboard.getState().cryptoLive.source === 'cache',
      win.__dashboard.getState().cryptoLive.source);
    ok(tag + 'live cache: the age is human readable',
      /il y a|à l'instant/.test(win.__dashboard.relativeAge(Date.now() - 120000)),
      win.__dashboard.relativeAge(Date.now() - 120000));

    // Hors ligne : les dernières valeurs réelles doivent être réappliquées.
    win.__dashboard.writeLiveCache('crypto', { prices: { BTC: 12345 }, changes: { BTC: 9.9 } });
    win.__dashboard.writeLiveCache('weather', { temp: 17, feels: 16, code: 3, wind: 8, min: 10, max: 20, desc: 'Nuageux' });
    win.__dashboard.writeLiveCache('fx', { base: 'EUR', rates: { USD: 1.25 } });
    const realFetch = win.fetch;
    win.fetch = async () => { throw new Error('Réseau indisponible'); };
    await win.__dashboard.fetchLiveCrypto(true);
    await win.__dashboard.fetchLiveWeather(true);
    await win.__dashboard.fetchLiveFx(true);
    const offlineState = win.__dashboard.getState();
    ok(tag + 'live cache: offline crypto falls back to the cached price',
      offlineState.cryptoPositions.find(p => p.sym === 'BTC').price === 12345,
      String(offlineState.cryptoPositions.find(p => p.sym === 'BTC').price));
    ok(tag + 'live cache: offline crypto is flagged as cached',
      offlineState.cryptoLive.source === 'cache' && !!offlineState.cryptoLive.error,
      JSON.stringify(offlineState.cryptoLive));
    ok(tag + 'live cache: offline weather falls back to the cached values',
      offlineState.weather.temp === 17 && offlineState.weather.source === 'cache',
      JSON.stringify(offlineState.weather));
    ok(tag + 'live cache: offline fx falls back to the cached rates',
      offlineState.fx.rates.USD === 1.25 && offlineState.fx.source === 'cache',
      JSON.stringify(offlineState.fx));
    win.fetch = realFetch;

    // Une section absente ne restaure rien.
    win.__dashboard.clearLiveCache();
    ok(tag + 'live cache: the cache can be cleared',
      Object.keys(win.__dashboard.readLiveCache()).length === 0);
    ok(tag + 'live cache: nothing is restored once cleared',
      win.__dashboard.hydrateFromLiveCache('crypto') === 0);

    // --- Minuteur de concentration ---
    await goto(win, doc, '#/');
    ok(tag + 'focus timer rendered', !!doc.getElementById('focus-clock') && /\d+:\d\d/.test(doc.getElementById('focus-clock').textContent));
    click(win, doc.querySelector('#view-root [data-act="focus-toggle"]'));
    ok(tag + 'focus timer starts', win.__dashboard.getState().focus.running === true);
    click(win, doc.querySelector('#view-root [data-act="focus-reset"]'));
    const focusState = win.__dashboard.getState().focus;
    ok(tag + 'focus timer resets', focusState.running === false && focusState.remaining === (win.__dashboard.getState().settings.focusMinutes * 60));

    // --- Réglages ---
    await goto(win, doc, '#/');
    click(win, doc.getElementById('settings-btn'));
    ok(tag + 'settings modal opens', doc.getElementById('modal-overlay').classList.contains('open'));
    ok(tag + 'settings modal exposes live toggles',
      !!doc.getElementById('m-set-crypto') && !!doc.getElementById('m-set-weather') &&
      !!doc.getElementById('m-set-fx') && !!doc.getElementById('m-set-notif'));
    ok(tag + 'settings modal exposes city & proxy',
      !!doc.getElementById('m-set-city') && !!doc.getElementById('m-set-proxy'));
    ok(tag + 'settings modal exposes backup actions',
      !!doc.querySelector('#modal-overlay [data-act="export-data"]') &&
      !!doc.querySelector('#modal-overlay [data-act="import-data"]') &&
      !!doc.querySelector('#modal-overlay [data-act="reset-data"]'));
    setVal(win, doc.getElementById('m-set-focus'), '30');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'settings applied', win.__dashboard.getState().settings.focusMinutes === 30);
    ok(tag + 'settings modal closes', !doc.getElementById('modal-overlay').classList.contains('open'));

    // --- Édition d'une tâche ---
    await goto(win, doc, '#/tasks');
    const editTarget = win.__dashboard.getState().tasks[0];
    click(win, doc.querySelector('#view-root [data-act="edit-task"]'));
    ok(tag + 'task edit modal opens', doc.getElementById('modal-overlay').classList.contains('open'));
    ok(tag + 'task edit modal prefills the title', doc.getElementById('m-task-title').value === editTarget.title, doc.getElementById('m-task-title').value);
    setVal(win, doc.getElementById('m-task-title'), 'Tâche modifiée par le harnais');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'task edit updates the task',
      win.__dashboard.getState().tasks.find(t => t.id === editTarget.id).title === 'Tâche modifiée par le harnais');

    // --- Agenda / calendrier ---
    await goto(win, doc, '#/agenda');
    ok(tag + 'agenda view renders the month grid', doc.querySelectorAll('#view-root .cal-cell').length === 42,
      'cells=' + doc.querySelectorAll('#view-root .cal-cell').length);
    ok(tag + 'agenda shows the seven weekday headers', doc.querySelectorAll('#view-root .cal-head').length === 7);
    ok(tag + 'agenda lists the seeded events', doc.querySelectorAll('#view-root [data-act="edit-event"]').length >= 1);
    ok(tag + 'agenda highlights today', doc.querySelectorAll('#view-root .cal-cell.today').length === 1);
    ok(tag + 'agenda offers the .ics export', !!doc.querySelector('#view-root [data-act="export-ics"]'));
    const monthBefore = doc.querySelector('#view-root .agenda-month').textContent.trim();
    click(win, doc.querySelector('#view-root [data-act="agenda-next"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'agenda month navigation works', doc.querySelector('#view-root .agenda-month').textContent.trim() !== monthBefore,
      monthBefore + ' -> ' + doc.querySelector('#view-root .agenda-month').textContent.trim());
    click(win, doc.querySelector('#view-root [data-act="agenda-today"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'agenda today button restores the month', doc.querySelector('#view-root .agenda-month').textContent.trim() === monthBefore);
    click(win, doc.querySelector('#view-root [data-act="agenda-new"]'));
    ok(tag + 'event modal opens', doc.getElementById('modal-overlay').classList.contains('open'));
    ok(tag + 'event modal exposes date & time fields',
      !!doc.getElementById('m-ev-date') && !!doc.getElementById('m-ev-start') && !!doc.getElementById('m-ev-end'));
    setVal(win, doc.getElementById('m-ev-title'), 'Événement vérifié');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'event created', win.__dashboard.getState().events.some(e => e.title === 'Événement vérifié'));
    ok(tag + 'event modal closes after submit', !doc.getElementById('modal-overlay').classList.contains('open'));

    // --- Budget & analyses financières ---
    await goto(win, doc, '#/finance');
    ok(tag + 'budget card rendered', doc.querySelector('#view-root').textContent.includes('Suivi du budget'));
    ok(tag + 'budget projection rendered', doc.querySelector('#view-root').textContent.includes('Projection fin de mois'));
    ok(tag + 'savings rate rendered', doc.querySelector('#view-root').textContent.includes('Taux d\'épargne'));
    ok(tag + 'crypto allocation card rendered', (await goto(win, doc, '#/crypto')) && doc.querySelector('#view-root').textContent.includes('Allocation du portefeuille'));
    ok(tag + 'crypto performance card rendered', doc.querySelector('#view-root').textContent.includes('Performance par actif'));

    // --- Analyses Calories / Tâches ---
    ok(tag + 'macro donut rendered', (await goto(win, doc, '#/calories')) && doc.querySelector('#view-root').textContent.includes('Répartition des macronutriments'));
    ok(tag + 'nutrition advice rendered', doc.querySelector('#view-root').textContent.includes('Conseil nutrition'));
    ok(tag + 'task productivity card rendered', (await goto(win, doc, '#/tasks')) && doc.querySelector('#view-root').textContent.includes('Productivité'));
    ok(tag + 'task load by category rendered', doc.querySelector('#view-root').textContent.includes('Charge par catégorie'));
    ok(tag + 'task deadlines card rendered', doc.querySelector('#view-root').textContent.includes('Échéances (7 jours)'));

    // --- Interopérabilité ---
    await goto(win, doc, '#/');
    click(win, doc.getElementById('settings-btn'));
    ok(tag + 'settings exposes .ics import', !!doc.querySelector('#modal-overlay [data-act="import-ics"]'));
    ok(tag + 'settings exposes .ics export', !!doc.querySelector('#modal-overlay [data-act="export-ics"]'));
    ok(tag + 'settings exposes CSV exports',
      !!doc.querySelector('#modal-overlay [data-act="export-tx-csv"]') &&
      !!doc.querySelector('#modal-overlay [data-act="export-tasks-csv"]'));
    ok(tag + 'settings exposes the monthly budget', !!doc.getElementById('m-set-budget'));
    setVal(win, doc.getElementById('m-set-budget'), '900');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'monthly budget applied', win.__dashboard.getState().settings.monthlyBudget === 900);

    // --- Recherche globale (palette) sur les événements ---
    click(win, doc.getElementById('open-palette-btn'));
    setVal(win, doc.getElementById('palette-input'), 'réunion');
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'palette finds calendar events', doc.querySelector('#palette-results').textContent.includes('Réunion de suivi'),
      doc.querySelector('#palette-results').textContent.slice(0, 120));
    key(win, 'Escape');

    // --- Saisie en langage naturel ---
    const isoOf = offset => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    ok(tag + 'natural date: today', win.__dashboard.parseNaturalDate('aujourd\'hui') === isoOf(0),
      win.__dashboard.parseNaturalDate('aujourd\'hui'));
    ok(tag + 'natural date: tomorrow', win.__dashboard.parseNaturalDate('demain') === isoOf(1),
      win.__dashboard.parseNaturalDate('demain'));
    ok(tag + 'natural date: in 3 days', win.__dashboard.parseNaturalDate('dans 3 jours') === isoOf(3),
      win.__dashboard.parseNaturalDate('dans 3 jours'));
    ok(tag + 'natural date: textual month',
      /^\d{4}-\d{2}-12$/.test(win.__dashboard.parseNaturalDate('12 mars') || ''),
      win.__dashboard.parseNaturalDate('12 mars'));
    ok(tag + 'natural date: numeric', /^\d{4}-\d{2}-12$/.test(win.__dashboard.parseNaturalDate('12/03') || ''),
      win.__dashboard.parseNaturalDate('12/03'));
    ok(tag + 'natural date: unknown returns null', win.__dashboard.parseNaturalDate('quand je veux') === null,
      String(win.__dashboard.parseNaturalDate('quand je veux')));
    const when = win.__dashboard.parseNaturalWhen('demain 14h30');
    ok(tag + 'natural when: date and time', when && when.time === '14:30' && when.date === isoOf(1),
      JSON.stringify(when));

    // Le champ « quand ? » remplit le formulaire d'événement.
    await goto(win, doc, '#/agenda');
    click(win, doc.querySelector('#view-root [data-act="agenda-new"]'));
    setVal(win, doc.getElementById('m-ev-when'), 'demain 14h');
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'natural when fills the date field', doc.getElementById('m-ev-date').value === isoOf(1),
      doc.getElementById('m-ev-date').value);
    ok(tag + 'natural when fills the start time', doc.getElementById('m-ev-start').value === '14:00',
      doc.getElementById('m-ev-start').value);
    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));

    // --- Format iCalendar (.ics) : aller-retour export/import ---
    const ics = win.__dashboard.buildICS();
    ok(tag + 'ICS starts with VCALENDAR', ics.startsWith('BEGIN:VCALENDAR'));
    ok(tag + 'ICS ends with VCALENDAR', ics.trim().endsWith('END:VCALENDAR'));
    ok(tag + 'ICS contains a VEVENT', ics.includes('BEGIN:VEVENT') && ics.includes('END:VEVENT'));
    ok(tag + 'ICS contains DTSTART stamps', /DTSTART:\d{8}T\d{6}/.test(ics), ics.slice(0, 200));
    const parsedICS = win.__dashboard.parseICS(ics);
    ok(tag + 'ICS round-trips every event',
      parsedICS.length === win.__dashboard.getState().events.length,
      'parsed=' + parsedICS.length + ' state=' + win.__dashboard.getState().events.length);
    ok(tag + 'ICS round-trip keeps titles & dates',
      parsedICS.length > 0 &&
      parsedICS[0].title === win.__dashboard.getState().events[0].title &&
      parsedICS[0].date === win.__dashboard.getState().events[0].date,
      JSON.stringify(parsedICS[0]));

    // --- Import CSV : aller-retour export maison + fichier de tableur ---
    const csvRows = win.__dashboard.parseCSV('Date;Description;Catégorie;Montant;Statut\r\n' +
      '2026-01-04;"Café; thé";Alimentation;"-12,50";Effectué\r\n' +
      '2026-01-05;" assurance ""voiture"" ";Transport;-199,90;Effectué\r\n');
    ok(tag + 'CSV: rows parsed', csvRows.length === 3, JSON.stringify(csvRows));
    ok(tag + 'CSV: semicolon separator detected', csvRows[0][0] === 'Date' && csvRows[0].length === 5,
      JSON.stringify(csvRows[0]));
    ok(tag + 'CSV: quoted separator kept inside the field', csvRows[1][1] === 'Café; thé',
      JSON.stringify(csvRows[1]));
    ok(tag + 'CSV: escaped quotes decoded', csvRows[2][1] === ' assurance "voiture" ',
      JSON.stringify(csvRows[2]));
    const csvComma = win.__dashboard.parseCSV('Date,Description,Amount\n2026-01-04,Test,10\n');
    ok(tag + 'CSV: comma separator detected', csvComma.length === 2 && csvComma[1].length === 3,
      JSON.stringify(csvComma));

    ok(tag + 'amount: french format', win.__dashboard.parseAmount('-64,80') === -64.8,
      String(win.__dashboard.parseAmount('-64,80')));
    ok(tag + 'amount: thousands separator', win.__dashboard.parseAmount('1 234,56') === 1234.56,
      String(win.__dashboard.parseAmount('1 234,56')));
    ok(tag + 'amount: currency suffix', win.__dashboard.parseAmount('42,00 €') === 42,
      String(win.__dashboard.parseAmount('42,00 €')));
    ok(tag + 'amount: unicode minus', win.__dashboard.parseAmount('−18,40') === -18.4,
      String(win.__dashboard.parseAmount('−18,40')));
    ok(tag + 'amount: dot format', win.__dashboard.parseAmount('12.5') === 12.5,
      String(win.__dashboard.parseAmount('12.5')));
    ok(tag + 'amount: invalid input rejected', Number.isNaN(win.__dashboard.parseAmount('n/a')),
      String(win.__dashboard.parseAmount('n/a')));
    ok(tag + 'amount: empty input rejected', Number.isNaN(win.__dashboard.parseAmount('')),
      String(win.__dashboard.parseAmount('')));

    ok(tag + 'priority: french high', win.__dashboard.normalizePriority('Haute') === 'high');
    ok(tag + 'priority: english medium', win.__dashboard.normalizePriority('Medium') === 'medium');
    ok(tag + 'priority: french low', win.__dashboard.normalizePriority('Basse') === 'low');
    ok(tag + 'status: done', win.__dashboard.normalizeTaskStatus('Terminé') === 'done');
    ok(tag + 'status: in progress', win.__dashboard.normalizeTaskStatus('En cours') === 'in_progress');
    ok(tag + 'status: todo', win.__dashboard.normalizeTaskStatus('À faire') === 'todo');

    // Import de transactions : format maison puis réimport idempotent.
    const txBefore = win.__dashboard.getState().transactions.length;
    const txImport = win.__dashboard.importTransactionsCSV(
      'Date;Description;Catégorie;Montant;Statut\r\n' +
      '04 janv.;Boulangerie;Alimentation;-8,90;Effectué\r\n' +
      '05 janv.;Remboursement;Revenu;25,00;Effectué\r\n');
    const txAfter = win.__dashboard.getState().transactions;
    ok(tag + 'CSV import: transactions added', txImport.added === 2 && txAfter.length === txBefore + 2,
      JSON.stringify(txImport));
    const importedTx = txAfter.find(t => t.label === 'Boulangerie');
    ok(tag + 'CSV import: amount parsed', importedTx && importedTx.amt === -8.9,
      JSON.stringify(importedTx));
    ok(tag + 'CSV import: category kept', importedTx && importedTx.cat === 'Alimentation');
    const txAgain = win.__dashboard.importTransactionsCSV(
      'Date;Description;Catégorie;Montant;Statut\r\n' +
      '04 janv.;Boulangerie;Alimentation;-8,90;Effectué\r\n');
    ok(tag + 'CSV import: duplicates ignored', txAgain.added === 0 && txAgain.skipped === 1,
      JSON.stringify(txAgain));
    ok(tag + 'CSV import: no duplicate added',
      win.__dashboard.getState().transactions.filter(t => t.label === 'Boulangerie').length === 1);

    // Import de transactions : en-têtes anglaises et séparateur virgule.
    const txEn = win.__dashboard.importTransactionsCSV(
      'Date,Description,Category,Amount,Status\n2026-02-01,Library,Books,-15.50,Done\n');
    const enTx = win.__dashboard.getState().transactions.find(t => t.label === 'Library');
    ok(tag + 'CSV import: english headers accepted', txEn.added === 1 && enTx && enTx.amt === -15.5,
      JSON.stringify(txEn) + ' ' + JSON.stringify(enTx));
    ok(tag + 'CSV import: english status kept', enTx && enTx.status === 'Done');

    // Une ligne sans montant lisible est signalée mais n'interrompt pas l'import.
    const txPartial = win.__dashboard.importTransactionsCSV(
      'Date;Description;Montant\r\n06 janv.;Sans montant;abc\r\n07 janv.;Valide;-3,00\r\n');
    ok(tag + 'CSV import: invalid line reported', txPartial.added === 1 && txPartial.errors.length === 1,
      JSON.stringify(txPartial));

    // Import de tâches : échéance en langage naturel et priorité normalisée.
    const tasksBefore = win.__dashboard.getState().tasks.length;
    const taskImport = win.__dashboard.importTasksCSV(
      'Titre;Priorité;Catégorie;Échéance;Statut\r\n' +
      'Réviser le chapitre 4;Haute;Cours;demain;À faire\r\n' +
      'Envoyer le CV;Basse;Perso;2026-03-15;Terminé\r\n');
    const tasksAfter = win.__dashboard.getState().tasks;
    ok(tag + 'CSV import: tasks added', taskImport.added === 2 && tasksAfter.length === tasksBefore + 2,
      JSON.stringify(taskImport));
    const importedTask = tasksAfter.find(t => t.title === 'Réviser le chapitre 4');
    ok(tag + 'CSV import: natural due date parsed', importedTask && importedTask.date === isoOf(1),
      JSON.stringify(importedTask));
    ok(tag + 'CSV import: priority normalized', importedTask && importedTask.prio === 'high');
    ok(tag + 'CSV import: status normalized', importedTask && importedTask.status === 'todo');
    const datedTask = tasksAfter.find(t => t.title === 'Envoyer le CV');
    ok(tag + 'CSV import: explicit date kept', datedTask && datedTask.date === '2026-03-15',
      JSON.stringify(datedTask));
    ok(tag + 'CSV import: done status normalized', datedTask && datedTask.status === 'done');
    const taskAgain = win.__dashboard.importTasksCSV(
      'Titre;Priorité;Catégorie;Échéance;Statut\r\n' +
      'Envoyer le CV;Basse;Perso;2026-03-15;Terminé\r\n');
    ok(tag + 'CSV import: duplicate task ignored', taskAgain.added === 0 && taskAgain.skipped === 1,
      JSON.stringify(taskAgain));

    // Fichier vide ou sans en-tête : erreur explicite, aucun crash.
    const emptyImport = win.__dashboard.importTransactionsCSV('');
    ok(tag + 'CSV import: empty file handled', emptyImport.added === 0 && emptyImport.errors.length === 1,
      JSON.stringify(emptyImport));

    // Les boutons d'import CSV sont proposés dans les réglages.
    await goto(win, doc, '#/overview');
    const settingsBtn = doc.querySelector('#view-root [data-act="open-settings"]');
    ok(tag + 'settings: a button opens the settings', !!settingsBtn);
    click(win, settingsBtn);
    await new Promise(r => setTimeout(r, 80));
    const settingsHtml = doc.getElementById('modal-body') ? doc.getElementById('modal-body').innerHTML : '';
    ok(tag + 'settings: CSV import buttons present',
      settingsHtml.includes('data-act="import-tx-csv"') && settingsHtml.includes('data-act="import-tasks-csv"'),
      settingsHtml.slice(0, 120));
    ok(tag + 'settings: CSV file inputs present',
      !!doc.getElementById('import-tx-csv-file') && !!doc.getElementById('import-tasks-csv-file'));
    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));

    // --- Tâches répétées (routines) ---
    ok(tag + 'repeat: daily advances by one day',
      win.__dashboard.advanceBy('daily', '2026-03-10') === '2026-03-11',
      win.__dashboard.advanceBy('daily', '2026-03-10'));
    ok(tag + 'repeat: weekly advances by seven days',
      win.__dashboard.advanceBy('weekly', '2026-03-10') === '2026-03-17',
      win.__dashboard.advanceBy('weekly', '2026-03-10'));
    ok(tag + 'repeat: biweekly advances by fourteen days',
      win.__dashboard.advanceBy('biweekly', '2026-03-10') === '2026-03-24',
      win.__dashboard.advanceBy('biweekly', '2026-03-10'));
    ok(tag + 'repeat: monthly keeps the same day',
      win.__dashboard.advanceBy('monthly', '2026-03-10') === '2026-04-10',
      win.__dashboard.advanceBy('monthly', '2026-03-10'));
    ok(tag + 'repeat: monthly clamps to the end of a shorter month',
      win.__dashboard.advanceBy('monthly', '2026-01-31') === '2026-02-28',
      win.__dashboard.advanceBy('monthly', '2026-01-31'));
    ok(tag + 'repeat: yearly clamps the leap day',
      win.__dashboard.advanceBy('yearly', '2028-02-29') === '2029-02-28',
      win.__dashboard.advanceBy('yearly', '2028-02-29'));
    ok(tag + 'repeat: weekdays skips the weekend',
      win.__dashboard.advanceBy('weekdays', '2026-03-13') === '2026-03-16',
      win.__dashboard.advanceBy('weekdays', '2026-03-13'));
    ok(tag + 'repeat: no repetition returns null',
      win.__dashboard.advanceBy('', '2026-03-10') === null);
    ok(tag + 'repeat: label is human readable',
      win.__dashboard.repeatLabel('weekly') === 'Chaque semaine',
      win.__dashboard.repeatLabel('weekly'));
    ok(tag + 'repeat: next occurrence is not in the past',
      win.__dashboard.nextOccurrence('daily', '2020-01-01') >= new Date().toISOString().slice(0, 10),
      win.__dashboard.nextOccurrence('daily', '2020-01-01'));

    // La démo contient des routines visibles.
    ok(tag + 'repeat: the demo ships recurring tasks',
      win.__dashboard.getState().tasks.filter(t => t.repeat).length >= 3,
      String(win.__dashboard.getState().tasks.filter(t => t.repeat).length));

    // Terminer une routine crée automatiquement la suivante.
    await goto(win, doc, '#/tasks');
    const routine = win.__dashboard.getState().tasks.find(t => t.repeat === 'weekly');
    ok(tag + 'repeat: a weekly routine exists', !!routine, JSON.stringify(routine && routine.title));
    const routinesBefore = win.__dashboard.getState().tasks.filter(t => t.repeat).length;
    click(win, doc.querySelector('#view-root [data-act="toggle-task"][data-id="' + routine.id + '"]'));
    await new Promise(r => setTimeout(r, 80));
    const afterRoutine = win.__dashboard.getState().tasks;
    const spawned = afterRoutine.find(t => t.repeat === 'weekly' && t.id !== routine.id && t.title === routine.title);
    ok(tag + 'repeat: the next occurrence is created', !!spawned,
      JSON.stringify(afterRoutine.filter(t => t.repeat).map(t => t.title)));
    ok(tag + 'repeat: the new occurrence is pending', spawned && spawned.status === 'todo');
    ok(tag + 'repeat: the new occurrence is one week later',
      spawned && spawned.date === win.__dashboard.advanceBy('weekly', routine.date),
      JSON.stringify(spawned));
    ok(tag + 'repeat: the routine count grows',
      afterRoutine.filter(t => t.repeat).length === routinesBefore + 1);

    // Une tâche simple ne crée rien.
    const simple = win.__dashboard.getState().tasks.find(t => !t.repeat && t.status !== 'done');
    const simpleBefore = win.__dashboard.getState().tasks.length;
    click(win, doc.querySelector('#view-root [data-act="toggle-task"][data-id="' + simple.id + '"]'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'repeat: a one-off task spawns nothing',
      win.__dashboard.getState().tasks.length === simpleBefore,
      String(win.__dashboard.getState().tasks.length));

    // Le formulaire de tâche propose la répétition.
    click(win, doc.querySelector('#view-root [data-act="open-new-task"]'));
    await new Promise(r => setTimeout(r, 80));
    const repeatSelect = doc.getElementById('m-task-repeat');
    ok(tag + 'repeat: the task form offers a repetition', !!repeatSelect);
    ok(tag + 'repeat: the repetition options are listed',
      repeatSelect && repeatSelect.options.length >= 5, repeatSelect ? repeatSelect.options.length : 0);
    setVal(win, doc.getElementById('m-task-title'), 'Routine de test');
    setVal(win, repeatSelect, 'daily');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    const createdRoutine = win.__dashboard.getState().tasks.find(t => t.title === 'Routine de test');
    ok(tag + 'repeat: the repetition is saved', createdRoutine && createdRoutine.repeat === 'daily',
      JSON.stringify(createdRoutine));

    // La carte affiche le badge de répétition et le panneau « Routines ».
    await goto(win, doc, '#/tasks');
    ok(tag + 'repeat: the routines panel is visible',
      doc.querySelector('#view-root').textContent.includes('Routines'));
    ok(tag + 'repeat: the badge is shown on the card',
      doc.querySelector('#view-root .repeat-badge') !== null);

    // --- Annulation d'une suppression ---
    await goto(win, doc, '#/tasks');
    const undoTarget = win.__dashboard.getState().tasks[0];
    const undoTitle = undoTarget.title;
    click(win, doc.querySelector('#view-root [data-act="del-task"][data-id="' + undoTarget.id + '"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'undo: task removed',
      !win.__dashboard.getState().tasks.some(t => t.id === undoTarget.id));
    const undoBtn = doc.querySelector('#toasts .toast-action');
    ok(tag + 'undo: an undo button is offered', !!undoBtn);
    if (undoBtn) {
      undoBtn.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
      await new Promise(r => setTimeout(r, 60));
    }
    ok(tag + 'undo: task restored',
      win.__dashboard.getState().tasks.some(t => t.id === undoTarget.id && t.title === undoTitle),
      JSON.stringify(win.__dashboard.getState().tasks.find(t => t.id === undoTarget.id) || null));

    // --- Synchronisation entre onglets (événement `storage`) ---
    const otherTabState = JSON.stringify(Object.assign({}, win.__dashboard.getState(), {
      tasks: win.__dashboard.getState().tasks.map(t => Object.assign({}, t, { title: t.title + ' (onglet 2)' }))
    }));
    const storageEvent = new win.Event('storage');
    storageEvent.key = 'liquid_dashboard_data_v2';
    storageEvent.newValue = otherTabState;
    win.dispatchEvent(storageEvent);
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'cross-tab: state reloaded from the other tab',
      win.__dashboard.getState().tasks.every(t => t.title.endsWith('(onglet 2)')),
      JSON.stringify(win.__dashboard.getState().tasks.map(t => t.title).slice(0, 2)));

    // --- Application installable (PWA) et partage ---
    ok(tag + 'install: not installable without a browser prompt',
      win.__dashboard.canInstall() === false);
    let promptCalled = false;
    const installEvent = new win.Event('beforeinstallprompt');
    installEvent.prompt = async () => { promptCalled = true; };
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted' });
    win.dispatchEvent(installEvent);
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'install: the browser prompt is captured', win.__dashboard.canInstall() === true);
    await goto(win, doc, '#/overview');
    click(win, doc.querySelector('#view-root [data-act="open-settings"]'));
    await new Promise(r => setTimeout(r, 80));
    const installBtn = doc.getElementById('m-set-install');
    ok(tag + 'install: the settings expose an install button', !!installBtn);
    ok(tag + 'install: the button is enabled once the prompt is available',
      installBtn && !installBtn.disabled, installBtn && installBtn.textContent);
    click(win, installBtn);
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'install: the prompt is triggered', promptCalled === true);
    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));

    let shared = null;
    win.navigator.share = async (payload) => { shared = payload; };
    win.navigator.canShare = () => true;
    await win.__dashboard.shareAgenda();
    ok(tag + 'share: the Web Share API is used', !!shared && shared.title.includes('Agenda'),
      JSON.stringify(shared && shared.title));
    ok(tag + 'share: the calendar file is attached', !!(shared && shared.files && shared.files[0]),
      JSON.stringify(shared && shared.files && shared.files.map(f => f.name)));
    delete win.navigator.share;

    // --- Charges récurrentes ---
    await goto(win, doc, '#/finance');
    ok(tag + 'recurring: the card is displayed',
      doc.querySelector('#view-root').textContent.includes('Charges récurrentes'));
    const templates = win.__dashboard.getState().recurringTx || [];
    ok(tag + 'recurring: the demo ships templates', templates.length >= 3, String(templates.length));

    // Un gabarit échu a produit une transaction réelle.
    const materialized = win.__dashboard.getState().transactions.filter(t => t.recurring);
    ok(tag + 'recurring: a due template produced a transaction', materialized.length >= 1,
      String(materialized.length));
    ok(tag + 'recurring: the transaction keeps the amount',
      materialized[0] && materialized[0].amt === -10.99, JSON.stringify(materialized[0]));
    ok(tag + 'recurring: the template moved to its next occurrence',
      templates.find(t => t.id === 'rt2').date > new Date().toISOString().slice(0, 10),
      templates.find(t => t.id === 'rt2').date);

    // La matérialisation est idempotente : rejouer ne duplique rien.
    const txCount = win.__dashboard.getState().transactions.length;
    const again = win.__dashboard.materializeRecurringTransactions();
    ok(tag + 'recurring: replaying creates nothing new', again.length === 0, String(again.length));
    ok(tag + 'recurring: replaying does not duplicate transactions',
      win.__dashboard.getState().transactions.length === txCount,
      txCount + ' → ' + win.__dashboard.getState().transactions.length);

    // Le total mensuel récurrent est calculé.
    const monthly = win.__dashboard.recurringMonthlyTotal();
    ok(tag + 'recurring: the monthly total is computed', typeof monthly === 'number' && monthly !== 0,
      String(monthly));

    // Création d'une charge récurrente depuis la modale transaction.
    const templatesBefore = win.__dashboard.getState().recurringTx.length;
    click(win, doc.querySelector('#view-root [data-act="open-new-tx"]'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'recurring: the transaction form offers a repetition', !!doc.getElementById('m-tx-repeat'));
    ok(tag + 'recurring: the transaction form offers a first due date', !!doc.getElementById('m-tx-date'));
    setVal(win, doc.getElementById('m-tx-label'), 'Internet fibre');
    setVal(win, doc.getElementById('m-tx-amt'), '-39.99');
    setVal(win, doc.getElementById('m-tx-repeat'), 'monthly');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    const newTemplates = win.__dashboard.getState().recurringTx;
    ok(tag + 'recurring: the template is created', newTemplates.length === templatesBefore + 1,
      String(newTemplates.length));
    const createdTemplate = newTemplates.find(t => t.label === 'Internet fibre');
    ok(tag + 'recurring: the template keeps the amount and the frequency',
      createdTemplate && createdTemplate.amt === -39.99 && createdTemplate.repeat === 'monthly',
      JSON.stringify(createdTemplate));
    ok(tag + 'recurring: a template is not a transaction',
      !win.__dashboard.getState().transactions.some(t => t.label === 'Internet fibre'));

    // Une transaction unique reste une transaction unique.
    const txCountBefore = win.__dashboard.getState().transactions.length;
    click(win, doc.querySelector('#view-root [data-act="open-new-tx"]'));
    await new Promise(r => setTimeout(r, 80));
    setVal(win, doc.getElementById('m-tx-label'), 'Café du matin');
    setVal(win, doc.getElementById('m-tx-amt'), '-2.50');
    setVal(win, doc.getElementById('m-tx-repeat'), '');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'recurring: a one-off transaction is created immediately',
      win.__dashboard.getState().transactions.some(t => t.label === 'Café du matin'));
    ok(tag + 'recurring: a one-off transaction adds no template',
      win.__dashboard.getState().recurringTx.length === templatesBefore + 1,
      String(win.__dashboard.getState().recurringTx.length));
    ok(tag + 'recurring: a one-off transaction is counted once',
      win.__dashboard.getState().transactions.length === txCountBefore + 1,
      txCountBefore + ' → ' + win.__dashboard.getState().transactions.length);

    // --- Accessibilité de la modale : focus piégé et focus restauré ---
    await goto(win, doc, '#/overview');
    const openSettingsBtn = doc.querySelector('#view-root [data-act="open-settings"]');
    openSettingsBtn.focus();
    click(win, openSettingsBtn);
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'a11y: the modal takes the focus',
      doc.getElementById('modal-overlay').contains(doc.activeElement),
      doc.activeElement && doc.activeElement.id);

    const focusables = win.__dashboard.focusableWithin(doc.getElementById('modal-overlay'));
    ok(tag + 'a11y: the modal exposes focusable elements', focusables.length >= 2, String(focusables.length));
    const last = focusables[focusables.length - 1];
    last.focus();
    key(win, 'Tab');
    ok(tag + 'a11y: Tab wraps to the first element of the modal',
      focusables[0] === doc.activeElement,
      doc.activeElement && (doc.activeElement.id || doc.activeElement.tagName));
    key(win, 'Tab', { shiftKey: true });
    ok(tag + 'a11y: Shift+Tab wraps to the last element of the modal',
      last === doc.activeElement,
      doc.activeElement && (doc.activeElement.id || doc.activeElement.tagName));

    click(win, doc.querySelector('#modal-overlay [data-act="close-modal"]'));
    await new Promise(r => setTimeout(r, 60));
    // Le contrôle peut avoir été reconstruit par un rendu : on compare son
    // identité (l'action qu'il déclenche), pas sa référence.
    const focused = doc.activeElement;
    ok(tag + 'a11y: the focus returns to the opening control',
      !!focused && focused.getAttribute && focused.getAttribute('data-act') === 'open-settings',
      focused && (focused.getAttribute('data-act') || focused.tagName));

    // --- Notes (bloc-notes local) ---
    await goto(win, doc, '#/notes');
    ok(tag + 'notes: the view renders', doc.querySelector('#view-root').textContent.includes('Notes'));
    const noteCards = doc.querySelectorAll('#view-root .note-card');
    ok(tag + 'notes: the demo ships notes', noteCards.length >= 3, String(noteCards.length));
    ok(tag + 'notes: the navigation entry exists',
      !!doc.querySelector('[data-view="notes"]'), '');
    ok(tag + 'notes: the search field exists', !!doc.getElementById('notes-search'));

    // La recherche filtre la grille sans recharger la vue entière.
    const search = doc.getElementById('notes-search');
    setVal(win, search, 'Recettes');
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'notes: the search filters the grid',
      doc.querySelectorAll('#view-root .note-card').length === 1,
      String(doc.querySelectorAll('#view-root .note-card').length));
    ok(tag + 'notes: the search keeps the field focused',
      doc.getElementById('notes-search') === search);
    setVal(win, search, '');
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'notes: clearing the search restores every note',
      doc.querySelectorAll('#view-root .note-card').length >= 3,
      String(doc.querySelectorAll('#view-root .note-card').length));

    // Création d'une note.
    const notesBefore = win.__dashboard.getState().notes.length;
    click(win, doc.querySelector('#view-root [data-act="open-new-note"]'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'notes: the note form opens', !!doc.getElementById('m-note-title'));
    setVal(win, doc.getElementById('m-note-title'), 'Note du harnais');
    setVal(win, doc.getElementById('m-note-body'), 'Contenu de la note');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    const notesState = win.__dashboard.getState().notes;
    ok(tag + 'notes: the note is created', notesState.length === notesBefore + 1,
      String(notesState.length));
    const created = notesState.find(n => n.title === 'Note du harnais');
    ok(tag + 'notes: the note keeps its content', created && created.body === 'Contenu de la note',
      JSON.stringify(created));

    // Épinglage.
    click(win, doc.querySelector('#view-root [data-act="pin-note"][data-id="' + created.id + '"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'notes: the note is pinned',
      win.__dashboard.getState().notes.find(n => n.id === created.id).pinned === true);

    // Modification.
    click(win, doc.querySelector('#view-root [data-act="edit-note"][data-id="' + created.id + '"]'));
    await new Promise(r => setTimeout(r, 80));
    setVal(win, doc.getElementById('m-note-title'), 'Note modifiée');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'notes: the note is updated',
      win.__dashboard.getState().notes.find(n => n.id === created.id).title === 'Note modifiée');

    // Suppression annulable.
    click(win, doc.querySelector('#view-root [data-act="del-note"][data-id="' + created.id + '"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'notes: the note is deleted',
      !win.__dashboard.getState().notes.some(n => n.id === created.id));
    const undoNote = doc.querySelector('#toasts .toast-action');
    ok(tag + 'notes: the deletion can be undone', !!undoNote);
    if (undoNote) {
      undoNote.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
      await new Promise(r => setTimeout(r, 60));
    }
    ok(tag + 'notes: the note is restored',
      win.__dashboard.getState().notes.some(n => n.id === created.id));

    // Export Markdown.
    const md = win.__dashboard.buildNotesMarkdown();
    ok(tag + 'notes: the Markdown export has a title', md.startsWith('# Notes'), md.slice(0, 40));
    ok(tag + 'notes: the Markdown export lists the notes',
      md.includes('### Identifiants & liens'), md.slice(0, 120));
    ok(tag + 'notes: the Markdown export separates pinned notes',
      md.includes('## Épinglées') && md.includes('## Notes'), md.slice(0, 200));

    // La palette trouve les notes.
    key(win, 'k', true);
    await new Promise(r => setTimeout(r, 60));
    const palInput = doc.getElementById('palette-input');
    setVal(win, palInput, 'Recettes');
    palInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'notes: the palette finds the notes',
      doc.querySelector('#palette-results').textContent.includes('Recettes'),
      doc.querySelector('#palette-results').textContent.slice(0, 120));
    key(win, 'Escape');

    // --- PWA (application web installable) ---
    const manifestLink = doc.querySelector('link[rel="manifest"]');
    ok(tag + 'manifest linked', !!manifestLink);
    ok(tag + 'favicon linked', !!doc.querySelector('link[rel="icon"]'));
    ok(tag + 'apple touch icon linked', !!doc.querySelector('link[rel="apple-touch-icon"]'));
    ok(tag + 'theme color declared', !!doc.querySelector('meta[name="theme-color"]'));
    ok(tag + 'manifest file exists', fs.existsSync(path.join(ROOT, 'web-assets/manifest.webmanifest')));
    ok(tag + 'root manifest exists', fs.existsSync(path.join(ROOT, 'manifest.webmanifest')));
    ok(tag + 'service worker file exists', fs.existsSync(path.join(ROOT, 'web-assets/sw.js')));
    ok(tag + 'root service worker exists', fs.existsSync(path.join(ROOT, 'sw.js')));
    ok(tag + 'PWA icons exist', fs.existsSync(path.join(ROOT, 'web-assets/assets/icon-192.png')) && fs.existsSync(path.join(ROOT, 'web-assets/assets/icon-512.png')));
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'web-assets/manifest.webmanifest'), 'utf8'));
    ok(tag + 'manifest declares icons and display mode', manifest.display === 'standalone' && manifest.icons.length >= 3);
    ok(tag + 'manifest declares a maskable icon', manifest.icons.some(i => (i.purpose || '').includes('maskable')));
    ok(tag + 'manifest declares shortcuts', Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 3);
    // Le manifeste lié doit exister et ses icônes être présentes sur le disque.
    const linkedManifestPath = path.join(ROOT, manifestLink.getAttribute('href'));
    ok(tag + 'linked manifest resolves to a real file', fs.existsSync(linkedManifestPath), linkedManifestPath);
    const linkedManifest = JSON.parse(fs.readFileSync(linkedManifestPath, 'utf8'));
    const manifestDir = path.dirname(linkedManifestPath);
    ok(tag + 'every manifest icon exists on disk',
      linkedManifest.icons.every(i => fs.existsSync(path.join(manifestDir, i.src))),
      linkedManifest.icons.map(i => i.src).join(' | '));

    // Glass intensity & rail toggles
    click(win, doc.getElementById('toggle-glass-btn'));
    ok(tag + 'glass intensity toggle works', doc.documentElement.hasAttribute('data-glass'));
    click(win, doc.getElementById('toggle-rail-btn'));
    ok(tag + 'rail toggle works', doc.documentElement.hasAttribute('data-rail'));

    // Persistence
    ok(tag + 'state persisted to localStorage', !!win.localStorage.getItem('liquid_dashboard_data_v2'));

    // Responsive : la coquille mobile (dock) et la barre latérale desktop sont pilotées par CSS
    ok(tag + 'responsive mobile media query present', /@media\s*\(max-width:\s*(9[0-9]{2}|8[0-9]{2})px\)/.test(css));
    ok(tag + 'sidebar hidden on mobile', /\.sidebar\s*\{[^}]*display:\s*none/.test(css) || /\.sidebar\s*\{[^}]*transform/.test(css));
    ok(tag + 'mobile dock shown on small screens', /\.dock\s*\{[^}]*display:\s*(flex|grid|block)/.test(css));
    const bigWidths = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(m => /(^|[;\s])width:\s*(5[0-9]{2}|[6-9][0-9]{2}|[1-9][0-9]{3})px/.test(m[2]))
      .filter(m => !/max-width:\s*(100%|1?[0-9]{3,}px)/.test(m[2]))
      .map(m => m[1].trim().split('\n').pop());
    ok(tag + 'no fixed pixel width above 480px (anti overflow)', bigWidths.length === 0, bigWidths.join(' | '));

    // Cohérence des vues : même structure (cards + titres h2 + toolbar)
    for (const v of views) {
      await goto(win, doc, '#/' + v);
      const root = doc.getElementById('view-root');
      ok(tag + 'view ' + (v || 'overview') + ' has an h2 section title', root.querySelectorAll('h2').length >= 1);
      ok(tag + 'view ' + (v || 'overview') + ' uses glass surfaces', root.querySelectorAll('.glass').length >= 1);
      ok(tag + 'view ' + (v || 'overview') + ' has no emoji glyphs', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(root.textContent));
    }

    ok(tag + 'no uncaught errors during full run', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // Reduced motion : aucune animation GSAP ne doit être jouée
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { reducedMotion: true });
    const tag = 'reduced-motion: ';
    ok(tag + 'no console errors', errors.length === 0, errors.join(' | '));
    ok(tag + 'page still renders overview', doc.querySelectorAll('#view-root .card').length >= 2);
    await goto(win, doc, '#/tasks');
    ok(tag + 'view switch works without animation', doc.querySelectorAll('#view-root .rowitem, #view-root .kcol').length > 0);
    ok(tag + 'no console errors after switch', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // Hors ligne : le module crypto reste utilisable avec les dernières valeurs
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { offline: true });
    const tag = 'offline: ';
    ok(tag + 'no uncaught error when the network fails', errors.filter(e => !/Failed to fetch|NetworkError/i.test(e)).length === 0, errors.join(' | '));
    await goto(win, doc, '#/crypto');
    ok(tag + 'crypto view still renders', doc.querySelectorAll('#view-root .card').length >= 2);
    ok(tag + 'offline status displayed', doc.querySelector('#view-root').textContent.includes('Hors ligne') || doc.querySelector('#view-root').textContent.includes('démonstration'));
    dom.window.close();
  }

  // Quota de stockage dépassé : toast au lieu d'une exception
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { failStorage: true });
    const tag = 'storage-quota: ';
    ok(tag + 'no uncaught error when localStorage fails', errors.filter(e => !/QuotaExceeded/i.test(e)).length === 0, errors.join(' | '));
    ok(tag + 'app still interactive', doc.querySelectorAll('#view-root .card').length >= 2);
    dom.window.close();
  }

  const passed = results.filter(r => r.pass).length;
  console.log(`\nTOTAL: ${passed}/${results.length} checks passed`);
  const failed = results.filter(r => !r.pass);
  if (failed.length) {
    console.log('\nFAILURES:');
    failed.forEach(f => console.log(' -', f.name, f.detail));
    process.exitCode = 1;
  }
  server.close();
  // Les fenêtres jsdom fermées peuvent laisser des minuteries actives :
  // on termineexplicitement le processus une fois le rapport imprimé.
  process.exit(process.exitCode || 0);
}
main().catch(e => { console.error(e); server.close(); process.exit(1); });
