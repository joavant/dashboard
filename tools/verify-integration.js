/**
 * Harnais d'intégration « parcours utilisateur » du dashboard Liquid Glass.
 *
 *   node tools/verify-integration.js
 *
 * Complète `tools/verify-demo.js` (qui vérifie le rendu de chaque vue) par des
 * scénarios de bout en bout :
 *  - persistance réelle entre deux chargements de page (localStorage partagé) ;
 *  - cycle complet d'un événement d'agenda (création → édition → agenda →
 *    suppression) ;
 *  - cycle d'une tâche (création → édition → Kanban → suppression) ;
 *  - export / import JSON (aller-retour) ;
 *  - export / import iCalendar (.ics) ;
 *  - raccourcis clavier à accord (« g a », « n v », …) ;
 *  - minuteur de concentration et notifications ;
 *  - enregistrement du service worker sur les trois points d'entrée.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'
};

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

/** Stockage partagé entre les chargements (comme un vrai navigateur). */
function makeStorage() {
  const data = new Map();
  return {
    getItem: k => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (k, v) => { data.set(String(k), String(v)); },
    removeItem: k => { data.delete(String(k)); },
    clear: () => data.clear(),
    key: i => Array.from(data.keys())[i] || null,
    get length() { return data.size; },
    _dump: () => Object.fromEntries(data)
  };
}

