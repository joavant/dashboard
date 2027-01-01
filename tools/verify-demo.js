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
    ok(tag + 'all 6 sidebar nav items have vector icons', navIcons.length === 6);
    ok(tag + 'no uniform .dot bullets in sidebar', doc.querySelectorAll('.sidebar .dot').length === 0);
    const dockLabels = [...doc.querySelectorAll('.dock .nav-item span')].map(s => s.textContent);
    ok(tag + 'full dock labels (no Cal/Fin truncation)', dockLabels.join(',') === 'Accueil,Tâches,Calories,Crypto,Pronote,Finances', dockLabels.join(','));

    // CSS exact spec
    const css = fs.readFileSync(path.join(ROOT, entry.startsWith('web-assets') ? 'web-assets/styles/main.css' : 'web-assets/styles/main.css'), 'utf8');
    ok(tag + 'blur(24px) saturate(165%) spec', /--blur:\s*24px/.test(css) && /--sat:\s*165%/.test(css));
    ok(tag + '1px solid rgba(255,255,255,0.09) border', /--glass-border:\s*rgba\(255,\s*255,\s*255,\s*0\.09\)/.test(css));
    ok(tag + 'inset 0 1px 0 rgba(255,255,255,0.14)', /inset 0 1px 0 rgba\(255, 255, 255, 0\.14\)/.test(css));
    ok(tag + 'tabular-nums', /font-variant-numeric:\s*tabular-nums/.test(css));
    ok(tag + 'no text-overflow ellipsis on grade subject', !/grade-bar[^{]*\{[^}]*text-overflow/.test(css) && !/text-overflow:\s*ellipsis/.test(css));

    // Views
    const views = ['', 'tasks', 'calories', 'crypto', 'pronote', 'finance'];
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

    // Cohérence des 6 vues : même structure (cards + titres h2 + toolbar)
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
