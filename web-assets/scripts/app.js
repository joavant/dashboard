// Liquid Glass Dashboard — autonomous implementation
// State · Vector icons · Reactive view selectors · 6 views · Kanban DnD · ⌘K palette · GSAP motion · Three.js ambient field
(function () {
  'use strict';

  // --- SVG Icons (1.5px stroke, distinctive per module, no emojis) ---
  const ICONS = {
    overview: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    tasks: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    calories: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a5 5 0 0 0-5 5c0 4.5 5 9 5 9s5-4.5 5-9a5 5 0 0 0-5-5z"/><path d="M12 2v3"/><path d="M9 13a4.5 4.5 0 0 0 6 0"/></svg>',
    crypto: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 8h4.5a2 2 0 0 1 0 4H9m0 0h5a2 2 0 0 1 0 4H9"/><path d="M11 6v2m2-2v2m-2 8v2m2-2v2M9 6v12"/></svg>',
    pronote: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M11 7v5l3 3"/></svg>',
    finance: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    bell: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    sync: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    glass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>',
    rail: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    up: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    down: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    cal: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    water: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5C9 7 5 10.8 5 14.5a7 7 0 0 0 14 0c0-3.7-4-7.5-7-12z"/></svg>',
    lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
  };

  // --- Initial / Persistent State ---
  const STORAGE_KEY = 'liquid_dashboard_data_v2';
  const MACRO_TARGETS = { p: 150, c: 220, f: 70 };
  const WATER_GOAL = 8;
  const WATER_ML = 250;

  const DEFAULT_STATE = {
    glassMode: 'standard',
    railMode: false,
    tasks: [
      { id: 't1', title: 'Rendre projet d\'algorithmique', due: 'Aujourd\'hui', prio: 'high', tag: 'Cours', status: 'todo' },
      { id: 't2', title: 'Réviser interrogation Maths (matrices)', due: 'Demain', prio: 'high', tag: 'Pronote', status: 'todo' },
      { id: 't3', title: 'Préparer batch cooking semaine', due: 'Ce soir', prio: 'medium', tag: 'Perso', status: 'in_progress' },
      { id: 't4', title: 'Analyser rééquilibrage portefeuille BTC/SOL', due: '2 janv.', prio: 'low', tag: 'Crypto', status: 'in_progress' },
      { id: 't5', title: 'Vérifier prélèvement automatique loyer', due: '3 janv.', prio: 'medium', tag: 'Finance', status: 'done' },
      { id: 't6', title: 'Acheter cahier de travaux pratiques', due: 'Hier', prio: 'low', tag: 'Cours', status: 'done' },
      { id: 't7', title: 'Mise à jour application mobile GitHub', due: 'Terminé', prio: 'high', tag: 'Dev', status: 'done' }
    ],
    meals: [
      { id: 'm1', type: 'Petit-déjeuner', name: 'Flocons d’avoine, banane & lait d’amande', kcal: 430, p: 18, c: 68, f: 9 },
      { id: 'm2', type: 'Déjeuner', name: 'Poulet grillé, quinoa & légumes rôtis', kcal: 620, p: 48, c: 54, f: 16 },
      { id: 'm3', type: 'Collation', name: 'Yaourt grec 0% & poignée d’amandes', kcal: 220, p: 17, c: 8, f: 12 },
      { id: 'm4', type: 'Dîner', name: 'Pavé de saumon, riz basmati & brocolis', kcal: 540, p: 39, c: 46, f: 19 }
    ],
    calorieTarget: 2200,
    waterGlasses: 5,
    cryptoPositions: [
      { id: 'btc', name: 'Bitcoin', sym: 'BTC', price: 92450, chg: 2.34, qty: 0.32, cost: 78100, hist: [89, 90.2, 91, 90.8, 91.9, 92.45] },
      { id: 'eth', name: 'Ethereum', sym: 'ETH', price: 3420, chg: -0.82, qty: 2.4, cost: 2980, hist: [3.48, 3.46, 3.42, 3.45, 3.41, 3.42] },
      { id: 'sol', name: 'Solana', sym: 'SOL', price: 186.4, chg: 5.62, qty: 18.5, cost: 142.0, hist: [172, 174, 179, 181, 183, 186.4] },
      { id: 'usdc', name: 'USD Coin', sym: 'USDC', price: 1.00, chg: 0.01, qty: 1540, cost: 1.00, hist: [1, 1, 1, 1, 1, 1] }
    ],
    cryptoPeriod: '7J',
    financeAccounts: [
      { id: 'acc1', name: 'Compte Courant BNP', type: 'Banque', bal: 2430.50 },
      { id: 'acc2', name: 'Livret A (Épargne)', type: 'Épargne', bal: 8500.00 },
      { id: 'acc3', name: 'PayPal Solde', type: 'PayPal', bal: 184.20 }
    ],
    transactions: [
      { id: 'tx1', label: 'Supermarché Bio', date: '30 Déc', cat: 'Alimentation', amt: -64.80, status: 'Effectué' },
      { id: 'tx2', label: 'Virement Bourse CROUS', date: '28 Déc', cat: 'Revenu', amt: 520.00, status: 'Effectué' },
      { id: 'tx3', label: 'Abonnement Salle de sport', date: '27 Déc', cat: 'Loisirs', amt: -34.99, status: 'Effectué' },
      { id: 'tx4', label: 'Recharge Pass Transport', date: '26 Déc', cat: 'Transport', amt: -42.00, status: 'Effectué' },
      { id: 'tx5', label: 'Remboursement Restaurant (Léo)', date: '25 Déc', cat: 'Revenu', amt: 22.50, status: 'Effectué' },
      { id: 'tx6', label: 'Pharmacie Centrale', date: '23 Déc', cat: 'Santé', amt: -18.40, status: 'Effectué' }
    ],
    savingsGoals: [
      { name: 'Fonds d’urgence (3 mois)', cur: 3800, target: 5000 },
      { name: 'Prochain MacBook Pro M4', cur: 1450, target: 2200 },
      { name: 'Voyage Japon Été 2027', cur: 920, target: 2500 }
    ],
    pronoteSchedule: [
      { time: '08h30 - 10h20', sub: 'Mathématiques Expertes', room: 'Salle B204', prof: 'M. Roche', color: '#A78BFA' },
      { time: '10h35 - 12h25', sub: 'Physique-Chimie', room: 'Labo P03', prof: 'Mme Valois', color: '#60A5FA' },
      { time: '13h30 - 15h20', sub: 'Informatique & Numérique', room: 'Salle Info 2', prof: 'M. Chen', color: '#34D399' },
      { time: '15h35 - 17h25', sub: 'Anglais LV1', room: 'Salle A101', prof: 'Mme Taylor', color: '#F472B6' }
    ],
    pronoteHomework: [
      { id: 'h1', sub: 'Mathématiques', title: 'Exercices 42 à 45 page 188 (Espaces vectoriels)', due: 'Demain (31 Déc)', urgent: true, done: false },
      { id: 'h2', sub: 'Physique', title: 'Compte-rendu TP Spectrométrie de masse', due: '3 Janvier', urgent: false, done: false },
      { id: 'h3', sub: 'Informatique', title: 'Implémentation de l’algorithme Dijkstra en Python', due: '5 Janvier', urgent: false, done: false },
      { id: 'h4', sub: 'Philosophie', title: 'Lecture chapitre III : Le désir et la conscience', due: '6 Janvier', urgent: false, done: true }
    ],
    pronoteGrades: [
      { sub: 'Informatique & Numérique', avg: 17.8, last: '18.5/20', coeff: 6 },
      { sub: 'Mathématiques Expertes', avg: 15.6, last: '16.0/20', coeff: 7 },
      { sub: 'Physique-Chimie', avg: 14.9, last: '15.5/20', coeff: 6 },
      { sub: 'Anglais LV1', avg: 16.4, last: '17.0/20', coeff: 3 },
      { sub: 'Philosophie', avg: 13.8, last: '14.0/20', coeff: 4 }
    ],
    taskFilterPrio: 'all',
    taskFilterTag: 'all',
    tasksViewMode: 'list',
    settings: { proxy: '', cryptoLive: true, autoRefreshMin: 15 },
    cryptoLive: { updatedAt: null, source: 'seed', error: null },
    pronote: {
      connected: false, student: '', establishment: '', className: '',
      updatedAt: null, error: null, step: '', url: '', username: ''
    }
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function migrateState(parsed) {
    const s = Object.assign({}, clone(DEFAULT_STATE), parsed || {});
    ['tasks', 'meals', 'cryptoPositions', 'financeAccounts', 'transactions',
      'savingsGoals', 'pronoteSchedule', 'pronoteHomework', 'pronoteGrades'].forEach(k => {
      if (!Array.isArray(s[k])) s[k] = clone(DEFAULT_STATE[k]);
    });
    s.cryptoPositions.forEach(p => {
      if (typeof p.cost !== 'number' || !isFinite(p.cost)) p.cost = p.price * 0.85;
    });
    s.financeAccounts.forEach((a, i) => { if (!a.id) a.id = 'acc' + (i + 1); });
    if (typeof s.waterGlasses !== 'number') s.waterGlasses = DEFAULT_STATE.waterGlasses;
    if (typeof s.calorieTarget !== 'number') s.calorieTarget = DEFAULT_STATE.calorieTarget;
    s.settings = Object.assign({}, clone(DEFAULT_STATE.settings), s.settings || {});
    s.cryptoLive = Object.assign({}, clone(DEFAULT_STATE.cryptoLive), s.cryptoLive || {});
    s.pronote = Object.assign({}, clone(DEFAULT_STATE.pronote), s.pronote || {});
    return s;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return migrateState(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      if (e && e.name === 'QuotaExceededError') {
        toast('Espace stockage saturé (localStorage). Vos données sont en mémoire.');
      }
    }
  }

  let state = loadState();

  // --- Formatters & Reactive Selectors ---
  const fmtEur = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
  const fmtUsd = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const fmtNum = n => new Intl.NumberFormat('fr-FR').format(n);
  const signed = (n, fmt) => (n > 0 ? '+' : '') + fmt(n);
  const pct = (n, digits = 2) => `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`;

  function getMacros() {
    const p = state.meals.reduce((s, m) => s + (Number(m.p) || 0), 0);
    const c = state.meals.reduce((s, m) => s + (Number(m.c) || 0), 0);
    const f = state.meals.reduce((s, m) => s + (Number(m.f) || 0), 0);
    const kcal = state.meals.reduce((s, m) => s + (Number(m.kcal) || 0), 0);
    return { p, c, f, kcal, rem: Math.max(0, state.calorieTarget - kcal), target: state.calorieTarget };
  }

  function getCryptoStats() {
    const total = state.cryptoPositions.reduce((s, x) => s + x.price * x.qty, 0);
    const pnl24h = state.cryptoPositions.reduce((s, x) => s + x.price * x.qty * (x.chg / 100), 0);
    const pnlTotal = state.cryptoPositions.reduce((s, x) => s + (x.price - x.cost) * x.qty, 0);
    const best = state.cryptoPositions.slice().sort((a, b) => b.chg - a.chg)[0] || null;
    return { total, pnl24h, pnl24hPct: total ? (pnl24h / total) * 100 : 0, pnlTotal, best };
  }

  function getFinanceStats() {
    const total = state.financeAccounts.reduce((s, a) => s + a.bal, 0);
    const savings = state.financeAccounts.filter(a => a.type === 'Épargne').reduce((s, a) => s + a.bal, 0);
    const income = state.transactions.filter(t => t.amt > 0).reduce((s, t) => s + t.amt, 0);
    const expense = Math.abs(state.transactions.filter(t => t.amt < 0).reduce((s, t) => s + t.amt, 0));
    return { total, savings, income, expense };
  }

  function getNextClass() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    let idx = state.pronoteSchedule.findIndex(slot => {
      const m = /^(\d{1,2})h(\d{2})/.exec(slot.time || '');
      if (!m) return false;
      return parseInt(m[1], 10) * 60 + parseInt(m[2], 10) > mins;
    });
    if (idx < 0) idx = 0;
    return { index: idx, slot: state.pronoteSchedule[idx] || null };
  }

  function getTodayLabel() {
    return capitalize(new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()));
  }

  function getShortDateLabel() {
    const d = new Date();
    return capitalize(new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(d)).replace('.', '');
  }

  function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderSpark(data, width = 74, height = 22, color = 'var(--text-2)') {
    if (!data || data.length < 2) return '';
    const min = Math.min(...data), max = Math.max(...data), range = (max - min) || 1;
    const pts = data.map((v, i) => {
      const x = (i / (data.length - 1)) * (width - 4) + 2;
      const y = height - 2 - ((v - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="spark" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
  }

  function meter(ratio, color) {
    const sx = Math.max(0, Math.min(1, ratio || 0)).toFixed(2);
    return `<div class="meter"><i style="--sx:${sx};background:${color};width:100%;transform:scaleX(${sx})"></i></div>`;
  }

  // --- 1. OVERVIEW ---
  function renderOverview() {
    const macros = getMacros();
    const crypto = getCryptoStats();
    const fin = getFinanceStats();
    const tasksDone = state.tasks.filter(t => t.status === 'done').length;
    const tasksTot = state.tasks.length;
    const { slot: nextClass } = getNextClass();
    const urgentHw = state.pronoteHomework.filter(h => !h.done).slice(0, 3);
    const topTasks = state.tasks.filter(t => t.status !== 'done').slice(0, 4);
    const finScale = fin.total / 11114.7;
    const cryScale = crypto.total / 42000;

    return `
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-cal); background:rgba(251,191,36,0.1)">${ICONS.calories}</div>
            <span class="kpi-name">Calories restantes</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtNum(macros.rem)} <small style="font-size:13px;font-weight:500;color:var(--text-3)">kcal</small></div>
              <div class="kpi-sub">${fmtNum(macros.kcal)} / ${fmtNum(macros.target)} consommées</div>
            </div>
            ${renderSpark([1800, 1950, 2100, 1750, 1900, macros.kcal], 68, 22, 'var(--c-cal)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-crypto); background:rgba(52,211,153,0.1)">${ICONS.crypto}</div>
            <span class="kpi-name">Portefeuille Crypto</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtUsd(crypto.total)}</div>
              <div class="kpi-sub"><span class="badge ${crypto.pnl24hPct >= 0 ? 'up' : 'down'}">${crypto.pnl24hPct >= 0 ? ICONS.up : ICONS.down} ${pct(crypto.pnl24hPct)} 24h</span></div>
            </div>
            ${renderSpark([38400, 39100, 40200, 41000, 41900, crypto.total], 68, 22, 'var(--c-crypto)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div>
            <span class="kpi-name">Solde des comptes</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(fin.total)}</div>
              <div class="kpi-sub">${state.financeAccounts.length} comptes synchronisés</div>
            </div>
            ${renderSpark([10200, 10500, 10800, 11000, 10950, fin.total], 68, 22, 'var(--c-fin)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-tasks); background:rgba(167,139,250,0.1)">${ICONS.tasks}</div>
            <span class="kpi-name">Tâches du jour</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${tasksDone} / ${tasksTot}</div>
              <div class="kpi-sub">${tasksTot - tasksDone} restantes à faire</div>
            </div>
            ${renderSpark([2, 3, 3, 4, 4, tasksDone], 68, 22, 'var(--c-tasks)')}
          </div>
        </div>
      </div>

      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head">
            <h2>Évolution du patrimoine & revenus</h2>
            <div class="chips"><span class="chip on">6 derniers mois</span></div>
          </div>
          <div class="chart" id="overview-chart">
            <svg viewBox="0 0 540 180" style="width:100%;height:180px;" role="img" aria-label="Évolution du patrimoine sur 6 mois">
              <defs>
                <linearGradient id="g-fin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60A5FA" stop-opacity="0.25"/><stop offset="100%" stop-color="#60A5FA" stop-opacity="0"/></linearGradient>
                <linearGradient id="g-cry" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34D399" stop-opacity="0.25"/><stop offset="100%" stop-color="#34D399" stop-opacity="0"/></linearGradient>
              </defs>
              <line x1="30" y1="20" x2="520" y2="20" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="65" x2="520" y2="65" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="110" x2="520" y2="110" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="155" x2="520" y2="155" stroke="rgba(255,255,255,0.05)"/>
              <path d="M 35 130 C 110 120, 160 90, 230 95 C 310 100, 390 60, 450 50 L 515 ${(155 - 113 * cryScale).toFixed(1)} L 515 155 L 35 155 Z" fill="url(#g-cry)"/>
              <path d="M 35 130 C 110 120, 160 90, 230 95 C 310 100, 390 60, 450 50 L 515 ${(155 - 113 * cryScale).toFixed(1)}" fill="none" stroke="#34D399" stroke-width="2"/>
              <path d="M 35 110 C 110 100, 180 85, 260 70 C 340 55, 410 40, 515 ${(155 - 125 * finScale).toFixed(1)} L 515 155 L 35 155 Z" fill="url(#g-fin)"/>
              <path d="M 35 110 C 110 100, 180 85, 260 70 C 340 55, 410 40, 515 ${(155 - 125 * finScale).toFixed(1)}" fill="none" stroke="#60A5FA" stroke-width="2"/>
              <text class="axis" x="35" y="172">Juil</text><text class="axis" x="130" y="172">Août</text>
              <text class="axis" x="225" y="172">Sept</text><text class="axis" x="320" y="172">Oct</text>
              <text class="axis" x="415" y="172">Nov</text><text class="axis" x="500" y="172">Déc</text>
            </svg>
            <div class="chart-legend">
              <span><i style="background:#60A5FA"></i> Épargne & Banque · ${fmtEur(fin.total)}</span>
              <span><i style="background:#34D399"></i> Portefeuille Crypto · ${fmtUsd(crypto.total)}</span>
            </div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Pronote · Prochain cours & devoirs</h2>
            <a href="#/pronote" class="btn sm ghost">Voir tout</a>
          </div>
          ${nextClass ? `
          <div class="next-class">
            <div style="font-size:11px;font-weight:600;color:var(--c-pronote);text-transform:uppercase;letter-spacing:0.04em;">Prochain cours · ${escapeHtml(nextClass.time)}</div>
            <div style="font-size:15px;font-weight:650;margin-top:2px;">${escapeHtml(nextClass.sub)}</div>
            <div style="font-size:12px;color:var(--text-3);margin-top:2px;">${escapeHtml(nextClass.room)} · ${escapeHtml(nextClass.prof)}</div>
          </div>` : ''}
          <div class="card-title" style="margin-bottom:8px">Prochains devoirs</div>
          ${urgentHw.length ? urgentHw.map(h => `
            <div class="rowitem">
              <button class="check ${h.done ? 'on' : ''}" data-act="toggle-hw" data-id="${h.id}" aria-label="Marquer le devoir">${ICONS.check}</button>
              <div class="grow ${h.done ? 'done' : ''}">
                <div class="t1">${escapeHtml(h.title)}</div>
                <div class="t2"><span>${escapeHtml(h.sub)}</span><span>· ${escapeHtml(h.due)}</span></div>
              </div>
            </div>
          `).join('') : '<div class="empty">Aucun devoir en attente</div>'}
        </div>
      </div>

      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head">
            <h2>Nutrition · Répartition du jour</h2>
            <a href="#/calories" class="btn sm ghost">Détail</a>
          </div>
          <div style="display:flex;align-items:center;gap:18px;margin-bottom:14px;flex-wrap:wrap;">
            <div style="font-size:28px;font-weight:700;line-height:1">${fmtNum(macros.kcal)} <span style="font-size:13px;font-weight:500;color:var(--text-3)">/ ${fmtNum(macros.target)} kcal</span></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="bar-row"><span class="name">Protéines</span>${meter(macros.p / MACRO_TARGETS.p, '#60A5FA')}<span class="val">${macros.p} / ${MACRO_TARGETS.p}g</span></div>
            <div class="bar-row"><span class="name">Glucides</span>${meter(macros.c / MACRO_TARGETS.c, '#FBBF24')}<span class="val">${macros.c} / ${MACRO_TARGETS.c}g</span></div>
            <div class="bar-row"><span class="name">Lipides</span>${meter(macros.f / MACRO_TARGETS.f, '#F472B6')}<span class="val">${macros.f} / ${MACRO_TARGETS.f}g</span></div>
          </div>
          <div class="card-foot-row">
            <span>Hydratation : ${state.waterGlasses * WATER_ML} ml / ${WATER_GOAL * WATER_ML} ml</span>
            <button class="btn sm" data-act="drink-water">${ICONS.water} Verre d'eau</button>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Tâches prioritaires</h2>
            <div style="display:flex;gap:6px;">
              <button class="btn sm primary" data-act="open-new-task">${ICONS.plus} Tâche</button>
              <a href="#/tasks" class="btn sm ghost">Gérer</a>
            </div>
          </div>
          ${topTasks.length ? topTasks.map(t => `
            <div class="rowitem">
              <button class="check ${t.status === 'done' ? 'on' : ''}" data-act="toggle-task" data-id="${t.id}" aria-label="Marquer la tâche">${ICONS.check}</button>
              <div class="grow ${t.status === 'done' ? 'done' : ''}">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2"><span class="prio ${t.prio}">${t.prio.toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span><span>${escapeHtml(t.due)}</span></div>
              </div>
            </div>
          `).join('') : '<div class="empty">Toutes les tâches sont terminées</div>'}
        </div>
      </div>
    `;
  }

  // --- 2. FINANCE ---
  function renderFinance() {
    const fin = getFinanceStats();
    const categories = {};
    state.transactions.filter(t => t.amt < 0).forEach(t => {
      categories[t.cat] = (categories[t.cat] || 0) + Math.abs(t.amt);
    });
    const catList = Object.entries(categories).sort((a, b) => b[1] - a[1]);
    const catTotal = catList.reduce((s, x) => s + x[1], 0) || 1;
    const colors = ['#60A5FA', '#FBBF24', '#34D399', '#F472B6', '#A78BFA', '#F87171'];
    let off = 0;
    const circumference = 2 * Math.PI * 46;
    const donutSegments = catList.map(([, v], i) => {
      const len = (v / catTotal) * circumference;
      const seg = `<circle cx="65" cy="65" r="46" fill="none" stroke="${colors[i % colors.length]}" stroke-width="16" stroke-dasharray="${len.toFixed(1)} ${(circumference - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
      off += len;
      return seg;
    }).join('');
    const donutLegend = catList.map(([name, v], i) => `
      <div class="li"><span class="sw" style="background:${colors[i % colors.length]}"></span><span>${escapeHtml(name)}</span><span class="v">${Math.round((v / catTotal) * 100)}%</span></div>
    `).join('');
    const chartMonths = [
      { m: 'Juil', inc: 1450, exp: 910 }, { m: 'Août', inc: 1580, exp: 1040 },
      { m: 'Sept', inc: 1710, exp: 980 }, { m: 'Oct', inc: 1620, exp: 1120 },
      { m: 'Nov', inc: 1790, exp: 1180 }, { m: 'Déc', inc: Math.max(1300, fin.income), exp: Math.max(1100, fin.expense) }
    ];
    const maxBar = Math.max(...chartMonths.flatMap(x => [x.inc, x.exp]), 1);

    return `
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div><span class="kpi-name">Solde total</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${fmtEur(fin.total)}</div><div class="kpi-sub">${state.financeAccounts.length} comptes</div></div>${renderSpark([10200, 10500, 10700, 10900, 11050, fin.total], 64, 22, 'var(--c-fin)')}</div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--ok); background:rgba(52,211,153,0.1)">${ICONS.up}</div><span class="kpi-name">Revenus (Décembre)</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${fmtEur(fin.income)}</div><div class="kpi-sub">${state.transactions.filter(t => t.amt > 0).length} opérations créditées</div></div>${renderSpark([1200, 1400, 1500, 1600, fin.income], 64, 22, 'var(--ok)')}</div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--bad); background:rgba(248,113,113,0.1)">${ICONS.down}</div><span class="kpi-name">Dépenses (Décembre)</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${fmtEur(fin.expense)}</div><div class="kpi-sub">${state.transactions.filter(t => t.amt < 0).length} opérations débitées</div></div>${renderSpark([420, 560, 680, 710, fin.expense], 64, 22, 'var(--bad)')}</div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--accent); background:rgba(167,139,250,0.1)">${ICONS.overview}</div><span class="kpi-name">Épargne de précaution</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${fmtEur(fin.savings)}</div><div class="kpi-sub">Comptes épargne</div></div>${renderSpark([7800, 8000, 8200, 8350, fin.savings], 64, 22, 'var(--accent)')}</div>
        </div>
      </div>

      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head"><h2>Flux de trésorerie (6 mois)</h2><div style="font-size:12px;color:var(--text-3);">Revenus vs Dépenses</div></div>
          <div class="chart">
            <svg viewBox="0 0 540 180" style="width:100%;height:180px;" role="img" aria-label="Flux de trésorerie sur 6 mois">
              ${chartMonths.map((d, i) => {
                const x = 42 + i * 80;
                const hInc = (d.inc / maxBar) * 125, hExp = (d.exp / maxBar) * 125;
                return `<rect x="${x}" y="${(155 - hInc).toFixed(1)}" width="16" height="${hInc.toFixed(1)}" rx="3" fill="#60A5FA" opacity="${i === 5 ? '0.95' : '0.82'}"/>
                        <rect x="${x + 20}" y="${(155 - hExp).toFixed(1)}" width="16" height="${hExp.toFixed(1)}" rx="3" fill="#F87171" opacity="${i === 5 ? '0.95' : '0.82'}"/>
                        <text class="axis" x="${x + 18}" y="172" text-anchor="middle">${d.m}</text>`;
              }).join('')}
            </svg>
            <div class="chart-legend"><span><i style="background:#60A5FA"></i> Revenus</span><span><i style="background:#F87171"></i> Dépenses</span></div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Répartition par catégories</h2><div style="font-size:12px;color:var(--text-3);">Ce mois</div></div>
          <div class="donut-wrap">
            ${catList.length ? `<svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-label="Répartition des dépenses">${donutSegments}</svg>
            <div class="legend">${donutLegend}</div>` : '<div class="empty">Aucune dépense enregistrée</div>'}
          </div>
        </div>
      </div>

      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head"><h2>Objectifs d'épargne</h2><button class="btn sm" data-act="open-new-goal">${ICONS.plus} Objectif</button></div>
          ${state.savingsGoals.map(g => {
            const p = Math.min(100, Math.round((g.cur / g.target) * 100));
            return `<div class="goal">
              <div class="g-top"><span class="n">${escapeHtml(g.name)}</span><span><b>${fmtEur(g.cur)}</b> <small style="color:var(--text-3)">/ ${fmtEur(g.target)} (${p}%)</small></span></div>
              ${meter(g.cur / g.target, '#60A5FA')}
            </div>`;
          }).join('')}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Transactions récentes</h2><button class="btn sm primary" data-act="open-new-tx">${ICONS.plus} Transaction</button></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Description</th><th>Date</th><th>Catégorie</th><th class="num">Montant</th></tr></thead>
              <tbody>${state.transactions.map(t => `
                <tr><td><b>${escapeHtml(t.label)}</b></td><td class="t-sub">${escapeHtml(t.date)}</td><td><span class="tag">${escapeHtml(t.cat)}</span></td>
                <td class="num" style="font-weight:600;color:${t.amt > 0 ? 'var(--ok)' : 'var(--text-1)'}">${signed(t.amt, fmtEur)}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // --- 3. CRYPTO ---
  const CRYPTO_SERIES = {
    '24H': { labels: ['00h', '04h', '08h', '12h', '16h', '20h', 'Maintenant'], points: [0.968, 0.974, 0.962, 0.981, 0.989, 0.994, 1] },
    '7J': { labels: ['24 Déc', '25 Déc', '26 Déc', '27 Déc', '28 Déc', '29 Déc', '30 Déc'], points: [0.91, 0.925, 0.938, 0.931, 0.962, 0.978, 1] },
    '30J': { labels: ['1 Déc', '6 Déc', '11 Déc', '16 Déc', '21 Déc', '26 Déc', '30 Déc'], points: [0.82, 0.85, 0.88, 0.865, 0.92, 0.96, 1] },
    '1A': { labels: ['Jan', 'Mars', 'Mai', 'Juil', 'Sept', 'Nov', 'Déc'], points: [0.58, 0.64, 0.72, 0.69, 0.85, 0.93, 1] }
  };

  function renderCrypto() {
    const crypto = getCryptoStats();
    const series = CRYPTO_SERIES[state.cryptoPeriod] || CRYPTO_SERIES['7J'];
    const pts = series.points.map(v => v * crypto.total);
    const min = Math.min(...pts), max = Math.max(...pts), range = (max - min) || 1;
    const coords = pts.map((v, i) => [45 + i * 120, 180 - ((v - min) / range) * 140]);
    const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(' ');
    const area = `${line} L ${coords[coords.length - 1][0].toFixed(1)} 180 L 45 180 Z`;
    const down = crypto.pnl24h < 0;
    const stroke = down ? '#F87171' : '#34D399';
    const best = crypto.best;

    return `
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--c-crypto); background:rgba(52,211,153,0.1)">${ICONS.crypto}</div><span class="kpi-name">Valeur totale</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${fmtUsd(crypto.total)}</div><div class="kpi-sub">Valorisation Spot</div></div>${renderSpark([38000, 39500, 40800, 41400, 42100, crypto.total], 64, 22, 'var(--c-crypto)')}</div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:${down ? 'var(--bad)' : 'var(--ok)'}; background:${down ? 'rgba(248,113,113,0.1)' : 'rgba(52,211,153,0.1)'}">${down ? ICONS.down : ICONS.up}</div><span class="kpi-name">PnL 24 heures</span></div>
          <div class="kpi-main"><div><div class="kpi-value" style="color:${down ? 'var(--bad)' : 'var(--ok)'}">${signed(crypto.pnl24h, fmtUsd)}</div><div class="kpi-sub"><span class="badge ${down ? 'down' : 'up'}">${down ? ICONS.down : ICONS.up} ${pct(crypto.pnl24hPct)}</span></div></div></div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div><span class="kpi-name">PnL Non Réalisé Total</span></div>
          <div class="kpi-main"><div><div class="kpi-value" style="color:${crypto.pnlTotal >= 0 ? 'var(--ok)' : 'var(--bad)'}">${signed(crypto.pnlTotal, fmtUsd)}</div><div class="kpi-sub">Prix de revient moyen</div></div></div>
        </div>
        <div class="kpi card glass">
          <div class="kpi-top"><div class="kpi-ico" style="color:var(--c-cal); background:rgba(251,191,36,0.1)">${ICONS.overview}</div><span class="kpi-name">Meilleur Actif 24h</span></div>
          <div class="kpi-main"><div><div class="kpi-value">${best ? best.sym : '—'}</div><div class="kpi-sub"><span class="badge ${best && best.chg >= 0 ? 'up' : 'down'}">${best ? pct(best.chg) : '0.00%'}</span></div></div></div>
        </div>
      </div>

      <div class="card glass">
        <div class="card-head">
          <div><h2>Historique du portefeuille</h2><div style="font-size:12.5px;color:var(--text-3);">Évolution en dollars US · ${fmtUsd(crypto.total)}</div></div>
          <div class="seg" id="crypto-period-seg" role="group" aria-label="Période">
            ${['24H', '7J', '30J', '1A'].map(p => `<button class="${state.cryptoPeriod === p ? 'on' : ''}" data-p="${p}">${p}</button>`).join('')}
          </div>
        </div>
        <div class="chart">
          <svg viewBox="0 0 800 220" style="width:100%;height:220px;" role="img" aria-label="Historique du portefeuille ${state.cryptoPeriod}">
            <defs><linearGradient id="g-cryptobig" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${stroke}" stop-opacity="0.28"/><stop offset="100%" stop-color="${stroke}" stop-opacity="0"/></linearGradient></defs>
            <line x1="40" y1="30" x2="770" y2="30" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="80" x2="770" y2="80" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="130" x2="770" y2="130" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="180" x2="770" y2="180" stroke="rgba(255,255,255,0.05)"/>
            <path d="${area}" fill="url(#g-cryptobig)"/>
            <path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            ${series.labels.map((l, i) => `<text class="axis" x="${coords[i][0].toFixed(1)}" y="204" text-anchor="middle">${l}</text>`).join('')}
          </svg>
        </div>
      </div>

      <div class="card glass">
        <div class="card-head">
          <h2>Positions d'actifs</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end">
            <span class="badge ${state.cryptoLive && state.cryptoLive.error ? 'down' : 'up'}">${ICONS.sync} ${escapeHtml(cryptoLiveLabel())}</span>
            <button class="btn sm" data-act="refresh-crypto">${ICONS.sync} Actualiser</button>
            <button class="btn sm" data-act="open-new-crypto">${ICONS.plus} Ajouter un actif</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Actif</th><th class="num">Prix Unitaire</th><th class="num">Var. 24h</th><th class="num">Quantité</th><th class="num">Valeur USD</th><th>Tendance</th><th class="num">Alerte</th></tr></thead>
            <tbody>${state.cryptoPositions.map(c => {
              const val = c.price * c.qty, isUp = c.chg >= 0;
              return `<tr>
                <td><div class="coin"><div class="sym">${escapeHtml(c.sym.slice(0, 4))}</div><div><b>${escapeHtml(c.name)}</b> <span class="t-sub">${escapeHtml(c.sym)}</span></div></div></td>
                <td class="num">${fmtUsd(c.price)}</td>
                <td class="num"><span class="badge ${isUp ? 'up' : 'down'}">${pct(c.chg)}</span></td>
                <td class="num">${c.qty}</td>
                <td class="num" style="font-weight:600">${fmtUsd(val)}</td>
                <td>${renderSpark(c.hist, 60, 18, isUp ? '#34D399' : '#F87171')}</td>
                <td class="num"><button class="icon-btn" title="Créer une alerte" data-act="alert-crypto" data-sym="${escapeHtml(c.sym)}">${ICONS.bell}</button></td>
              </tr>`;
            }).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }


  // --- Live crypto (CoinGecko) : prix réels, cache local et repli hors ligne ---
  const COIN_IDS = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', USDC: 'usd-coin' };
  const COIN_NAMES = { bitcoin: 'Bitcoin', ethereum: 'Ethereum', solana: 'Solana', 'usd-coin': 'USD Coin' };

  function cryptoLiveLabel() {
    const live = state.cryptoLive || {};
    if (live.error) return 'Hors ligne · ' + live.error;
    if (!live.updatedAt) return 'Prix de démonstration';
    const mins = Math.max(0, Math.round((Date.now() - live.updatedAt) / 60000));
    if (mins < 1) return 'Prix en direct · actualisé à l\'instant';
    if (mins < 60) return 'Prix en direct · actualisé il y a ' + mins + ' min';
    return 'Prix en direct · actualisé il y a ' + Math.round(mins / 60) + ' h';
  }

  async function fetchLiveCrypto(silent) {
    if (!state.settings.cryptoLive) return false;
    if (typeof fetch !== 'function') {
      if (!silent) toast('Ce navigateur ne permet pas les requêtes réseau directes.');
      return false;
    }
    try {
      const ids = Object.keys(COIN_IDS).map(sym => COIN_IDS[sym]).join(',');
      const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + ids + '&vs_currencies=usd&include_24hr_change=true');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      let updated = 0;
      state.cryptoPositions.forEach(p => {
        const id = COIN_IDS[String(p.sym || '').toUpperCase()];
        if (!id || !data[id]) return;
        const quote = data[id];
        if (typeof quote.usd === 'number' && quote.usd > 0) { p.price = quote.usd; updated++; }
        if (typeof quote.usd_24h_change === 'number') p.chg = quote.usd_24h_change;
        if (id === 'usd-coin') p.hist = p.hist.slice(-5).concat([quote.usd || p.price]);
      });
      state.cryptoLive = { updatedAt: Date.now(), source: 'coingecko', error: null };
      saveState();
      render({ animate: false });
      if (!silent) toast(updated ? 'Prix mis à jour (CoinGecko)' : 'Aucun prix mis à jour');
      return true;
    } catch (e) {
      const message = (e && e.message) || 'Réseau indisponible';
      state.cryptoLive = {
        updatedAt: (state.cryptoLive || {}).updatedAt || null,
        source: (state.cryptoLive || {}).source || 'seed',
        error: message
      };
      saveState();
      render({ animate: false });
      if (!silent) toast('Actualisation impossible : ' + message);
      return false;
    }
  }

  // --- Connexion Pronote --------------------------------------------------
  function currentSchoolWeek() {
    const now = new Date();
    const year = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
    let first = new Date(year, 8, 1);
    while (first.getDay() !== 1) first = new Date(year, 8, first.getDate() + 1);
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - (monday.getDay() - 1));
    const week = 1 + Math.round((monday - first) / 604800000);
    return week < 1 ? 1 : week;
  }

  async function connectPronote(url, username, password) {
    const api = window.PronoteWeb;
    if (!api) {
      toast('Client Pronote indisponible (scripts/pronote.js).');
      return false;
    }
    state.pronote = Object.assign({}, state.pronote, { error: null, step: 'Ouverture de la session…' });
    render({ animate: false });
    const client = new api.PronoteClient({
      proxy: state.settings.proxy || '',
      onStep: step => { state.pronote = Object.assign({}, state.pronote, { step: step }); render({ animate: false }); }
    });
    try {
      const account = await client.login({ url: url, username: username, password: password });
      const week = currentSchoolWeek();
      const homework = await client.fetchHomework(account.session, week);
      const schedule = await client.fetchTimetable(account.session, account.resource, week);
      state.pronoteHomework = homework;
      state.pronoteSchedule = schedule;
      state.pronote = {
        connected: true, student: account.studentName, establishment: account.establishment,
        className: account.className, updatedAt: Date.now(), error: null, step: '',
        url: url, username: username
      };
      saveState();
      render({ animate: false });
      toast('Pronote connecté : ' + account.establishment);
      return true;
    } catch (e) {
      const message = (e && e.message) || 'Connexion impossible';
      state.pronote = Object.assign({}, state.pronote, { connected: false, error: message, step: '' });
      saveState();
      render({ animate: false });
      toast('Connexion Pronote impossible : ' + message);
      return false;
    }
  }

  function disconnectPronote() {
    state.pronote = Object.assign({}, clone(DEFAULT_STATE.pronote));
    state.pronoteHomework = clone(DEFAULT_STATE.pronoteHomework);
    state.pronoteSchedule = clone(DEFAULT_STATE.pronoteSchedule);
    saveState();
    render({ animate: false });
    toast('Déconnexion Pronote · retour aux données de démonstration');
  }

  // --- 4. CALORIES ---
  function renderCalories() {
    const macros = getMacros();
    const pctRing = Math.min(100, Math.round((macros.kcal / macros.target) * 100));
    const circ = 2 * Math.PI * 70;
    const offset = circ - (pctRing / 100) * circ;
    const days = [
      { l: 'J-6', h: 45 }, { l: 'J-5', h: 52 }, { l: 'J-4', h: 40 },
      { l: 'J-3', h: 58 }, { l: 'J-2', h: 50 }, { l: 'Hier', h: 55 },
      { l: 'Auj.', h: Math.max(8, Math.min(60, Math.round(macros.kcal / 35))) }
    ];

    return `
      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head"><h2>Bilan énergétique du jour</h2><div style="font-size:12px;color:var(--text-3);">Objectif : ${fmtNum(macros.target)} kcal</div></div>
          <div class="ring-wrap">
            <div class="ring">
              <svg viewBox="0 0 170 170" role="img" aria-label="${pctRing}% de l'objectif calorique atteint">
                <circle class="track" cx="85" cy="85" r="70" fill="none" stroke-width="12"/>
                <circle class="fill" cx="85" cy="85" r="70" fill="none" stroke-width="12" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
              </svg>
              <div class="ring-center"><span class="big">${fmtNum(macros.rem)}</span><span class="small">kcal restantes</span></div>
            </div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;">
              <div class="bar-row"><span class="name">Consommées</span>${meter(macros.kcal / macros.target, 'var(--c-cal)')}<span class="val">${fmtNum(macros.kcal)}</span></div>
              <div class="bar-row"><span class="name">Protéines (4 kcal/g)</span>${meter(macros.p / MACRO_TARGETS.p, '#60A5FA')}<span class="val">${macros.p} / ${MACRO_TARGETS.p}g</span></div>
              <div class="bar-row"><span class="name">Glucides (4 kcal/g)</span>${meter(macros.c / MACRO_TARGETS.c, '#FBBF24')}<span class="val">${macros.c} / ${MACRO_TARGETS.c}g</span></div>
              <div class="bar-row"><span class="name">Lipides (9 kcal/g)</span>${meter(macros.f / MACRO_TARGETS.f, '#F472B6')}<span class="val">${macros.f} / ${MACRO_TARGETS.f}g</span></div>
            </div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Hydratation</h2>
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:12px;color:var(--text-3);">${state.waterGlasses * WATER_ML} / ${WATER_GOAL * WATER_ML} ml</span>
              <button class="btn sm" data-act="drink-water">${ICONS.water} Verre d'eau</button>
            </div>
          </div>
          <p style="font-size:12.5px;color:var(--text-2);margin-bottom:12px;">Cliquez sur un verre pour enregistrer chaque prise (250 ml) :</p>
          <div class="glasses" style="margin-bottom:18px;">
            ${Array.from({ length: WATER_GOAL }, (_, i) => `
              <button class="glass-cup ${i < state.waterGlasses ? 'on' : ''}" data-act="set-water" data-count="${i + 1}" title="Verre ${i + 1}" aria-label="Verre ${i + 1}">${ICONS.check}</button>
            `).join('')}
          </div>
          <div class="card-title" style="margin-bottom:8px">Historique des 7 derniers jours (kcal)</div>
          <div class="chart">
            <svg viewBox="0 0 360 88" style="width:100%;height:88px;" role="img" aria-label="Historique calorique des 7 derniers jours">
              ${days.map((d, i) => {
                const x = 14 + i * 49;
                return `<rect x="${x}" y="${73 - d.h}" width="26" height="${d.h}" rx="3" fill="#FBBF24" opacity="${i === 6 ? '1' : '0.42'}"/>
                        <text class="axis" x="${x + 13}" y="86" text-anchor="middle">${d.l}</text>`;
              }).join('')}
            </svg>
          </div>
        </div>
      </div>

      <div class="card glass">
        <div class="card-head"><h2>Journal des repas</h2><button class="btn sm primary" data-act="open-new-meal">${ICONS.plus} Ajouter un aliment</button></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Repas</th><th>Aliments & description</th><th class="num">Calories</th><th class="num">Prot.</th><th class="num">Gluc.</th><th class="num">Lip.</th><th class="num">Action</th></tr></thead>
            <tbody>${state.meals.map(m => `
              <tr>
                <td><span class="tag" style="background:rgba(251,191,36,0.1);color:var(--c-cal);border-color:rgba(251,191,36,0.25)">${escapeHtml(m.type)}</span></td>
                <td><b>${escapeHtml(m.name)}</b></td>
                <td class="num" style="font-weight:600">${m.kcal} kcal</td>
                <td class="num">${m.p || 0}g</td><td class="num">${m.c || 0}g</td><td class="num">${m.f || 0}g</td>
                <td class="num"><button class="icon-btn" title="Supprimer" data-act="del-meal" data-id="${escapeHtml(m.id)}">${ICONS.trash}</button></td>
              </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  // --- 5. PRONOTE ---
  function renderPronote() {
    const { index: nextIdx } = getNextClass();
    const avg = state.pronoteGrades.length
      ? state.pronoteGrades.reduce((s, g) => s + g.avg, 0) / state.pronoteGrades.length : 0;
    const pronote = state.pronote || {};
    const syncLabel = pronote.updatedAt
      ? 'synchronisé ' + new Date(pronote.updatedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
      : '';

    return `
      <div class="card glass" style="margin-bottom:14px">
        <div class="card-head">
          <div>
            <h2>${pronote.connected ? escapeHtml(pronote.establishment || 'Établissement') : 'Pronote · mode démonstration'}</h2>
            <div style="font-size:12.5px;color:var(--text-3);">${pronote.connected
              ? escapeHtml([pronote.student, pronote.className, syncLabel].filter(Boolean).join(' · '))
              : 'Connectez votre espace élève pour afficher vos devoirs, votre emploi du temps et vos moyennes réels.'}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
            ${pronote.connected
              ? `<button class="btn sm" data-act="pronote-refresh">${ICONS.sync} Synchroniser</button>
                 <button class="btn sm ghost" data-act="pronote-disconnect">Déconnexion</button>`
              : `<button class="btn sm primary" data-act="open-pronote-connect">${ICONS.lock} Se connecter</button>`}
          </div>
        </div>
        ${pronote.error ? `<div class="badge down" style="margin-top:10px">${escapeHtml(pronote.error)}</div>` : ''}
        ${pronote.step ? `<div class="badge" style="margin-top:10px">${escapeHtml(pronote.step)}</div>` : ''}
      </div>

      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head"><h2>Emploi du temps du jour</h2><div class="chips"><span class="chip on">${escapeHtml(getTodayLabel())}</span></div></div>
          <div class="schedule">
            ${state.pronoteSchedule.map((s, i) => `
              <div class="slot ${i === nextIdx ? 'next' : ''}">
                <div class="time">${escapeHtml(s.time)}</div>
                <div class="course" style="--ac:${escapeHtml(s.color)}">
                  <div class="s1">${escapeHtml(s.sub)}${i === nextIdx ? ' <span class="tag" style="margin-left:6px;">Prochain cours</span>' : ''}</div>
                  <div class="s2"><span>${escapeHtml(s.room)}</span><span>${escapeHtml(s.prof)}</span></div>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Devoirs à rendre</h2><button class="btn sm" data-act="open-new-hw">${ICONS.plus} Devoir</button></div>
          ${state.pronoteHomework.map(h => `
            <div class="rowitem">
              <button class="check ${h.done ? 'on' : ''}" data-act="toggle-hw" data-id="${escapeHtml(h.id)}" aria-label="Marquer le devoir">${ICONS.check}</button>
              <div class="grow ${h.done ? 'done' : ''}">
                <div class="t1">${escapeHtml(h.title)}</div>
                <div class="t2"><span class="tag" style="color:var(--c-pronote)">${escapeHtml(h.sub)}</span><span>${escapeHtml(h.due)}</span>${h.urgent ? '<span class="prio high">URGENT</span>' : ''}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head"><h2>Moyennes par matière</h2><div style="font-size:12px;color:var(--text-3);">Trimestre 2 · Moyenne ${avg.toFixed(1)} / 20</div></div>
          <div style="display:flex;flex-direction:column;gap:11px;">
            ${state.pronoteGrades.map(g => `
              <div class="grade-bar">
                <span class="subject">${escapeHtml(g.sub)}<small>Dernière note : ${escapeHtml(g.last)} · Coeff. ${g.coeff}</small></span>
                ${meter(g.avg / 20, '#F472B6')}
                <span class="val">${g.avg.toFixed(1)} / 20</span>
              </div>`).join('')}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Vie scolaire & assiduité</h2><span class="badge up">Statut irréprochable</span></div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
            <div class="stat-box"><div style="font-size:24px;font-weight:700;color:var(--ok);">0</div><div style="font-size:12px;color:var(--text-3);margin-top:2px;">Absences non justifiées</div></div>
            <div class="stat-box"><div style="font-size:24px;font-weight:700;color:var(--warn);">1</div><div style="font-size:12px;color:var(--text-3);margin-top:2px;">Retard (justifié)</div></div>
          </div>
          <div class="card-title" style="margin-bottom:6px">Dernière note saisie</div>
          <div class="stat-box stat-inline">
            <div><div style="font-weight:600;font-size:13.5px;">DS N°3 · Informatique (Arbres binaires)</div><div style="font-size:11.5px;color:var(--text-3);">Coeff. 3 · Moyenne classe : 13.4/20</div></div>
            <div style="font-size:20px;font-weight:700;color:var(--ok);white-space:nowrap;">18.5 <small style="font-size:11px;color:var(--text-3)">/20</small></div>
          </div>
        </div>
      </div>
    `;
  }

  // --- 6. TASKS (Liste & Kanban) ---
  function renderTasks() {
    let filtered = state.tasks;
    if (state.taskFilterPrio !== 'all') filtered = filtered.filter(t => t.prio === state.taskFilterPrio);
    if (state.taskFilterTag !== 'all') filtered = filtered.filter(t => t.tag === state.taskFilterTag);
    const tags = Array.from(new Set(state.tasks.map(t => t.tag))).sort();
    const todoList = filtered.filter(t => t.status === 'todo');
    const inProgList = filtered.filter(t => t.status === 'in_progress');
    const doneList = filtered.filter(t => t.status === 'done');

    return `
      <div class="card glass">
        <div class="card-head" style="margin-bottom:14px;">
          <div><h2>Tâches & Routines</h2><div style="font-size:12.5px;color:var(--text-3);margin-top:2px;">${filtered.length} tâche${filtered.length > 1 ? 's' : ''} affichée${filtered.length > 1 ? 's' : ''} sur ${state.tasks.length}</div></div>
          <button class="btn primary" data-act="open-new-task">${ICONS.plus} Nouvelle tâche</button>
        </div>
        <div class="view-toolbar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="seg" id="task-view-seg" role="group" aria-label="Mode d'affichage">
              <button class="${state.tasksViewMode === 'list' ? 'on' : ''}" data-vm="list">Vue Liste</button>
              <button class="${state.tasksViewMode === 'kanban' ? 'on' : ''}" data-vm="kanban">Vue Kanban</button>
            </div>
            <div class="chips" id="task-prio-chips" role="group" aria-label="Filtrer par priorité">
              ${[['all', 'Toutes'], ['high', 'Haute'], ['medium', 'Moyenne'], ['low', 'Basse']].map(([v, l]) => `<button class="chip ${state.taskFilterPrio === v ? 'on' : ''}" data-prio="${v}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="chips" id="task-tag-chips" role="group" aria-label="Filtrer par catégorie">
            <button class="chip ${state.taskFilterTag === 'all' ? 'on' : ''}" data-tag="all">Toutes catégories</button>
            ${tags.map(t => `<button class="chip ${state.taskFilterTag === t ? 'on' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
          </div>
        </div>
      </div>

      ${state.tasksViewMode === 'list' ? `
        <div class="card glass">
          <div class="card-head"><h2>Liste des tâches (${filtered.length})</h2></div>
          ${filtered.length === 0 ? '<div class="empty">Aucune tâche ne correspond aux filtres sélectionnés.</div>' : ''}
          ${filtered.map(t => `
            <div class="rowitem">
              <button class="check ${t.status === 'done' ? 'on' : ''}" data-act="toggle-task" data-id="${escapeHtml(t.id)}" aria-label="Marquer la tâche">${ICONS.check}</button>
              <div class="grow ${t.status === 'done' ? 'done' : ''}">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2"><span class="prio ${t.prio}">${t.prio.toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span><span>Échéance : ${escapeHtml(t.due)}</span></div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn sm" data-act="cycle-task-status" data-id="${escapeHtml(t.id)}" title="Changer le statut">${statusLabel(t.status)}</button>
                <button class="icon-btn" data-act="del-task" data-id="${escapeHtml(t.id)}" title="Supprimer" aria-label="Supprimer la tâche">${ICONS.trash}</button>
              </div>
            </div>`).join('')}
        </div>
      ` : `
        <div class="kanban">
          ${[['todo', 'À faire', todoList], ['in_progress', 'En cours', inProgList], ['done', 'Terminé', doneList]].map(([col, label, list]) => `
            <div class="kcol" data-col="${col}">
              <div class="kcol-head"><span>${label}</span><span class="count">${list.length}</span></div>
              ${list.map(renderKanbanCard).join('')}
              ${list.length === 0 ? '<div class="empty" style="font-size:12px;padding:16px 0;">Aucune tâche</div>' : ''}
            </div>`).join('')}
        </div>
      `}
    `;
  }

  function statusLabel(s) { return s === 'todo' ? 'À faire' : s === 'in_progress' ? 'En cours' : 'Terminé'; }
  function renderKanbanCard(t) {
    return `<div class="kcard" draggable="true" data-id="${escapeHtml(t.id)}">
      <div class="kc-top"><span class="prio ${t.prio}">${t.prio.toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span></div>
      <div class="kc-title">${escapeHtml(t.title)}</div>
      <div class="kc-foot" style="margin-top:8px;">
        <span>${escapeHtml(t.due)}</span><span class="spacer"></span>
        <button class="btn sm ghost" style="padding:3px 7px;" data-act="cycle-task-status" data-id="${escapeHtml(t.id)}" title="Changer le statut">${statusLabel(t.status)}</button>
        <button class="icon-btn" style="width:26px;height:26px;" data-act="del-task" data-id="${escapeHtml(t.id)}" title="Supprimer" aria-label="Supprimer la tâche">${ICONS.trash}</button>
      </div>
    </div>`;
  }

  // --- Router & Page Controller ---
  const views = { overview: renderOverview, finance: renderFinance, crypto: renderCrypto, calories: renderCalories, pronote: renderPronote, tasks: renderTasks };
  let currentView = null;

  function getCurrentView() {
    const hash = (location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (hash === '' || hash === 'home') return 'overview';
    return views[hash] ? hash : 'overview';
  }

  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render(opts = {}) {
    const current = getCurrentView();
    const root = document.getElementById('view-root');
    if (!root) return;
    const viewChanged = current !== currentView;
    currentView = current;

    const mount = () => {
      root.innerHTML = views[current]();
      document.querySelectorAll('[data-view]').forEach(el => {
        const active = el.dataset.view === current;
        el.classList.toggle('active', active);
        if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
      });
      updateGreeting();
      if (current === 'tasks' && state.tasksViewMode === 'kanban') setupKanbanDragDrop();

      if (window.gsap && !reducedMotion() && opts.animate !== false) {
        const targets = root.querySelectorAll('.card, .kcol, .rowitem, tbody tr, .kcard');
        window.gsap.killTweensOf(targets);
        window.gsap.fromTo(targets, { opacity: 0, y: 9 },
          { opacity: 1, y: 0, duration: 0.3, stagger: { each: 0.018, from: 'start' }, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    };

    if (viewChanged && window.gsap && !reducedMotion() && opts.animate !== false && root.children.length) {
      window.gsap.to(root, { opacity: 0, y: -6, duration: 0.12, ease: 'power1.in', onComplete: () => {
        window.gsap.set(root, { y: 6 });
        mount();
        window.gsap.to(root, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
      }});
    } else {
      mount();
    }
  }

  function updateGreeting() {
    const el = document.getElementById('greeting-text');
    if (!el) return;
    const h = new Date().getHours();
    const word = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    el.innerHTML = `${word} <small>${escapeHtml(getTodayLabel())} · Tout est synchronisé</small>`;
  }

  // --- Toast Notification ---
  function toast(msg) {
    const wrap = document.getElementById('toasts');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${ICONS.check} <span>${escapeHtml(msg)}</span>`;
    wrap.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(10px)';
      t.style.transition = 'all 0.25s ease';
      setTimeout(() => t.remove(), 250);
    }, 2400);
  }

  function clickFeedback(el) {
    if (!el || reducedMotion()) return;
    el.classList.remove('tap-feedback');
    void el.offsetWidth;
    el.classList.add('tap-feedback');
    if (window.gsap) {
      window.gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.22, ease: 'back.out(2.2)', clearProps: 'transform' });
    }
  }

  // --- Kanban Drag & Drop + touch status cycling ---
  function setupKanbanDragDrop() {
    let draggedId = null;
    document.querySelectorAll('.kcard').forEach(card => {
      card.addEventListener('dragstart', e => {
        draggedId = card.dataset.id;
        card.classList.add('dragging');
        if (e.dataTransfer) e.dataTransfer.setData('text/plain', draggedId);
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
    });
    document.querySelectorAll('.kcol').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drop-target'); });
      col.addEventListener('dragleave', () => col.classList.remove('drop-target'));
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('drop-target');
        const id = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || draggedId;
        const targetCol = col.dataset.col;
        if (id && targetCol) {
          const t = state.tasks.find(x => x.id === id);
          if (t && t.status !== targetCol) {
            t.status = targetCol;
            saveState();
            render({ animate: false });
            toast(`Tâche déplacée dans « ${statusLabel(targetCol)} »`);
          }
        }
      });
    });
  }

  // --- Event Delegation for UI actions ---
  document.addEventListener('click', e => {
    const interactive = e.target.closest('.btn, .chip, .seg button, .check, .glass-cup, .icon-btn, .nav-item, .sync-btn, .pitem');
    if (interactive) clickFeedback(interactive);

    const act = el => e.target.closest(`[data-act="${el}"]`);

    let b = act('toggle-task');
    if (b) {
      const t = state.tasks.find(x => x.id === b.dataset.id);
      if (t) {
        t.status = t.status === 'done' ? 'todo' : 'done';
        saveState(); render({ animate: false });
        toast(t.status === 'done' ? 'Tâche marquée comme terminée !' : 'Tâche rouverte');
      }
      return;
    }
    b = act('cycle-task-status');
    if (b) {
      const t = state.tasks.find(x => x.id === b.dataset.id);
      if (t) {
        const order = ['todo', 'in_progress', 'done'];
        t.status = order[(order.indexOf(t.status) + 1) % order.length];
        saveState(); render({ animate: false });
        toast(`Statut : ${statusLabel(t.status)}`);
      }
      return;
    }
    b = act('del-task');
    if (b) {
      state.tasks = state.tasks.filter(x => x.id !== b.dataset.id);
      saveState(); render({ animate: false }); toast('Tâche supprimée'); return;
    }
    b = act('toggle-hw');
    if (b) {
      const h = state.pronoteHomework.find(x => x.id === b.dataset.id);
      if (h) {
        h.done = !h.done;
        saveState(); render({ animate: false });
        toast(h.done ? 'Devoir validé !' : 'Devoir remis à faire');
      }
      return;
    }
    b = act('set-water');
    if (b) {
      const count = parseInt(b.dataset.count, 10);
      state.waterGlasses = state.waterGlasses === count ? count - 1 : count;
      saveState(); render({ animate: false });
      toast(`Hydratation : ${state.waterGlasses * WATER_ML} ml bus`);
      return;
    }
    b = act('drink-water');
    if (b) {
      state.waterGlasses = Math.min(WATER_GOAL, state.waterGlasses + 1);
      saveState(); render({ animate: false });
      toast(`Hydratation : ${state.waterGlasses * WATER_ML} ml`);
      return;
    }
    b = act('del-meal');
    if (b) {
      state.meals = state.meals.filter(x => x.id !== b.dataset.id);
      saveState(); render({ animate: false }); toast('Aliment retiré du journal'); return;
    }
    b = act('alert-crypto');
    if (b) { toast(`Alerte programmée sur ${b.dataset.sym} (+/- 5%)`); return; }
    b = act('refresh-crypto');
    if (b) { fetchLiveCrypto(false); return; }
    b = act('open-pronote-connect');
    if (b) { openModal('pronote'); return; }
    b = act('pronote-refresh');
    if (b) { openModal('pronote'); return; }
    b = act('pronote-disconnect');
    if (b) { disconnectPronote(); return; }
    b = act('close-modal');
    if (b) { closeModal(); return; }

    const btnVm = e.target.closest('#task-view-seg button');
    if (btnVm) { state.tasksViewMode = btnVm.dataset.vm; saveState(); render({ animate: false }); return; }
    const btnPrio = e.target.closest('#task-prio-chips button');
    if (btnPrio) { state.taskFilterPrio = btnPrio.dataset.prio; saveState(); render({ animate: false }); return; }
    const btnTag = e.target.closest('#task-tag-chips button');
    if (btnTag) { state.taskFilterTag = btnTag.dataset.tag; saveState(); render({ animate: false }); return; }
    const btnPer = e.target.closest('#crypto-period-seg button');
    if (btnPer) { state.cryptoPeriod = btnPer.dataset.p; saveState(); render({ animate: false }); return; }

    const modalTriggers = { 'open-new-task': 'task', 'open-new-meal': 'meal', 'open-new-tx': 'tx', 'open-new-goal': 'goal', 'open-new-hw': 'hw', 'open-new-crypto': 'crypto' };
    for (const [key, type] of Object.entries(modalTriggers)) {
      if (act(key)) { openModal(type); return; }
    }

    if (e.target.id === 'modal-overlay') { closeModal(); return; }
    if (e.target.id === 'palette-overlay') { closePalette(); return; }
    if (e.target.closest('#open-palette-btn')) { openPalette(); return; }

    if (e.target.closest('#toggle-glass-btn')) {
      toggleGlassMode(); return;
    }
    if (e.target.closest('#toggle-rail-btn')) {
      state.railMode = !state.railMode; applyRailMode(); saveState(); return;
    }
    if (e.target.closest('#sync-btn')) {
      const btn = document.getElementById('sync-btn');
      if (btn) { btn.style.transform = 'rotate(180deg)'; btn.style.transition = 'transform 0.5s ease';
        setTimeout(() => { btn.style.transform = ''; }, 500); }
      fetchLiveCrypto(true);
      toast('Actualisation des services…');
      return;
    }
  });

  function toggleGlassMode() {
    state.glassMode = state.glassMode === 'standard' ? 'soft' : 'standard';
    applyGlassMode(); saveState();
    toast(`Verre liquide : mode ${state.glassMode === 'soft' ? 'subtil' : 'profond'}`);
  }
  function applyGlassMode() {
    if (state.glassMode === 'soft') document.documentElement.setAttribute('data-glass', 'soft');
    else document.documentElement.removeAttribute('data-glass');
  }
  function applyRailMode() {
    if (state.railMode) document.documentElement.setAttribute('data-rail', 'true');
    else document.documentElement.removeAttribute('data-rail');
  }

  // --- Modals Controller ---
  const MODAL_TITLES = {
    task: 'Nouvelle Tâche', meal: 'Ajouter un aliment / repas', tx: 'Nouvelle Transaction',
    goal: 'Nouvel Objectif d’épargne', hw: 'Nouveau Devoir Pronote', crypto: 'Ajouter une position Crypto',
    pronote: 'Connexion Pronote'
  };

  function openModal(type) {
    state.modalOpen = type;
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!overlay || !body) return;

    const fields = {
      task: `
        <div><label class="flabel" for="m-task-title">Titre de la tâche</label><input class="input" id="m-task-title" placeholder="Ex: Réviser chapitre 4" autofocus></div>
        <div class="frow">
          <div><label class="flabel" for="m-task-prio">Priorité</label><select class="input" id="m-task-prio"><option value="high">Haute</option><option value="medium" selected>Moyenne</option><option value="low">Basse</option></select></div>
          <div><label class="flabel" for="m-task-tag">Catégorie / Tag</label><input class="input" id="m-task-tag" placeholder="Cours, Dev, Perso" value="Cours"></div>
        </div>
        <div><label class="flabel" for="m-task-due">Échéance</label><input class="input" id="m-task-due" placeholder="Demain, 2 janv." value="Demain"></div>`,
      meal: `
        <div><label class="flabel" for="m-meal-name">Description de l'aliment</label><input class="input" id="m-meal-name" placeholder="Ex: Riz basmati & blanc de dinde" autofocus></div>
        <div class="frow">
          <div><label class="flabel" for="m-meal-type">Repas</label><select class="input" id="m-meal-type"><option>Petit-déjeuner</option><option selected>Déjeuner</option><option>Collation</option><option>Dîner</option></select></div>
          <div><label class="flabel" for="m-meal-kcal">Calories (kcal)</label><input class="input" id="m-meal-kcal" type="number" min="1" placeholder="450" value="450"></div>
        </div>
        <div class="frow">
          <div><label class="flabel" for="m-meal-p">Protéines (g)</label><input class="input" id="m-meal-p" type="number" min="0" placeholder="30" value="30"></div>
          <div><label class="flabel" for="m-meal-c">Glucides (g)</label><input class="input" id="m-meal-c" type="number" min="0" placeholder="45" value="45"></div>
        </div>`,
      tx: `
        <div><label class="flabel" for="m-tx-label">Description</label><input class="input" id="m-tx-label" placeholder="Ex: Déjeuner boulangerie" autofocus></div>
        <div class="frow">
          <div><label class="flabel" for="m-tx-cat">Catégorie</label><input class="input" id="m-tx-cat" placeholder="Alimentation, Loisirs..." value="Alimentation"></div>
          <div><label class="flabel" for="m-tx-amt">Montant EUR (négatif si dépense)</label><input class="input" id="m-tx-amt" type="number" step="0.01" placeholder="-12.50" value="-12.50"></div>
        </div>
        <div><label class="flabel" for="m-tx-acc">Compte à débiter / créditer</label><select class="input" id="m-tx-acc">${state.financeAccounts.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`).join('')}</select></div>`,
      goal: `
        <div><label class="flabel" for="m-goal-name">Nom de l'objectif</label><input class="input" id="m-goal-name" placeholder="Ex: Permis de conduire" autofocus></div>
        <div class="frow">
          <div><label class="flabel" for="m-goal-cur">Montant actuel (€)</label><input class="input" id="m-goal-cur" type="number" min="0" value="200"></div>
          <div><label class="flabel" for="m-goal-tgt">Cible (€)</label><input class="input" id="m-goal-tgt" type="number" min="1" value="1500"></div>
        </div>`,
      hw: `
        <div><label class="flabel" for="m-hw-sub">Matière</label><input class="input" id="m-hw-sub" placeholder="Mathématiques, Physique..." autofocus value="Mathématiques"></div>
        <div><label class="flabel" for="m-hw-title">Intitulé du devoir</label><input class="input" id="m-hw-title" placeholder="Ex: DM N°4 exercices 1 à 3"></div>
        <div><label class="flabel" for="m-hw-due">Date d'échéance</label><input class="input" id="m-hw-due" placeholder="Lundi 6 Janvier" value="Lundi 6 Janvier"></div>`,
      crypto: `
        <div class="frow">
          <div><label class="flabel" for="m-c-sym">Symbole</label><input class="input" id="m-c-sym" placeholder="AVAX" value="AVAX" autofocus></div>
          <div><label class="flabel" for="m-c-name">Nom complet</label><input class="input" id="m-c-name" placeholder="Avalanche" value="Avalanche"></div>
        </div>
        <div class="frow">
          <div><label class="flabel" for="m-c-price">Prix unitaire ($)</label><input class="input" id="m-c-price" type="number" min="0.0001" step="0.01" value="38.50"></div>
          <div><label class="flabel" for="m-c-qty">Quantité</label><input class="input" id="m-c-qty" type="number" min="0.0001" step="0.001" value="12"></div>
        </div>`,
      pronote: `
        <div><label class="flabel" for="m-pn-url">Adresse de l'espace élève</label><input class="input" id="m-pn-url" placeholder="https://mon-etablissement.index-education.net/pronote" value="${escapeHtml((state.pronote && state.pronote.url) || 'https://demo.index-education.net/pronote')}"></div>
        <div class="frow">
          <div><label class="flabel" for="m-pn-user">Identifiant</label><input class="input" id="m-pn-user" placeholder="prenom.nom" value="${escapeHtml((state.pronote && state.pronote.username) || '')}" autofocus></div>
          <div><label class="flabel" for="m-pn-pass">Mot de passe</label><input class="input" id="m-pn-pass" type="password" placeholder="Mot de passe Pronote" autocomplete="off"></div>
        </div>
        <div><label class="flabel" for="m-pn-proxy">Proxy Pronote (optionnel)</label><input class="input" id="m-pn-proxy" placeholder="http://localhost:8787/pronote" value="${escapeHtml((state.settings && state.settings.proxy) || '')}"></div>
        <p style="font-size:12px;color:var(--text-3);margin:12px 0 0;line-height:1.55">Les identifiants ne quittent votre navigateur que pour votre établissement. Les serveurs Pronote refusant les appels inter-origines, renseignez ici un proxy local (<code>node tools/pronote-proxy.mjs</code>) pour activer la connexion depuis le navigateur.</p>`
    };
    const submitLabel = { task: 'Enregistrer', meal: 'Ajouter au journal', tx: 'Enregistrer', goal: 'Créer', hw: 'Ajouter', crypto: "Ajouter l'actif", pronote: 'Se connecter' }[type];

    body.innerHTML = `
      <h3 id="modal-title">${escapeHtml(MODAL_TITLES[type] || '')}</h3>
      <div class="fields">${fields[type] || ''}</div>
      <div class="actions">
        <button class="btn ghost" data-act="close-modal" type="button">Annuler</button>
        <button class="btn primary" id="modal-submit" type="button">${submitLabel}</button>
      </div>`;

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    const first = body.querySelector('input, select');
    if (first) setTimeout(() => first.focus(), 20);
    if (window.gsap && !reducedMotion()) {
      window.gsap.fromTo(body, { opacity: 0, y: 10, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
    }

    document.getElementById('modal-submit').onclick = () => submitModal(type);
  }

  function submitModal(type) {
    const val = id => (document.getElementById(id) || {}).value;
    const num = id => parseFloat(val(id));
    if (type === 'task') {
      const title = (val('m-task-title') || '').trim();
      if (!title) return focusInvalid('m-task-title');
      state.tasks.unshift({ id: 't_' + Date.now(), title, prio: val('m-task-prio'), tag: (val('m-task-tag') || '').trim() || 'Général', due: (val('m-task-due') || '').trim() || 'Aujourd’hui', status: 'todo' });
      toast('Nouvelle tâche ajoutée');
    } else if (type === 'meal') {
      const name = (val('m-meal-name') || '').trim();
      const kcal = num('m-meal-kcal');
      if (!name || !(kcal > 0)) return focusInvalid(!name ? 'm-meal-name' : 'm-meal-kcal');
      const p = Math.max(0, num('m-meal-p') || 0), c = Math.max(0, num('m-meal-c') || 0);
      state.meals.push({ id: 'm_' + Date.now(), type: val('m-meal-type'), name, kcal, p, c, f: Math.max(0, Math.round((kcal - (p * 4 + c * 4)) / 9)) });
      toast('Repas enregistré');
    } else if (type === 'tx') {
      const label = (val('m-tx-label') || '').trim();
      const amt = num('m-tx-amt');
      if (!label || !isFinite(amt) || amt === 0) return focusInvalid(!label ? 'm-tx-label' : 'm-tx-amt');
      state.transactions.unshift({ id: 'tx_' + Date.now(), label, cat: (val('m-tx-cat') || '').trim() || 'Divers', amt, date: getShortDateLabel(), status: 'Effectué' });
      const acc = state.financeAccounts.find(a => a.id === val('m-tx-acc')) || state.financeAccounts[0];
      if (acc) acc.bal = Math.round((acc.bal + amt) * 100) / 100;
      toast('Transaction ajoutée');
    } else if (type === 'goal') {
      const name = (val('m-goal-name') || '').trim();
      const cur = Math.max(0, num('m-goal-cur') || 0), target = num('m-goal-tgt');
      if (!name || !(target > 0)) return focusInvalid(!name ? 'm-goal-name' : 'm-goal-tgt');
      state.savingsGoals.push({ name, cur, target });
      toast('Objectif créé');
    } else if (type === 'hw') {
      const sub = (val('m-hw-sub') || '').trim(), title = (val('m-hw-title') || '').trim();
      if (!sub || !title) return focusInvalid(!sub ? 'm-hw-sub' : 'm-hw-title');
      state.pronoteHomework.unshift({ id: 'h_' + Date.now(), sub, title, due: (val('m-hw-due') || '').trim() || 'Bientôt', urgent: false, done: false });
      toast('Devoir ajouté');
    } else if (type === 'crypto') {
      const sym = (val('m-c-sym') || '').trim().toUpperCase(), name = (val('m-c-name') || '').trim();
      const price = num('m-c-price'), qty = num('m-c-qty');
      if (!sym || !name || !(price > 0) || !(qty > 0)) return focusInvalid(!sym ? 'm-c-sym' : !name ? 'm-c-name' : !(price > 0) ? 'm-c-price' : 'm-c-qty');
      state.cryptoPositions.push({ id: sym.toLowerCase(), name, sym, price, chg: 1.25, qty, cost: price * 0.9, hist: [price * 0.95, price * 0.98, price] });
      toast(`Position ${sym} ajoutée`);
    } else if (type === 'pronote') {
      const url = (val('m-pn-url') || '').trim();
      const user = (val('m-pn-user') || '').trim();
      const pass = val('m-pn-pass') || '';
      const proxy = (val('m-pn-proxy') || '').trim();
      if (!url) return focusInvalid('m-pn-url');
      if (!user) return focusInvalid('m-pn-user');
      if (!pass) return focusInvalid('m-pn-pass');
      state.settings.proxy = proxy;
      saveState();
      closeModal();
      connectPronote(url, user, pass);
      return;
    }
    saveState();
    closeModal();
    render({ animate: false });
  }

  function focusInvalid(id) {
    const el = document.getElementById(id);
    if (el) { el.focus(); el.classList.add('input-invalid'); setTimeout(() => el.classList.remove('input-invalid'), 900); }
  }

  function closeModal() {
    state.modalOpen = null;
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  window.closeDashboardModal = closeModal;

  // --- Command Palette (⌘K) with keyboard navigation ---
  const PALETTE_COMMANDS = [
    { label: 'Vue d’ensemble (Accueil)', hint: 'Navigation', k: 'G H', act: () => navigateTo('overview') },
    { label: 'Tâches & Routines (Liste / Kanban)', hint: 'Navigation', k: 'G T', act: () => navigateTo('tasks') },
    { label: 'Calories & Journal Nutrition', hint: 'Navigation', k: 'G C', act: () => navigateTo('calories') },
    { label: 'Crypto & Valorisation Portefeuille', hint: 'Navigation', k: 'G K', act: () => navigateTo('crypto') },
    { label: 'Pronote (Emploi du temps & Devoirs)', hint: 'Navigation', k: 'G P', act: () => navigateTo('pronote') },
    { label: 'Finance & Gestion Budgétaire', hint: 'Navigation', k: 'G F', act: () => navigateTo('finance') },
    { label: 'Créer une nouvelle tâche', hint: 'Action', k: 'N T', act: () => openModal('task') },
    { label: 'Boire un verre d’eau (250 ml)', hint: 'Action', k: 'W', act: () => { state.waterGlasses = Math.min(WATER_GOAL, state.waterGlasses + 1); saveState(); render({ animate: false }); toast('Verre d’eau enregistré'); } },
    { label: 'Enregistrer un aliment consommé', hint: 'Action', k: 'N M', act: () => openModal('meal') },
    { label: 'Ajouter un devoir Pronote', hint: 'Action', k: 'N D', act: () => openModal('hw') },
    { label: 'Créer un objectif d’épargne', hint: 'Action', k: 'N G', act: () => openModal('goal') },
    { label: 'Ajouter une transaction bancaire', hint: 'Action', k: 'N X', act: () => openModal('tx') },
    { label: 'Ajouter une position crypto', hint: 'Action', k: 'N A', act: () => openModal('crypto') },
    { label: 'Bascule Liste / Kanban des tâches', hint: 'Préférence', k: 'V K', act: () => { state.tasksViewMode = state.tasksViewMode === 'list' ? 'kanban' : 'list'; saveState(); navigateTo('tasks'); toast(`Vue ${state.tasksViewMode === 'list' ? 'Liste' : 'Kanban'}`); } },
    { label: 'Bascule effet verre liquide (Subtil / Profond)', hint: 'Préférence', k: 'T G', act: toggleGlassMode },
    { label: 'Actualiser les prix crypto (CoinGecko)', hint: 'Action', k: 'R P', act: () => fetchLiveCrypto(false) },
    { label: 'Se connecter à Pronote', hint: 'Action', k: 'N P', act: () => openModal('pronote') },
    { label: 'Déconnexion Pronote', hint: 'Action', k: 'D P', act: disconnectPronote }
  ];
  let paletteMatches = [];
  let paletteIndex = 0;

  function openPalette() {
    const overlay = document.getElementById('palette-overlay');
    const input = document.getElementById('palette-input');
    if (!overlay || !input) return;
    input.value = '';
    renderPaletteResults('');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    const pal = overlay.querySelector('.palette');
    if (window.gsap && !reducedMotion() && pal) {
      window.gsap.fromTo(pal, { opacity: 0, y: -8, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    setTimeout(() => input.focus(), 20);
  }

  function closePalette() {
    const overlay = document.getElementById('palette-overlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderPaletteResults(query, keepIndex = false) {
    const res = document.getElementById('palette-results');
    if (!res) return;
    const q = query.trim().toLowerCase();
    paletteMatches = PALETTE_COMMANDS.filter(cmd => !q || cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q));
    // Data search: tasks & homework matching the query
    if (q && q.length >= 2) {
      state.tasks.filter(t => t.title.toLowerCase().includes(q)).slice(0, 4).forEach(t => {
        paletteMatches.push({ label: t.title, hint: 'Tâche', k: '↵', act: () => navigateTo('tasks') });
      });
      state.pronoteHomework.filter(h => h.title.toLowerCase().includes(q) || h.sub.toLowerCase().includes(q)).slice(0, 3).forEach(h => {
        paletteMatches.push({ label: h.title, hint: `Devoir · ${h.sub}`, k: '↵', act: () => navigateTo('pronote') });
      });
    }
    if (!keepIndex) paletteIndex = 0;
    if (paletteIndex >= paletteMatches.length) paletteIndex = Math.max(0, paletteMatches.length - 1);
    if (paletteMatches.length === 0) {
      res.innerHTML = '<div class="empty">Aucune commande trouvée</div>';
      return;
    }
    res.innerHTML = paletteMatches.map((cmd, i) => `
      <div class="pitem ${i === paletteIndex ? 'on' : ''}" data-idx="${i}">
        <span>${escapeHtml(cmd.label)}</span>
        <span class="hint">${escapeHtml(cmd.hint)}</span>
        <span class="k">${escapeHtml(cmd.k)}</span>
      </div>
    `).join('');
    res.querySelectorAll('.pitem').forEach(item => {
      item.onclick = () => executePalette(parseInt(item.dataset.idx, 10));
    });
  }

  function executePalette(idx) {
    const cmd = paletteMatches[idx];
    closePalette();
    if (cmd) cmd.act();
  }

  function navigateTo(v) { location.hash = '#/' + (v === 'overview' ? '' : v); }

  window.addEventListener('keydown', e => {
    const paletteOpen = document.getElementById('palette-overlay')?.classList.contains('open');
    const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !paletteOpen && !modalOpen) {
      e.preventDefault(); openPalette(); return;
    }
    if (paletteOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (paletteMatches.length) {
          paletteIndex = (paletteIndex + (e.key === 'ArrowDown' ? 1 : -1) + paletteMatches.length) % paletteMatches.length;
          renderPaletteResults(document.getElementById('palette-input').value, true);
          const active = document.querySelector('#palette-results .pitem.on');
          if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
        }
        return;
      }
      if (e.key === 'Enter') { e.preventDefault(); executePalette(paletteIndex); return; }
    }
    if (e.key === 'Escape') {
      if (paletteOpen) { closePalette(); return; }
      if (modalOpen) { closeModal(); return; }
    }
  });

  const palInput = document.getElementById('palette-input');
  if (palInput) palInput.addEventListener('input', e => renderPaletteResults(e.target.value));
  window.addEventListener('hashchange', () => render());

  // --- Subtle Three.js Ambient Field (calibrated, never competes with reading) ---
  function initAmbientField() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || !window.THREE) return;
    // Vérifie le support WebGL avant d'instancier le renderer pour éviter toute erreur console
    const probe = document.createElement('canvas');
    const gl = probe.getContext && (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'));
    if (!gl) return;
    try {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 50);
      camera.position.z = 8;

      // Radial glow sprite texture (fallback: plain points)
      let glow = null;
      const texCanvas = document.createElement('canvas');
      texCanvas.width = texCanvas.height = 128;
      const ctx = texCanvas.getContext && texCanvas.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        glow = new THREE.CanvasTexture(texCanvas);
      }

      // Two very soft drifting color washes for refractive depth behind the glass
      const orbs = [
        { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xA78BFA, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false })), x: -3.2, y: 1.6, sx: 0.25, sy: 0.18 },
        { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x60A5FA, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false })), x: 3.4, y: -1.4, sx: 0.19, sy: 0.23 }
      ];
      orbs.forEach(o => { o.sprite.scale.set(6.5, 6.5, 1); scene.add(o.sprite); });

      // Fine ambient particle field
      const particleCount = 48;
      const geom = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 15;
        positions[i + 1] = (Math.random() - 0.5) * 10;
        positions[i + 2] = (Math.random() - 0.5) * 5;
      }
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xC7D2FE, size: glow ? 0.13 : 0.06, map: glow,
        transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const points = new THREE.Points(geom, mat);
      scene.add(points);

      let mouseX = 0, mouseY = 0;
      window.addEventListener('mousemove', e => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      }, { passive: true });

      const onResize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', onResize, { passive: true });

      let raf = 0;
      function frame(time) {
        if (document.hidden) { raf = requestAnimationFrame(frame); return; }
        orbs.forEach((o, i) => {
          o.sprite.position.x = o.x + Math.sin(time * o.sx + i * 2) * 0.9 + mouseX * (i ? -0.6 : 0.6);
          o.sprite.position.y = o.y + Math.cos(time * o.sy + i) * 0.7 + mouseY * (i ? -0.4 : 0.4);
        });
        points.rotation.y = time * 0.000035 + mouseX * 0.18;
        points.rotation.x = time * 0.000018 + mouseY * 0.18;
        renderer.render(scene, camera);
        if (!reducedMotion()) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      if (reducedMotion()) renderer.render(scene, camera);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !reducedMotion() && !raf) raf = requestAnimationFrame(frame);
      });
    } catch (err) {
      // Graceful fallback to CSS gradients when WebGL is unavailable
    }
  }

  // --- Init ---
  applyGlassMode();
  applyRailMode();
  render();
  initAmbientField();

  // Rafraîchissement automatique des prix (silencieux : la démo reste
  // utilisable hors ligne avec les dernières valeurs connues).
  if (state.settings.cryptoLive) {
    fetchLiveCrypto(true);
    const minutes = Math.max(1, parseInt(state.settings.autoRefreshMin, 10) || 15);
    window.setInterval(() => fetchLiveCrypto(true), minutes * 60000);
  }

  // Expose a minimal read-only hook for automated verification
  window.__dashboard = { getState: () => state, getView: () => currentView };
})();