async function loadPage(port, entry, opts = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
  vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
  const dom = await JSDOM.fromURL(`http://127.0.0.1:${port}/${entry}`, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(win) {
      win.HTMLCanvasElement.prototype.getContext = () => null;
      win.matchMedia = win.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {} }));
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
      if (opts.storage) {
        Object.defineProperty(win, 'localStorage', { configurable: true, get: () => opts.storage });
      }
      if (opts.serviceWorkers) {
        const registered = [];
        win.navigator.serviceWorker = {
          register(url, options) {
            registered.push({ url, options: options || null });
            return Promise.resolve({ scope: (options && options.scope) || '/' });
          },
          addEventListener() {}, controller: null
        };
        win.__registeredSW = registered;
      }
      if (opts.notifications) {
        const shown = [];
        win.__notifications = shown;
        win.Notification = function (title, opts2) { shown.push({ title, body: opts2 && opts2.body }); };
        win.Notification.permission = 'granted';
        win.Notification.requestPermission = () => Promise.resolve('granted');
      }
      win.fetch = async (url) => {
        const target = String(url);
        if (target.indexOf('coingecko') >= 0) {
          return { ok: true, status: 200, json: async () => ({
            bitcoin: { usd: 100000, usd_24h_change: 1.5 },
            ethereum: { usd: 4000, usd_24h_change: -0.5 },
            solana: { usd: 200, usd_24h_change: 2.5 },
            'usd-coin': { usd: 1, usd_24h_change: 0.01 }
          }) };
        }
        if (target.indexOf('open-meteo') >= 0) {
          return { ok: true, status: 200, json: async () => ({
            current: { temperature_2m: 21.4, apparent_temperature: 20.1, weather_code: 61, wind_speed_10m: 14 },
            daily: { temperature_2m_max: [24.2], temperature_2m_min: [13.1] }
          }) };
        }
        if (target.indexOf('geocoding') >= 0) {
          return { ok: true, status: 200, json: async () => ({ results: [{ name: 'Testville', latitude: 48.85, longitude: 2.35 }] }) };
        }
        if (target.indexOf('frankfurter') >= 0) {
          return { ok: true, status: 200, json: async () => ({ rates: { USD: 1.1, GBP: 0.85, JPY: 165, CHF: 0.95, CAD: 1.5 } }) };
        }
        return { ok: false, status: 0, text: async () => '', json: async () => ({}) };
      };
    }
  });
  await new Promise(r => setTimeout(r, 500));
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
  const storage = makeStorage();

  // ---------------------------------------------------------------------
  console.log('\n=== Persistance entre deux chargements ===');
  {
    const first = await loadPage(port, 'index.html', { storage });
    const tag = 'persistance: ';
    ok(tag + 'no load error', first.errors.length === 0, first.errors.join(' | '));
    await goto(first.win, first.doc, '#/agenda');
    click(first.win, first.doc.querySelector('#view-root [data-act="agenda-new"]'));
    setVal(first.win, first.doc.getElementById('m-ev-title'), 'Événement persistant');
    click(first.win, first.doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 100));
    ok(tag + 'event created', first.win.__dashboard.getState().events.some(e => e.title === 'Événement persistant'));
    first.dom.window.close();

    const second = await loadPage(port, 'index.html', { storage });
    ok(tag + 'event restored after reload',
      second.win.__dashboard.getState().events.some(e => e.title === 'Événement persistant'));
    await goto(second.win, second.doc, '#/agenda');
    ok(tag + 'event visible in the agenda after reload',
      second.doc.querySelector('#view-root').textContent.includes('Événement persistant'));
    ok(tag + 'no error after reload', second.errors.length === 0, second.errors.join(' | '));
    second.dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Cycle complet d\'un événement d\'agenda ===');
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { storage });
    const tag = 'agenda: ';
    await goto(win, doc, '#/agenda');
    const before = win.__dashboard.getState().events.length;

    click(win, doc.querySelector('#view-root [data-act="agenda-new"]'));
    setVal(win, doc.getElementById('m-ev-title'), 'Rendez-vous dentististe');
    setVal(win, doc.getElementById('m-ev-date'), '2026-03-12');
    setVal(win, doc.getElementById('m-ev-start'), '14:30');
    setVal(win, doc.getElementById('m-ev-end'), '15:30');
    setVal(win, doc.getElementById('m-ev-place'), 'Centre-ville');
    click(win, doc.getElementById('m-ev-color-picker').querySelector('[data-color="#34D399"]'));
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 120));

    const events = win.__dashboard.getState().events;
    ok(tag + 'event added', events.length === before + 1, 'before=' + before + ' after=' + events.length);
    const created = events.find(e => e.title === 'Rendez-vous dentististe');
    ok(tag + 'event keeps date, time and place',
      created && created.date === '2026-03-12' && created.start === '14:30' && created.end === '15:30' && created.place === 'Centre-ville',
      JSON.stringify(created));
    ok(tag + 'event keeps the chosen colour', created && created.color === '#34D399', created && created.color);

    // La vue doitBasculer sur le mois et le jour de l'événement
    ok(tag + 'agenda jumped to the event month', /mars\s*2026/i.test(doc.querySelector('#view-root .agenda-month').textContent),
      doc.querySelector('#view-root .agenda-month').textContent);
    ok(tag + 'agenda selected the event day', doc.querySelectorAll('#view-root .cal-cell.sel').length === 1);
    ok(tag + 'event details rendered', doc.querySelector('#view-root').textContent.includes('Centre-ville'));

    // Édition
    click(win, doc.querySelector('#view-root [data-act="edit-event"]'));
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'edit modal prefills the title', doc.getElementById('m-ev-title').value === 'Rendez-vous dentististe',
      doc.getElementById('m-ev-title').value);
    setVal(win, doc.getElementById('m-ev-title'), 'Rendez-vous pharmacie');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'event updated',
      win.__dashboard.getState().events.some(e => e.title === 'Rendez-vous pharmacie'));

    // Suppression
    const target = win.__dashboard.getState().events.find(e => e.title === 'Rendez-vous pharmacie');
    click(win, doc.querySelector(`#view-root [data-act="del-event"][data-id="${target.id}"]`));
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'event deleted',
      !win.__dashboard.getState().events.some(e => e.id === target.id));
    ok(tag + 'no error during the agenda cycle', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Cycle complet d\'une tâche ===');
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { storage });
    const tag = 'tâche: ';
    await goto(win, doc, '#/tasks');
    const before = win.__dashboard.getState().tasks.length;

    click(win, doc.querySelector('#view-root [data-act="open-new-task"]'));
    setVal(win, doc.getElementById('m-task-title'), 'Tâche de bout en bout');
    setVal(win, doc.getElementById('m-task-date'), '2026-04-01');
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 120));
    const tasks = win.__dashboard.getState().tasks;
    ok(tag + 'task added', tasks.length === before + 1);
    const created = tasks.find(t => t.title === 'Tâche de bout en bout');
    ok(tag + 'task keeps its agenda date', created && created.date === '2026-04-01', created && created.date);

    // Statut via Kanban
    click(win, doc.querySelector('#task-view-seg [data-vm="kanban"]'));
    await new Promise(r => setTimeout(r, 80));
    const card = [...doc.querySelectorAll('.kcard')].find(c => c.textContent.includes('Tâche de bout en bout'));
    ok(tag + 'task visible in Kanban', !!card);
    click(win, card.querySelector('[data-act="cycle-task-status"]'));
    await new Promise(r => setTimeout(r, 80));
    const updated = win.__dashboard.getState().tasks.find(t => t.id === created.id);
    ok(tag + 'status cycled', updated.status === 'in_progress', updated.status);

    // Suppression
    click(win, doc.querySelector('#task-view-seg [data-vm="list"]'));
    await new Promise(r => setTimeout(r, 80));
    click(win, doc.querySelector(`#view-root [data-act="del-task"][data-id="${created.id}"]`));
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'task deleted', !win.__dashboard.getState().tasks.some(t => t.id === created.id));
    ok(tag + 'no error during the task cycle', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Export / import JSON ===');
  {
    const { dom, win, doc } = await loadPage(port, 'index.html', { storage });
    const tag = 'portabilité: ';
    const state = win.__dashboard.getState();
    const snapshot = JSON.parse(JSON.stringify(state));

    // L'export passe par un téléchargement : on vérifie le payload sérialisé.
    const payload = JSON.stringify(state, null, 2);
    ok(tag + 'JSON payload is valid', (() => { try { JSON.parse(payload); return true; } catch (_) { return false; } })());
    ok(tag + 'JSON payload keeps the events', JSON.parse(payload).events.length === snapshot.events.length);
    ok(tag + 'JSON payload keeps the tasks', JSON.parse(payload).tasks.length === snapshot.tasks.length);

    // Import : on rejoue la migration avec un payload modifié.
    const modified = JSON.parse(payload);
    modified.tasks = modified.tasks.slice(0, 2);
    modified.events = modified.events.slice(0, 1);
    win.localStorage.setItem('liquid_dashboard_data_v2', JSON.stringify(modified));
    dom.window.close();

    const reloaded = await loadPage(port, 'index.html', { storage });
    ok(tag + 'imported state applied',
      reloaded.win.__dashboard.getState().tasks.length === 2 &&
      reloaded.win.__dashboard.getState().events.length === 1,
      'tasks=' + reloaded.win.__dashboard.getState().tasks.length + ' events=' + reloaded.win.__dashboard.getState().events.length);
    reloaded.dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Export / import iCalendar ===');
  {
    const { dom, win, doc } = await loadPage(port, 'index.html', { storage });
    const tag = 'ics: ';
    const ics = win.__dashboard.buildICS();
    const parsed = win.__dashboard.parseICS(ics);
    ok(tag + 'ICS parsed back', parsed.length === win.__dashboard.getState().events.length,
      'parsed=' + parsed.length);
    ok(tag + 'parsed event keeps the title', parsed.length > 0 && parsed[0].title === win.__dashboard.getState().events[0].title);
    ok(tag + 'parsed event keeps the date', parsed.length > 0 && parsed[0].date === win.__dashboard.getState().events[0].date);
    ok(tag + 'parsed event keeps the start time', parsed.length > 0 && parsed[0].start === (win.__dashboard.getState().events[0].start || ''));

    // Un .ics externe (événement avec fuseau) doit être compris.
    const foreign = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:ext-1',
      'DTSTART:20261224T090000', 'DTEND:20261224T100000',
      'SUMMARY:Noël en famille', 'LOCATION:Maison', 'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const ext = win.__dashboard.parseICS(foreign);
    ok(tag + 'foreign ICS parsed', ext.length === 1 && ext[0].title === 'Noël en famille', JSON.stringify(ext[0]));
    ok(tag + 'foreign ICS date parsed', ext.length === 1 && ext[0].date === '2026-12-24', ext[0] && ext[0].date);
    ok(tag + 'foreign ICS time parsed', ext.length === 1 && ext[0].start === '09:00', ext[0] && ext[0].start);
    ok(tag + 'foreign ICS location parsed', ext.length === 1 && ext[0].place === 'Maison', ext[0] && ext[0].place);
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Raccourcis clavier à accord ===');
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { storage });
    const tag = 'raccourcis: ';
    await goto(win, doc, '#/');

    key(win, 'g');
    await new Promise(r => setTimeout(r, 40));
    ok(tag + 'chord hint displayed', !!doc.getElementById('chord-hint') && doc.getElementById('chord-hint').classList.contains('show'));
    key(win, 'a');
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'g a navigates to the agenda', win.__dashboard.getView() === 'agenda', win.__dashboard.getView());

    key(win, 'n');
    await new Promise(r => setTimeout(r, 40));
    key(win, 'v');
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'n v opens the event modal', doc.getElementById('modal-overlay').classList.contains('open'));
    key(win, 'Escape');
    await new Promise(r => setTimeout(r, 60));
    ok(tag + 'Escape closes the modal', !doc.getElementById('modal-overlay').classList.contains('open'));
    // Régression : le focus ne doit pas rester piégé dans un champ de la
    // modale fermée, sinon les raccourcis clavier sont ignorés ensuite.
    const activeTag = doc.activeElement ? doc.activeElement.tagName : '';
    ok(tag + 'the focus is not trapped in the closed modal',
      activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && activeTag !== 'SELECT', activeTag);

    key(win, '3');
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'number key jumps to a view', win.__dashboard.getView() === 'calories', win.__dashboard.getView());

    const glassesBefore = win.__dashboard.getState().waterGlasses;
    key(win, 'w');
    await new Promise(r => setTimeout(r, 80));
    ok(tag + 'w records a glass of water', win.__dashboard.getState().waterGlasses === glassesBefore + 1);

    ok(tag + 'no error while using shortcuts', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Minuteur de concentration & notifications ===');
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { storage, notifications: true });
    const tag = 'minuteur: ';
    await goto(win, doc, '#/');
    click(win, doc.getElementById('settings-btn'));
    setVal(win, doc.getElementById('m-set-focus'), '5');
    // Les notifications du navigateur sont activées pour la durée du test.
    const notifBox = doc.getElementById('m-set-notif');
    if (notifBox && !notifBox.checked) notifBox.checked = true;
    click(win, doc.getElementById('modal-submit'));
    await new Promise(r => setTimeout(r, 200));
    ok(tag + 'notifications enabled', win.__dashboard.getState().settings.notifications === true,
      'notifications=' + win.__dashboard.getState().settings.notifications);

    ok(tag + 'focus duration applied', win.__dashboard.getState().settings.focusMinutes === 5);
    ok(tag + 'focus timer reflects the duration', doc.getElementById('focus-clock').textContent.trim() === '5:00',
      doc.getElementById('focus-clock').textContent);

    click(win, doc.querySelector('#view-root [data-act="focus-toggle"]'));
    await new Promise(r => setTimeout(r, 120));
    ok(tag + 'timer running', win.__dashboard.getState().focus.running === true);

    // On simule la fin du temps restant.
    win.__dashboard.getState().focus.remaining = 1;
    win.__dashboard.getState().focus.endsAt = Date.now() + 1000;
    await new Promise(r => setTimeout(r, 1400));
    ok(tag + 'timer stopped when finished', win.__dashboard.getState().focus.running === false);
    ok(tag + 'notification emitted', win.__notifications.length >= 1, JSON.stringify(win.__notifications));
    ok(tag + 'no error during the focus cycle', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Résumé quotidien (digest) ===');
  {
    const tag = 'digest: ';
    // Le digest est envoyé une fois par jour : on repart d'un état « jamais envoyé ».
    const raw = JSON.parse(storage.getItem('liquid_dashboard_data_v2') || '{}');
    raw.settings = Object.assign({}, raw.settings, { notifications: true });
    raw.digestDate = null;
    storage.setItem('liquid_dashboard_data_v2', JSON.stringify(raw));

    const reloaded = await loadPage(port, 'index.html', { storage, notifications: true });
    await new Promise(r => setTimeout(r, 250));
    const titles = reloaded.win.__notifications.map(n => n.title);
    ok(tag + 'daily digest sent', titles.some(t => /Votre journée/.test(t)), JSON.stringify(titles));
    ok(tag + 'digest mentions the day', titles.some(t => /janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre/i.test(t)),
      JSON.stringify(titles));
    ok(tag + 'digest recorded to avoid duplicates',
      reloaded.win.__dashboard.getState().digestDate !== null);
    ok(tag + 'no error during the digest', reloaded.errors.length === 0, reloaded.errors.join(' | '));
    reloaded.dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Service worker : chemin d\'enregistrement ===');
  for (const entry of ['index.html', 'demo.html', 'web-assets/index.html']) {
    const { dom, win, doc, errors } = await loadPage(port, entry, { storage, serviceWorkers: true });
    const tag = 'sw (' + entry + ') : ';
    await new Promise(r => setTimeout(r, 250));
    const regs = win.__registeredSW || [];
    ok(tag + 'service worker registered', regs.length >= 1, JSON.stringify(regs));
    const expected = entry === 'web-assets/index.html'
      ? '/web-assets/sw.js'
      : '/sw.js';
    ok(tag + 'worker path resolves next to the page',
      regs.length >= 1 && new URL(regs[0].url).pathname === expected,
      regs.length ? new URL(regs[0].url).pathname : 'none');
    const scope = regs.length && regs[0].options ? new URL(regs[0].options.scope, 'http://127.0.0.1').pathname : '';
    ok(tag + 'scope covers the page directory',
      scope === (entry === 'web-assets/index.html' ? '/web-assets/' : '/'), scope);
    ok(tag + 'the worker file exists on disk',
      fs.existsSync(path.join(ROOT, expected.replace(/^\//, ''))));
    ok(tag + 'no error during registration', errors.length === 0, errors.join(' | '));
    dom.window.close();
  }

  // ---------------------------------------------------------------------
  console.log('\n=== Vue Pronote : état de démonstration explicite ===');
  {
    const { dom, win, doc, errors } = await loadPage(port, 'index.html', { storage });
    const tag = 'pronote: ';
    await goto(win, doc, '#/pronote');
    ok(tag + 'demo mode is announced', doc.querySelector('#view-root').textContent.includes('mode démonstration'));
    ok(tag + 'grades card mentions the demonstration',
      doc.querySelector('#view-root').textContent.includes('Démonstration'));
    ok(tag + 'client exposes the protocol helpers',
      ['md5Hex', 'cleanUrl', 'extractStart', 'apiProperties', 'PronoteClient'].every(k => typeof win.PronoteWeb[k] === 'function'));
    ok(tag + 'no error in the Pronote view', errors.length === 0, errors.join(' | '));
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
  process.exit(process.exitCode || 0);
}

main().catch(e => { console.error(e); server.close(); process.exit(1); });
