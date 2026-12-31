// Liquid Glass Dashboard — Full autonomous implementation
// State, Icons, Charts, Views, Drag/Drop Kanban, CmdK palette, Three.js ambient background

(function () {
  'use strict';

  // --- SVG Icons (1.5px stroke, no emojis) ---
  const ICONS = {
    overview: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    tasks: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    calories: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a5 5 0 0 0-5 5c0 4.5 5 9 5 9s5-4.5 5-9a5 5 0 0 0-5-5z"/><path d="M12 2v3"/><path d="M9 13a4.5 4.5 0 0 0 6 0"/></svg>',
    crypto: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 8h4.5a2 2 0 0 1 0 4H9m0 0h5a2 2 0 0 1 0 4H9"/><path d="M11 6v2m2-2v2m-2 8v2m2-2v2M9 6v12"/></svg>',
    pronote: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6M9 11h4"/></svg>',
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
  };

  // --- Initial / Persistent State ---
  const STORAGE_KEY = 'liquid_dashboard_data_v2';
  const DEFAULT_STATE = {
    glassMode: 'standard', // 'standard' | 'soft'
    railMode: false,
    paletteOpen: false,
    modalOpen: null,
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
    waterGlasses: 5, // out of 8
    cryptoPositions: [
      { id: 'btc', name: 'Bitcoin', sym: 'BTC', price: 92450, chg: 2.34, qty: 0.32, hist: [89, 90.2, 91, 90.8, 91.9, 92.45] },
      { id: 'eth', name: 'Ethereum', sym: 'ETH', price: 3420, chg: -0.82, qty: 2.4, hist: [3.48, 3.46, 3.42, 3.45, 3.41, 3.42] },
      { id: 'sol', name: 'Solana', sym: 'SOL', price: 186.4, chg: 5.62, qty: 18.5, hist: [172, 174, 179, 181, 183, 186.4] },
      { id: 'usdc', name: 'USD Coin', sym: 'USDC', price: 1.00, chg: 0.01, qty: 1540, hist: [1, 1, 1, 1, 1, 1] }
    ],
    cryptoPeriod: '7J',
    financeAccounts: [
      { name: 'Compte Courant BNP', type: 'Banque', bal: 2430.50 },
      { name: 'Livret A (Épargne)', type: 'Épargne', bal: 8500.00 },
      { name: 'PayPal Solde', type: 'PayPal', bal: 184.20 }
    ],
    transactions: [
      { id: 'tx1', label: 'Supermarché Bio', date: '30 Déc', cat: 'Alimentation', amt: -64.80, status: 'Effectué' },
      { id: 'tx2', label: 'Virement Bourse CROUS', date: '28 Déc', cat: 'Revenu', amt: 520.00, status: 'Effectué' },
      { id: 'tx3', label: 'Abonnement Salle de sport', date: '27 Déc', cat: 'Loisirs', amt: -34.99, status: 'Effectué' },
      { id: 'tx4', label: 'Recharge Pass Transport', date: '26 Déc', cat: 'Transport', amt: -42.00, status: 'Effectué' },
      { id: 'tx5', label: 'Remboursement Restaurant (Léo)', date: '25 Déc', cat: 'Virement', amt: 22.50, status: 'Effectué' },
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
    tasksViewMode: 'list' // 'list' | 'kanban'
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_STATE, parsed);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        toast('Espace stockage saturé (localStorage). Vos données sont en mémoire.');
      }
    }
  }

  // --- Formatters ---
  const fmtEur = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
  const fmtUsd = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const fmtNum = n => new Intl.NumberFormat('fr-FR').format(n);

  // --- SVG Sparkline Helper ---
  function renderSpark(data, width = 74, height = 22, color = 'var(--text-2)') {
    if (!data || data.length < 2) return '';
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = (max - min) || 1;
    const pts = data.map((v, i) => {
      const x = (i / (data.length - 1)) * (width - 4) + 2;
      const y = height - 2 - ((v - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="spark" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <polyline fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
    </svg>`;
  }

  // --- Views Implementation ---

  // 1. OVERVIEW (Bento Grid sans trou)
  function renderOverview() {
    const totalCal = state.meals.reduce((s, m) => s + m.kcal, 0);
    const remCal = Math.max(0, state.calorieTarget - totalCal);
    const cryptoTot = state.cryptoPositions.reduce((s, p) => s + (p.price * p.qty), 0);
    const finTot = state.financeAccounts.reduce((s, a) => s + a.bal, 0);
    const tasksDone = state.tasks.filter(t => t.status === 'done').length;
    const tasksTot = state.tasks.length;
    const nextClass = state.pronoteSchedule[1] || state.pronoteSchedule[0];
    const urgentHw = state.pronoteHomework.filter(h => !h.done).slice(0, 3);
    const topTasks = state.tasks.filter(t => t.status !== 'done').slice(0, 4);

    return `
      <!-- Row 1 : 4 KPIs compactes avec sparklines -->
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-cal); background:rgba(251,191,36,0.1)">${ICONS.calories}</div>
            <span class="kpi-name">Calories restantes</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtNum(remCal)} <small style="font-size:13px;font-weight:500;color:var(--text-3)">kcal</small></div>
              <div class="kpi-sub">${fmtNum(totalCal)} / ${fmtNum(state.calorieTarget)} consommées</div>
            </div>
            ${renderSpark([1800, 1950, 2100, 1750, 1900, totalCal], 68, 22, 'var(--c-cal)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-crypto); background:rgba(52,211,153,0.1)">${ICONS.crypto}</div>
            <span class="kpi-name">Portefeuille Crypto</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtUsd(cryptoTot)}</div>
              <div class="kpi-sub"><span class="badge up">${ICONS.up} +2.34% 24h</span></div>
            </div>
            ${renderSpark([38400, 39100, 40200, 41000, 41900, cryptoTot], 68, 22, 'var(--c-crypto)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div>
            <span class="kpi-name">Solde des comptes</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(finTot)}</div>
              <div class="kpi-sub">3 comptes synchronisés</div>
            </div>
            ${renderSpark([10200, 10500, 10800, 11000, 10950, finTot], 68, 22, 'var(--c-fin)')}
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

      <!-- Row 2 (asymétrique 2 cols) : Graphique principal combiné + Pronote express -->
      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head">
            <h2>Évolution du patrimoine & revenus</h2>
            <div class="chips">
              <span class="chip on">6 derniers mois</span>
            </div>
          </div>
          <div class="chart" id="overview-chart">
            <svg viewBox="0 0 540 180" style="width:100%;height:180px;">
              <defs>
                <linearGradient id="g-fin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.25"/>
                  <stop offset="100%" stop-color="#60A5FA" stop-opacity="0.0"/>
                </linearGradient>
                <linearGradient id="g-cry" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#34D399" stop-opacity="0.25"/>
                  <stop offset="100%" stop-color="#34D399" stop-opacity="0.0"/>
                </linearGradient>
              </defs>
              <!-- Grid lines -->
              <line x1="30" y1="20" x2="520" y2="20" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="65" x2="520" y2="65" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="110" x2="520" y2="110" stroke="rgba(255,255,255,0.05)"/>
              <line x1="30" y1="155" x2="520" y2="155" stroke="rgba(255,255,255,0.05)"/>
              <!-- Crypto Path -->
              <path d="M 35 130 C 110 120, 160 90, 230 95 C 310 100, 390 60, 450 50 L 515 42 L 515 155 L 35 155 Z" fill="url(#g-cry)"/>
              <path d="M 35 130 C 110 120, 160 90, 230 95 C 310 100, 390 60, 450 50 L 515 42" fill="none" stroke="#34D399" stroke-width="2"/>
              <!-- Finance Path -->
              <path d="M 35 110 C 110 100, 180 85, 260 70 C 340 55, 410 40, 515 30 L 515 155 L 35 155 Z" fill="url(#g-fin)"/>
              <path d="M 35 110 C 110 100, 180 85, 260 70 C 340 55, 410 40, 515 30" fill="none" stroke="#60A5FA" stroke-width="2"/>
              <!-- Axis labels -->
              <text class="axis" x="35" y="172">Juil</text>
              <text class="axis" x="130" y="172">Août</text>
              <text class="axis" x="225" y="172">Sept</text>
              <text class="axis" x="320" y="172">Oct</text>
              <text class="axis" x="415" y="172">Nov</text>
              <text class="axis" x="500" y="172">Déc</text>
            </svg>
            <div style="display:flex;gap:18px;margin-top:10px;font-size:12px;color:var(--text-2);">
              <span style="display:flex;align-items:center;gap:6px;"><i style="display:block;width:8px;height:8px;border-radius:2px;background:#60A5FA"></i> Épargne & Banque (BNP + Livret A)</span>
              <span style="display:flex;align-items:center;gap:6px;"><i style="display:block;width:8px;height:8px;border-radius:2px;background:#34D399"></i> Portefeuille Crypto (Spot valorisé)</span>
            </div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Pronote · Prochain cours & devoirs</h2>
            <a href="#/pronote" class="btn sm ghost">Voir tout</a>
          </div>
          <div style="padding:12px 14px;border-radius:var(--r-md);background:rgba(244,114,182,0.08);border:1px solid rgba(244,114,182,0.22);margin-bottom:14px;">
            <div style="font-size:11px;font-weight:600;color:var(--c-pronote);text-transform:uppercase;letter-spacing:0.04em;">Prochain cours · ${nextClass.time}</div>
            <div style="font-size:15px;font-weight:650;margin-top:2px;">${nextClass.sub}</div>
            <div style="font-size:12px;color:var(--text-3);margin-top:2px;">${nextClass.room} · ${nextClass.prof}</div>
          </div>
          <div class="card-title" style="margin-bottom:8px">Devoirs urgents</div>
          ${urgentHw.map(h => `
            <div class="rowitem">
              <button class="check ${h.done ? 'on' : ''}" data-act="toggle-hw" data-id="${h.id}">${ICONS.check}</button>
              <div class="grow ${h.done ? 'done' : ''}">
                <div class="t1">${escapeHtml(h.title)}</div>
                <div class="t2"><span>${escapeHtml(h.sub)}</span><span>· ${escapeHtml(h.due)}</span></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Row 3 : Tâches prioritaires + Calories & Macros -->
      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head">
            <h2>Nutrition · Répartition du jour</h2>
            <a href="#/calories" class="btn sm ghost">Détail</a>
          </div>
          <div style="display:flex;align-items:center;gap:18px;margin-bottom:14px;">
            <div style="font-size:28px;font-weight:700;line-height:1">${fmtNum(totalCal)} <span style="font-size:13px;font-weight:500;color:var(--text-3)">/ ${fmtNum(state.calorieTarget)} kcal</span></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="bar-row">
              <span class="name">Protéines</span>
              <div class="meter"><i style="--sx:${(122/150).toFixed(2)};background:#60A5FA;width:100%;transform:scaleX(${(122/150).toFixed(2)})"></i></div>
              <span class="val">122 / 150g</span>
            </div>
            <div class="bar-row">
              <span class="name">Glucides</span>
              <div class="meter"><i style="--sx:${(176/220).toFixed(2)};background:#FBBF24;width:100%;transform:scaleX(${(176/220).toFixed(2)})"></i></div>
              <span class="val">176 / 220g</span>
            </div>
            <div class="bar-row">
              <span class="name">Lipides</span>
              <div class="meter"><i style="--sx:${(56/70).toFixed(2)};background:#F472B6;width:100%;transform:scaleX(${(56/70).toFixed(2)})"></i></div>
              <span class="val">56 / 70g</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px solid var(--glass-border);font-size:12px;color:var(--text-3)">
            <span>Hydratation : ${state.waterGlasses * 250} ml / 2 000 ml</span>
            <button class="btn sm" data-act="drink-water">${ICONS.plus} Verre d'eau</button>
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
          ${topTasks.map(t => `
            <div class="rowitem">
              <button class="check ${t.status === 'done' ? 'on' : ''}" data-act="toggle-task" data-id="${t.id}">${ICONS.check}</button>
              <div class="grow ${t.status === 'done' ? 'done' : ''}">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2">
                  <span class="prio ${t.prio}">${t.prio.toUpperCase()}</span>
                  <span class="tag">${escapeHtml(t.tag)}</span>
                  <span>${escapeHtml(t.due)}</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // 2. FINANCE
  function renderFinance() {
    const finTot = state.financeAccounts.reduce((s, a) => s + a.bal, 0);
    const inc = state.transactions.filter(t => t.amt > 0).reduce((s, t) => s + t.amt, 0) + 1200; // base monthly
    const exp = Math.abs(state.transactions.filter(t => t.amt < 0).reduce((s, t) => s + t.amt, 0)) + 450;
    const epargne = 8500;

    return `
      <!-- 4 KPIs -->
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div>
            <span class="kpi-name">Solde total</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(finTot)}</div>
              <div class="kpi-sub"><span class="badge up">${ICONS.up} +4.2% ce mois</span></div>
            </div>
            ${renderSpark([10200, 10500, 10700, 10900, 11050, finTot], 64, 22, 'var(--c-fin)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--ok); background:rgba(52,211,153,0.1)">${ICONS.up}</div>
            <span class="kpi-name">Revenus (Décembre)</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(inc)}</div>
              <div class="kpi-sub">Bourse + Missions dev</div>
            </div>
            ${renderSpark([1200, 1400, 1500, 1600, 1720], 64, 22, 'var(--ok)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--bad); background:rgba(248,113,113,0.1)">${ICONS.down}</div>
            <span class="kpi-name">Dépenses (Décembre)</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(exp)}</div>
              <div class="kpi-sub">72% du budget mensuel</div>
            </div>
            ${renderSpark([420, 560, 680, 710, exp], 64, 22, 'var(--bad)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--accent); background:rgba(167,139,250,0.1)">${ICONS.overview}</div>
            <span class="kpi-name">Épargne de précaution</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtEur(epargne)}</div>
              <div class="kpi-sub">Livret A (taux 3.0%)</div>
            </div>
            ${renderSpark([7800, 8000, 8200, 8350, epargne], 64, 22, 'var(--accent)')}
          </div>
        </div>
      </div>

      <!-- Graphique Revenus vs Dépenses + Donut Catégories -->
      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head">
            <h2>Flux de trésorerie (6 mois)</h2>
            <div style="font-size:12px;color:var(--text-3);">Revenus vs Dépenses réelles</div>
          </div>
          <div class="chart">
            <svg viewBox="0 0 540 180" style="width:100%;height:180px;">
              <!-- Bars comparison -->
              <!-- M1 -->
              <rect x="50" y="70" width="16" height="85" rx="3" fill="#60A5FA" opacity="0.85"/>
              <rect x="70" y="95" width="16" height="60" rx="3" fill="#F87171" opacity="0.85"/>
              <text class="axis" x="68" y="170" text-anchor="middle">Juil</text>
              <!-- M2 -->
              <rect x="130" y="60" width="16" height="95" rx="3" fill="#60A5FA" opacity="0.85"/>
              <rect x="150" y="105" width="16" height="50" rx="3" fill="#F87171" opacity="0.85"/>
              <text class="axis" x="148" y="170" text-anchor="middle">Août</text>
              <!-- M3 -->
              <rect x="210" y="45" width="16" height="110" rx="3" fill="#60A5FA" opacity="0.85"/>
              <rect x="230" y="85" width="16" height="70" rx="3" fill="#F87171" opacity="0.85"/>
              <text class="axis" x="228" y="170" text-anchor="middle">Sept</text>
              <!-- M4 -->
              <rect x="290" y="50" width="16" height="105" rx="3" fill="#60A5FA" opacity="0.85"/>
              <rect x="310" y="90" width="16" height="65" rx="3" fill="#F87171" opacity="0.85"/>
              <text class="axis" x="308" y="170" text-anchor="middle">Oct</text>
              <!-- M5 -->
              <rect x="370" y="40" width="16" height="115" rx="3" fill="#60A5FA" opacity="0.85"/>
              <rect x="390" y="80" width="16" height="75" rx="3" fill="#F87171" opacity="0.85"/>
              <text class="axis" x="388" y="170" text-anchor="middle">Nov</text>
              <!-- M6 -->
              <rect x="450" y="35" width="16" height="120" rx="3" fill="#60A5FA" opacity="0.95"/>
              <rect x="470" y="75" width="16" height="80" rx="3" fill="#F87171" opacity="0.95"/>
              <text class="axis" x="468" y="170" text-anchor="middle">Déc</text>
            </svg>
            <div style="display:flex;gap:16px;margin-top:6px;font-size:12px;color:var(--text-2);">
              <span style="display:flex;align-items:center;gap:6px;"><i style="display:block;width:8px;height:8px;border-radius:2px;background:#60A5FA"></i> Revenus</span>
              <span style="display:flex;align-items:center;gap:6px;"><i style="display:block;width:8px;height:8px;border-radius:2px;background:#F87171"></i> Dépenses</span>
            </div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Répartition par catégories</h2>
            <div style="font-size:12px;color:var(--text-3);">Ce mois</div>
          </div>
          <div class="donut-wrap">
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle cx="65" cy="65" r="46" fill="none" stroke="#2563EB" stroke-width="16" stroke-dasharray="80 280" stroke-dashoffset="0"/>
              <circle cx="65" cy="65" r="46" fill="none" stroke="#FBBF24" stroke-width="16" stroke-dasharray="70 280" stroke-dashoffset="-80"/>
              <circle cx="65" cy="65" r="46" fill="none" stroke="#34D399" stroke-width="16" stroke-dasharray="60 280" stroke-dashoffset="-150"/>
              <circle cx="65" cy="65" r="46" fill="none" stroke="#F472B6" stroke-width="16" stroke-dasharray="45 280" stroke-dashoffset="-210"/>
              <circle cx="65" cy="65" r="46" fill="none" stroke="#A78BFA" stroke-width="16" stroke-dasharray="35 280" stroke-dashoffset="-255"/>
            </svg>
            <div class="legend">
              <div class="li"><span class="sw" style="background:#2563EB"></span><span>Logement / Charges</span><span class="v">38%</span></div>
              <div class="li"><span class="sw" style="background:#FBBF24"></span><span>Alimentation</span><span class="v">26%</span></div>
              <div class="li"><span class="sw" style="background:#34D399"></span><span>Épargne auto</span><span class="v">18%</span></div>
              <div class="li"><span class="sw" style="background:#F472B6"></span><span>Loisirs & Sorties</span><span class="v">11%</span></div>
              <div class="li"><span class="sw" style="background:#A78BFA"></span><span>Transport</span><span class="v">7%</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Objectifs d'épargne + Transactions -->
      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head">
            <h2>Objectifs d'épargne</h2>
            <button class="btn sm" data-act="open-new-goal">${ICONS.plus} Objectif</button>
          </div>
          ${state.savingsGoals.map(g => {
            const pct = Math.min(100, Math.round((g.cur / g.target) * 100));
            return `
              <div class="goal">
                <div class="g-top">
                  <span class="n">${escapeHtml(g.name)}</span>
                  <span><b>${fmtEur(g.cur)}</b> <small style="color:var(--text-3)">/ ${fmtEur(g.target)} (${pct}%)</small></span>
                </div>
                <div class="meter"><i style="--sx:${(pct/100).toFixed(2)};background:#60A5FA;width:100%;transform:scaleX(${(pct/100).toFixed(2)})"></i></div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Transactions récentes</h2>
            <button class="btn sm primary" data-act="open-new-tx">${ICONS.plus} Transaction</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Catégorie</th>
                  <th class="num">Montant</th>
                </tr>
              </thead>
              <tbody>
                ${state.transactions.map(t => `
                  <tr>
                    <td><b>${escapeHtml(t.label)}</b></td>
                    <td class="t-sub">${escapeHtml(t.date)}</td>
                    <td><span class="tag">${escapeHtml(t.cat)}</span></td>
                    <td class="num" style="font-weight:600;color:${t.amt > 0 ? 'var(--ok)' : 'var(--text-1)'}">
                      ${t.amt > 0 ? '+' : ''}${fmtEur(t.amt)}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // 3. CRYPTO
  function renderCrypto() {
    const totVal = state.cryptoPositions.reduce((s, p) => s + (p.price * p.qty), 0);
    const pnl24h = state.cryptoPositions.reduce((s, p) => s + (p.price * p.qty * (p.chg / 100)), 0);
    const pnlTotal = 8420.00;
    const topAsset = state.cryptoPositions.slice().sort((a, b) => b.chg - a.chg)[0];

    return `
      <!-- KPIs Crypto -->
      <div class="grid kpi-row">
        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-crypto); background:rgba(52,211,153,0.1)">${ICONS.crypto}</div>
            <span class="kpi-name">Valeur totale</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${fmtUsd(totVal)}</div>
              <div class="kpi-sub">Valorisation Spot temps réel</div>
            </div>
            ${renderSpark([38000, 39500, 40800, 41400, 42100, totVal], 64, 22, 'var(--c-crypto)')}
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--ok); background:rgba(52,211,153,0.1)">${ICONS.up}</div>
            <span class="kpi-name">PnL 24 heures</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value" style="color:var(--ok)">+${fmtUsd(pnl24h)}</div>
              <div class="kpi-sub"><span class="badge up">${ICONS.up} +${(pnl24h / totVal * 100).toFixed(2)}%</span></div>
            </div>
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-fin); background:rgba(96,165,250,0.1)">${ICONS.finance}</div>
            <span class="kpi-name">PnL Non Réalisé Total</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value" style="color:var(--ok)">+${fmtUsd(pnlTotal)}</div>
              <div class="kpi-sub">Prix de revient moyen optimisé</div>
            </div>
          </div>
        </div>

        <div class="kpi card glass">
          <div class="kpi-top">
            <div class="kpi-ico" style="color:var(--c-cal); background:rgba(251,191,36,0.1)">${ICONS.overview}</div>
            <span class="kpi-name">Meilleur Actif 24h</span>
          </div>
          <div class="kpi-main">
            <div>
              <div class="kpi-value">${topAsset ? topAsset.sym : 'SOL'}</div>
              <div class="kpi-sub"><span class="badge up">+${topAsset ? topAsset.chg : 5.62}%</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Grand graphique d'évolution avec sélecteur de période -->
      <div class="card glass">
        <div class="card-head">
          <div>
            <h2>Historique du portefeuille</h2>
            <div style="font-size:12.5px;color:var(--text-3);">Évolution en dollars US</div>
          </div>
          <div class="seg" id="crypto-period-seg">
            <button class="${state.cryptoPeriod === '24H' ? 'on' : ''}" data-p="24H">24H</button>
            <button class="${state.cryptoPeriod === '7J' ? 'on' : ''}" data-p="7J">7J</button>
            <button class="${state.cryptoPeriod === '30J' ? 'on' : ''}" data-p="30J">30J</button>
            <button class="${state.cryptoPeriod === '1A' ? 'on' : ''}" data-p="1A">1A</button>
          </div>
        </div>
        <div class="chart">
          <svg viewBox="0 0 800 220" style="width:100%;height:220px;">
            <defs>
              <linearGradient id="g-cryptobig" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#34D399" stop-opacity="0.28"/>
                <stop offset="100%" stop-color="#34D399" stop-opacity="0.0"/>
              </linearGradient>
            </defs>
            <line x1="40" y1="30" x2="770" y2="30" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="80" x2="770" y2="80" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="130" x2="770" y2="130" stroke="rgba(255,255,255,0.05)"/>
            <line x1="40" y1="180" x2="770" y2="180" stroke="rgba(255,255,255,0.05)"/>
            <path d="M 45 160 C 140 150, 220 120, 310 135 C 400 150, 500 80, 600 70 C 690 60, 720 40, 765 35 L 765 180 L 45 180 Z" fill="url(#g-cryptobig)"/>
            <path d="M 45 160 C 140 150, 220 120, 310 135 C 400 150, 500 80, 600 70 C 690 60, 720 40, 765 35" fill="none" stroke="#34D399" stroke-width="2.4" stroke-linecap="round"/>
            <text class="axis" x="50" y="202">24 Déc</text>
            <text class="axis" x="200" y="202">25 Déc</text>
            <text class="axis" x="350" y="202">26 Déc</text>
            <text class="axis" x="500" y="202">27 Déc</text>
            <text class="axis" x="650" y="202">28 Déc</text>
            <text class="axis" x="750" y="202">30 Déc</text>
          </svg>
        </div>
      </div>

      <!-- Tableau complet des positions -->
      <div class="card glass">
        <div class="card-head">
          <h2>Positions d'actifs</h2>
          <button class="btn sm" data-act="open-new-crypto">${ICONS.plus} Ajouter un actif</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Actif</th>
                <th class="num">Prix Unitaire</th>
                <th class="num">Var. 24h</th>
                <th class="num">Quantité</th>
                <th class="num">Valeur USD</th>
                <th>Tendance</th>
                <th class="num">Alerte</th>
              </tr>
            </thead>
            <tbody>
              ${state.cryptoPositions.map(c => {
                const val = c.price * c.qty;
                const isUp = c.chg >= 0;
                return `
                  <tr>
                    <td>
                      <div class="coin">
                        <div class="sym">${c.sym}</div>
                        <div><b>${escapeHtml(c.name)}</b> <span class="t-sub">${c.sym}</span></div>
                      </div>
                    </td>
                    <td class="num">${fmtUsd(c.price)}</td>
                    <td class="num"><span class="badge ${isUp ? 'up' : 'down'}">${isUp ? '+' : ''}${c.chg.toFixed(2)}%</span></td>
                    <td class="num">${c.qty}</td>
                    <td class="num" style="font-weight:600">${fmtUsd(val)}</td>
                    <td>${renderSpark(c.hist, 60, 18, isUp ? '#34D399' : '#F87171')}</td>
                    <td class="num">
                      <button class="icon-btn" title="Créer une alerte" data-act="alert-crypto" data-sym="${c.sym}">${ICONS.bell}</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 4. CALORIES
  function renderCalories() {
    const totalCal = state.meals.reduce((s, m) => s + m.kcal, 0);
    const target = state.calorieTarget;
    const rem = Math.max(0, target - totalCal);
    const pct = Math.min(100, Math.round((totalCal / target) * 100));

    const totP = state.meals.reduce((s, m) => s + (m.p || 0), 0);
    const totC = state.meals.reduce((s, m) => s + (m.c || 0), 0);
    const totF = state.meals.reduce((s, m) => s + (m.f || 0), 0);

    const circ = 2 * Math.PI * 70; // r=70 -> ~439.8
    const offset = circ - (pct / 100) * circ;

    return `
      <!-- Ring + Macro row -->
      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head">
            <h2>Bilan énergétique du jour</h2>
            <div style="font-size:12px;color:var(--text-3);">Objectif : ${fmtNum(target)} kcal</div>
          </div>
          <div class="ring-wrap">
            <div class="ring">
              <svg viewBox="0 0 170 170">
                <circle class="track" cx="85" cy="85" r="70" fill="none" stroke-width="12"/>
                <circle class="fill" cx="85" cy="85" r="70" fill="none" stroke-width="12"
                  stroke-dasharray="${circ.toFixed(1)}"
                  stroke-dashoffset="${offset.toFixed(1)}"/>
              </svg>
              <div class="ring-center">
                <span class="big">${fmtNum(rem)}</span>
                <span class="small">kcal restantes</span>
              </div>
            </div>
            <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;">
              <div class="bar-row">
                <span class="name">Consommées</span>
                <div class="meter"><i style="--sx:${(pct/100).toFixed(2)};background:var(--c-cal);width:100%;transform:scaleX(${(pct/100).toFixed(2)})"></i></div>
                <span class="val">${fmtNum(totalCal)}</span>
              </div>
              <div class="bar-row">
                <span class="name">Protéines (4 kcal/g)</span>
                <div class="meter"><i style="--sx:${Math.min(1, totP/150).toFixed(2)};background:#60A5FA;width:100%;transform:scaleX(${Math.min(1, totP/150).toFixed(2)})"></i></div>
                <span class="val">${totP} / 150g</span>
              </div>
              <div class="bar-row">
                <span class="name">Glucides (4 kcal/g)</span>
                <div class="meter"><i style="--sx:${Math.min(1, totC/220).toFixed(2)};background:#FBBF24;width:100%;transform:scaleX(${Math.min(1, totC/220).toFixed(2)})"></i></div>
                <span class="val">${totC} / 220g</span>
              </div>
              <div class="bar-row">
                <span class="name">Lipides (9 kcal/g)</span>
                <div class="meter"><i style="--sx:${Math.min(1, totF/70).toFixed(2)};background:#F472B6;width:100%;transform:scaleX(${Math.min(1, totF/70).toFixed(2)})"></i></div>
                <span class="val">${totF} / 70g</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Tracker Hydratation + 7j -->
        <div class="card glass">
          <div class="card-head">
            <h2>Hydratation</h2>
            <div style="font-size:12px;color:var(--text-3);">${state.waterGlasses * 250} / 2 000 ml</div>
          </div>
          <p style="font-size:12.5px;color:var(--text-2);margin-bottom:12px;">Cliquez sur un verre pour enregistrer chaque prise (250 ml) :</p>
          <div class="glasses" style="margin-bottom:18px;">
            ${Array.from({ length: 8 }, (_, i) => `
              <button class="glass-cup ${i < state.waterGlasses ? 'on' : ''}" data-act="set-water" data-count="${i + 1}" title="Verre ${i + 1}">
                ${ICONS.check}
              </button>
            `).join('')}
          </div>
          <div class="card-title" style="margin-bottom:8px">Historique des 7 derniers jours (kcal)</div>
          <div class="chart">
            <svg viewBox="0 0 320 80" style="width:100%;height:80px;">
              <rect x="15" y="25" width="22" height="45" rx="3" fill="#FBBF24" opacity="0.4"/>
              <text class="axis" x="26" y="78" text-anchor="middle">J-6</text>

              <rect x="60" y="18" width="22" height="52" rx="3" fill="#FBBF24" opacity="0.4"/>
              <text class="axis" x="71" y="78" text-anchor="middle">J-5</text>

              <rect x="105" y="30" width="22" height="40" rx="3" fill="#FBBF24" opacity="0.4"/>
              <text class="axis" x="116" y="78" text-anchor="middle">J-4</text>

              <rect x="150" y="12" width="22" height="58" rx="3" fill="#FBBF24" opacity="0.4"/>
              <text class="axis" x="161" y="78" text-anchor="middle">J-3</text>

              <rect x="195" y="20" width="22" height="50" rx="3" fill="#FBBF24" opacity="0.5"/>
              <text class="axis" x="206" y="78" text-anchor="middle">J-2</text>

              <rect x="240" y="15" width="22" height="55" rx="3" fill="#FBBF24" opacity="0.6"/>
              <text class="axis" x="251" y="78" text-anchor="middle">Hier</text>

              <rect x="285" y="${Math.max(10, 70 - Math.round(totalCal / 35))}" width="22" height="${Math.min(60, Math.round(totalCal / 35))}" rx="3" fill="#FBBF24"/>
              <text class="axis" x="296" y="78" text-anchor="middle">Auj</text>
            </svg>
          </div>
        </div>
      </div>

      <!-- Journal structuré par repas avec bouton d'ajout rapide -->
      <div class="card glass">
        <div class="card-head">
          <h2>Journal des repas</h2>
          <button class="btn sm primary" data-act="open-new-meal">${ICONS.plus} Ajouter un aliment</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Repas</th>
                <th>Aliments & description</th>
                <th class="num">Calories</th>
                <th class="num">Prot.</th>
                <th class="num">Gluc.</th>
                <th class="num">Lip.</th>
                <th class="num">Action</th>
              </tr>
            </thead>
            <tbody>
              ${state.meals.map(m => `
                <tr>
                  <td><span class="tag" style="background:rgba(251,191,36,0.1);color:var(--c-cal);border-color:rgba(251,191,36,0.25)">${escapeHtml(m.type)}</span></td>
                  <td><b>${escapeHtml(m.name)}</b></td>
                  <td class="num" style="font-weight:600">${m.kcal} kcal</td>
                  <td class="num">${m.p || 0}g</td>
                  <td class="num">${m.c || 0}g</td>
                  <td class="num">${m.f || 0}g</td>
                  <td class="num">
                    <button class="icon-btn" title="Supprimer" data-act="del-meal" data-id="${m.id}">${ICONS.trash}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 5. PRONOTE
  function renderPronote() {
    return `
      <div class="grid row-2">
        <!-- Emploi du temps visuel du jour -->
        <div class="card glass">
          <div class="card-head">
            <h2>Emploi du temps du jour</h2>
            <div class="chips">
              <span class="chip on">Lundi 30 Décembre</span>
            </div>
          </div>
          <div class="schedule">
            ${state.pronoteSchedule.map(s => `
              <div class="slot">
                <div class="time">${s.time}</div>
                <div class="course" style="--ac:${s.color}">
                  <div class="s1">${escapeHtml(s.sub)}</div>
                  <div class="s2">
                    <span>${escapeHtml(s.room)}</span>
                    <span>${escapeHtml(s.prof)}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Devoirs urgents avec cases interactives -->
        <div class="card glass">
          <div class="card-head">
            <h2>Devoirs à rendre</h2>
            <button class="btn sm" data-act="open-new-hw">${ICONS.plus} Devoir</button>
          </div>
          ${state.pronoteHomework.map(h => `
            <div class="rowitem">
              <button class="check ${h.done ? 'on' : ''}" data-act="toggle-hw" data-id="${h.id}">${ICONS.check}</button>
              <div class="grow ${h.done ? 'done' : ''}">
                <div class="t1">${escapeHtml(h.title)}</div>
                <div class="t2">
                  <span class="tag" style="color:var(--c-pronote)">${escapeHtml(h.sub)}</span>
                  <span>${escapeHtml(h.due)}</span>
                  ${h.urgent ? '<span class="prio high">URGENT</span>' : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Notes récentes & moyennes + Vie scolaire -->
      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head">
            <h2>Moyennes par matière</h2>
            <div style="font-size:12px;color:var(--text-3);">Trimestre 2</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:11px;">
            ${state.pronoteGrades.map(g => {
              const pct = (g.avg / 20);
              return `
                <div class="grade-bar">
                  <span style="font-weight:550;color:var(--text-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(g.sub)}</span>
                  <div class="meter"><i style="--sx:${pct.toFixed(2)};background:#F472B6;width:100%;transform:scaleX(${pct.toFixed(2)})"></i></div>
                  <span style="text-align:right;font-weight:600;font-variant-numeric:tabular-nums">${g.avg.toFixed(1)} / 20</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Vie scolaire & assiduité</h2>
            <span class="badge up">Statut irréprochable</span>
          </div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
            <div style="padding:14px;border-radius:var(--r-md);background:var(--glass-fill-2);border:1px solid var(--glass-border);text-align:center;">
              <div style="font-size:24px;font-weight:700;color:var(--ok);">0</div>
              <div style="font-size:12px;color:var(--text-3);margin-top:2px;">Absences non justifiées</div>
            </div>
            <div style="padding:14px;border-radius:var(--r-md);background:var(--glass-fill-2);border:1px solid var(--glass-border);text-align:center;">
              <div style="font-size:24px;font-weight:700;color:var(--warn);">1</div>
              <div style="font-size:12px;color:var(--text-3);margin-top:2px;">Retard (justifié)</div>
            </div>
          </div>
          <div class="card-title" style="margin-bottom:6px">Dernière note saisie</div>
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:var(--r-md);background:var(--glass-fill-2);border:1px solid var(--glass-border);">
            <div>
              <div style="font-weight:600;font-size:13.5px;">DS N°3 · Informatique (Arbres binaires)</div>
              <div style="font-size:11.5px;color:var(--text-3);">Coeff. 3 · Moyenne classe : 13.4/20</div>
            </div>
            <div style="font-size:20px;font-weight:700;color:var(--ok);">18.5 <small style="font-size:11px;color:var(--text-3)">/20</small></div>
          </div>
        </div>
      </div>
    `;
  }

  // 6. TASKS (Liste & Kanban double vue)
  function renderTasks() {
    let filtered = state.tasks;
    if (state.taskFilterPrio !== 'all') {
      filtered = filtered.filter(t => t.prio === state.taskFilterPrio);
    }
    if (state.taskFilterTag !== 'all') {
      filtered = filtered.filter(t => t.tag === state.taskFilterTag);
    }

    const todoList = filtered.filter(t => t.status === 'todo');
    const inProgList = filtered.filter(t => t.status === 'in_progress');
    const doneList = filtered.filter(t => t.status === 'done');

    return `
      <!-- Toolbar Tasks -->
      <div class="card glass" style="padding:14px 18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="seg" id="task-view-seg">
              <button class="${state.tasksViewMode === 'list' ? 'on' : ''}" data-vm="list">Vue Liste</button>
              <button class="${state.tasksViewMode === 'kanban' ? 'on' : ''}" data-vm="kanban">Vue Kanban</button>
            </div>
            <div class="chips" id="task-prio-chips">
              <button class="chip ${state.taskFilterPrio === 'all' ? 'on' : ''}" data-prio="all">Toutes</button>
              <button class="chip ${state.taskFilterPrio === 'high' ? 'on' : ''}" data-prio="high">Haute</button>
              <button class="chip ${state.taskFilterPrio === 'medium' ? 'on' : ''}" data-prio="medium">Moyenne</button>
              <button class="chip ${state.taskFilterPrio === 'low' ? 'on' : ''}" data-prio="low">Basse</button>
            </div>
          </div>
          <button class="btn primary" data-act="open-new-task">${ICONS.plus} Nouvelle tâche</button>
        </div>
      </div>

      ${state.tasksViewMode === 'list' ? `
        <!-- VUE LISTE -->
        <div class="card glass">
          <div class="card-head">
            <h2>Liste des tâches (${filtered.length})</h2>
          </div>
          ${filtered.length === 0 ? '<div class="empty">Aucune tâche ne correspond aux filtres sélectionnés.</div>' : ''}
          ${filtered.map(t => `
            <div class="rowitem">
              <button class="check ${t.status === 'done' ? 'on' : ''}" data-act="toggle-task" data-id="${t.id}">${ICONS.check}</button>
              <div class="grow ${t.status === 'done' ? 'done' : ''}">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2">
                  <span class="prio ${t.prio}">${t.prio.toUpperCase()}</span>
                  <span class="tag">${escapeHtml(t.tag)}</span>
                  <span>Échéance : ${escapeHtml(t.due)}</span>
                </div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn sm" data-act="cycle-task-status" data-id="${t.id}" title="Changer le statut">
                  ${t.status === 'todo' ? 'À faire' : t.status === 'in_progress' ? 'En cours' : 'Terminé'}
                </button>
                <button class="icon-btn" data-act="del-task" data-id="${t.id}" title="Supprimer">${ICONS.trash}</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <!-- VUE KANBAN -->
        <div class="kanban">
          <!-- Col À faire -->
          <div class="kcol" data-col="todo">
            <div class="kcol-head">
              <span>À faire</span>
              <span class="count">${todoList.length}</span>
            </div>
            ${todoList.map(t => renderKanbanCard(t)).join('')}
            ${todoList.length === 0 ? '<div class="empty" style="font-size:12px;">Aucune tâche</div>' : ''}
          </div>

          <!-- Col En cours -->
          <div class="kcol" data-col="in_progress">
            <div class="kcol-head">
              <span>En cours</span>
              <span class="count">${inProgList.length}</span>
            </div>
            ${inProgList.map(t => renderKanbanCard(t)).join('')}
            ${inProgList.length === 0 ? '<div class="empty" style="font-size:12px;">Aucune tâche</div>' : ''}
          </div>

          <!-- Col Terminé -->
          <div class="kcol" data-col="done">
            <div class="kcol-head">
              <span>Terminé</span>
              <span class="count">${doneList.length}</span>
            </div>
            ${doneList.map(t => renderKanbanCard(t)).join('')}
            ${doneList.length === 0 ? '<div class="empty" style="font-size:12px;">Aucune tâche</div>' : ''}
          </div>
        </div>
      `}
    `;
  }

  function renderKanbanCard(t) {
    return `
      <div class="kcard" draggable="true" data-id="${t.id}">
        <div class="kc-top">
          <span class="prio ${t.prio}">${t.prio.toUpperCase()}</span>
          <span class="tag">${escapeHtml(t.tag)}</span>
        </div>
        <div class="kc-title">${escapeHtml(t.title)}</div>
        <div class="kc-foot" style="margin-top:8px;">
          <span>${escapeHtml(t.due)}</span>
          <span class="spacer"></span>
          <button class="btn sm ghost" style="padding:2px 6px;" data-act="del-task" data-id="${t.id}">${ICONS.trash}</button>
        </div>
      </div>
    `;
  }

  // --- Router & Page Controller ---
  const views = {
    overview: renderOverview,
    finance: renderFinance,
    crypto: renderCrypto,
    calories: renderCalories,
    pronote: renderPronote,
    tasks: renderTasks
  };

  function getCurrentView() {
    const hash = location.hash.replace('#/', '').toLowerCase();
    if (hash === '' || hash === 'home') return 'overview';
    if (views[hash]) return hash;
    return 'overview';
  }

  function render() {
    const current = getCurrentView();
    const root = document.getElementById('view-root');
    if (!root) return;

    // Render HTML
    root.innerHTML = `<div class="view" id="view-content">${views[current]()}</div>`;

    // Update active nav links
    document.querySelectorAll('[data-view]').forEach(el => {
      el.classList.toggle('active', el.dataset.view === current);
    });

    // Update greeting
    updateGreeting();

    // GSAP Stagger animations
    if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.gsap.fromTo(
        '#view-content > *',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }

    // Attach Kanban drag-and-drop if in tasks view
    if (current === 'tasks' && state.tasksViewMode === 'kanban') {
      setupKanbanDragDrop();
    }
  }

  function updateGreeting() {
    const el = document.getElementById('greeting-text');
    if (!el) return;
    const h = new Date().getHours();
    const word = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const dateStr = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    el.innerHTML = `${word} <small>${capitalize(dateStr)} · Tout est synchronisé</small>`;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function escapeHtml(s) {
    if (!s) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  // --- Kanban Drag & Drop ---
  function setupKanbanDragDrop() {
    let draggedId = null;
    const cards = document.querySelectorAll('.kcard');
    const cols = document.querySelectorAll('.kcol');

    cards.forEach(card => {
      card.addEventListener('dragstart', e => {
        draggedId = card.dataset.id;
        card.classList.add('dragging');
        e.dataTransfer.setData('text/plain', draggedId);
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });
    });

    cols.forEach(col => {
      col.addEventListener('dragover', e => {
        e.preventDefault();
        col.classList.add('drop-target');
      });
      col.addEventListener('dragleave', () => {
        col.classList.remove('drop-target');
      });
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('drop-target');
        const id = e.dataTransfer.getData('text/plain') || draggedId;
        const targetCol = col.dataset.col;
        if (id && targetCol) {
          const t = state.tasks.find(x => x.id === id);
          if (t && t.status !== targetCol) {
            t.status = targetCol;
            saveState();
            render();
            toast(`Tâche déplacée dans "${targetCol === 'todo' ? 'À faire' : targetCol === 'in_progress' ? 'En cours' : 'Terminé'}"`);
          }
        }
      });
    });
  }

  // --- Event Delegation for UI actions ---
  document.addEventListener('click', e => {
    // Nav items
    const navItem = e.target.closest('[data-view]');
    if (navItem && navItem.getAttribute('href')) {
      // Normal hash navigation handles it
      return;
    }

    // Toggle Task
    const btnTogTask = e.target.closest('[data-act="toggle-task"]');
    if (btnTogTask) {
      const id = btnTogTask.dataset.id;
      const t = state.tasks.find(x => x.id === id);
      if (t) {
        t.status = t.status === 'done' ? 'todo' : 'done';
        saveState();
        render();
        toast(t.status === 'done' ? 'Tâche marquée comme terminée !' : 'Tâche rouverte');
      }
      return;
    }

    // Cycle Task Status
    const btnCycle = e.target.closest('[data-act="cycle-task-status"]');
    if (btnCycle) {
      const id = btnCycle.dataset.id;
      const t = state.tasks.find(x => x.id === id);
      if (t) {
        const order = ['todo', 'in_progress', 'done'];
        const nextIdx = (order.indexOf(t.status) + 1) % order.length;
        t.status = order[nextIdx];
        saveState();
        render();
      }
      return;
    }

    // Delete Task
    const btnDelTask = e.target.closest('[data-act="del-task"]');
    if (btnDelTask) {
      const id = btnDelTask.dataset.id;
      state.tasks = state.tasks.filter(x => x.id !== id);
      saveState();
      render();
      toast('Tâche supprimée');
      return;
    }

    // Toggle Homework
    const btnTogHw = e.target.closest('[data-act="toggle-hw"]');
    if (btnTogHw) {
      const id = btnTogHw.dataset.id;
      const h = state.pronoteHomework.find(x => x.id === id);
      if (h) {
        h.done = !h.done;
        saveState();
        render();
        toast(h.done ? 'Devoir validé !' : 'Devoir remis à faire');
      }
      return;
    }

    // Hydration click
    const btnWater = e.target.closest('[data-act="set-water"]');
    if (btnWater) {
      const count = parseInt(btnWater.dataset.count, 10);
      state.waterGlasses = state.waterGlasses === count ? count - 1 : count;
      saveState();
      render();
      toast(`Hydratation : ${state.waterGlasses * 250} ml bus`);
      return;
    }
    const btnDrink = e.target.closest('[data-act="drink-water"]');
    if (btnDrink) {
      state.waterGlasses = Math.min(8, state.waterGlasses + 1);
      saveState();
      render();
      toast(`Hydratation : ${state.waterGlasses * 250} ml`);
      return;
    }

    // Delete Meal
    const btnDelMeal = e.target.closest('[data-act="del-meal"]');
    if (btnDelMeal) {
      const id = btnDelMeal.dataset.id;
      state.meals = state.meals.filter(x => x.id !== id);
      saveState();
      render();
      toast('Aliment retiré du journal');
      return;
    }

    // Crypto Alert
    const btnAlert = e.target.closest('[data-act="alert-crypto"]');
    if (btnAlert) {
      const sym = btnAlert.dataset.sym;
      toast(`Alerte programmée sur ${sym} (+/- 5%)`);
      return;
    }

    // Task View Mode (List vs Kanban)
    const btnVm = e.target.closest('#task-view-seg button');
    if (btnVm) {
      state.tasksViewMode = btnVm.dataset.vm;
      saveState();
      render();
      return;
    }

    // Task Priority Filter
    const btnPrio = e.target.closest('#task-prio-chips button');
    if (btnPrio) {
      state.taskFilterPrio = btnPrio.dataset.prio;
      saveState();
      render();
      return;
    }

    // Crypto Period Filter
    const btnPer = e.target.closest('#crypto-period-seg button');
    if (btnPer) {
      state.cryptoPeriod = btnPer.dataset.p;
      saveState();
      render();
      return;
    }

    // Modal Triggers
    if (e.target.closest('[data-act="open-new-task"]')) {
      openModal('task');
      return;
    }
    if (e.target.closest('[data-act="open-new-meal"]')) {
      openModal('meal');
      return;
    }
    if (e.target.closest('[data-act="open-new-tx"]')) {
      openModal('tx');
      return;
    }
    if (e.target.closest('[data-act="open-new-goal"]')) {
      openModal('goal');
      return;
    }
    if (e.target.closest('[data-act="open-new-hw"]')) {
      openModal('hw');
      return;
    }
    if (e.target.closest('[data-act="open-new-crypto"]')) {
      openModal('crypto');
      return;
    }

    // Close Modal / Palette overlay on backdrop click
    if (e.target.id === 'modal-overlay') {
      closeModal();
    }
    if (e.target.id === 'palette-overlay') {
      closePalette();
    }

    // Palette Trigger
    if (e.target.closest('#open-palette-btn')) {
      openPalette();
      return;
    }

    // Glass intensity toggle
    if (e.target.closest('#toggle-glass-btn')) {
      state.glassMode = state.glassMode === 'standard' ? 'soft' : 'standard';
      applyGlassMode();
      saveState();
      toast(`Verre liquide : mode ${state.glassMode === 'soft' ? 'subtil' : 'profond'}`);
      return;
    }

    // Rail mode toggle (desktop sidebar minimize)
    if (e.target.closest('#toggle-rail-btn')) {
      state.railMode = !state.railMode;
      applyRailMode();
      saveState();
      return;
    }

    // Manual sync button
    if (e.target.closest('#sync-btn')) {
      const btn = document.getElementById('sync-btn');
      btn.style.transform = 'rotate(180deg)';
      btn.style.transition = 'transform 0.5s ease';
      setTimeout(() => {
        btn.style.transform = '';
        toast('Données synchronisées avec succès');
      }, 500);
      return;
    }
  });

  function applyGlassMode() {
    if (state.glassMode === 'soft') {
      document.documentElement.setAttribute('data-glass', 'soft');
    } else {
      document.documentElement.removeAttribute('data-glass');
    }
  }

  function applyRailMode() {
    if (state.railMode) {
      document.documentElement.setAttribute('data-rail', 'true');
    } else {
      document.documentElement.removeAttribute('data-rail');
    }
  }

  // --- Modals Controller ---
  function openModal(type) {
    state.modalOpen = type;
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!overlay || !body) return;

    if (type === 'task') {
      body.innerHTML = `
        <h3>Nouvelle Tâche</h3>
        <div class="fields">
          <div>
            <label class="flabel">Titre de la tâche</label>
            <input class="input" id="m-task-title" placeholder="Ex: Réviser chapitre 4" autofocus>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Priorité</label>
              <select class="input" id="m-task-prio">
                <option value="high">Haute</option>
                <option value="medium" selected>Moyenne</option>
                <option value="low">Basse</option>
              </select>
            </div>
            <div>
              <label class="flabel">Catégorie / Tag</label>
              <input class="input" id="m-task-tag" placeholder="Cours, Dev, Perso" value="Cours">
            </div>
          </div>
          <div>
            <label class="flabel">Échéance</label>
            <input class="input" id="m-task-due" placeholder="Demain, 2 janv." value="Demain">
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-task-submit">Enregistrer</button>
        </div>
      `;
      document.getElementById('m-task-submit').onclick = () => {
        const title = document.getElementById('m-task-title').value.trim();
        if (!title) return;
        const prio = document.getElementById('m-task-prio').value;
        const tag = document.getElementById('m-task-tag').value.trim() || 'Général';
        const due = document.getElementById('m-task-due').value.trim() || 'Aujourd’hui';
        state.tasks.unshift({
          id: 't_' + Date.now(),
          title,
          prio,
          tag,
          due,
          status: 'todo'
        });
        saveState();
        closeModal();
        render();
        toast('Nouvelle tâche ajoutée');
      };
    } else if (type === 'meal') {
      body.innerHTML = `
        <h3>Ajouter un aliment / repas</h3>
        <div class="fields">
          <div>
            <label class="flabel">Description de l'aliment</label>
            <input class="input" id="m-meal-name" placeholder="Ex: Riz basmati & blanc de dinde" autofocus>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Repas</label>
              <select class="input" id="m-meal-type">
                <option value="Petit-déjeuner">Petit-déjeuner</option>
                <option value="Déjeuner" selected>Déjeuner</option>
                <option value="Collation">Collation</option>
                <option value="Dîner">Dîner</option>
              </select>
            </div>
            <div>
              <label class="flabel">Calories (kcal)</label>
              <input class="input" id="m-meal-kcal" type="number" placeholder="450" value="450">
            </div>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Protéines (g)</label>
              <input class="input" id="m-meal-p" type="number" placeholder="30" value="30">
            </div>
            <div>
              <label class="flabel">Glucides (g)</label>
              <input class="input" id="m-meal-c" type="number" placeholder="45" value="45">
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-meal-submit">Ajouter au journal</button>
        </div>
      `;
      document.getElementById('m-meal-submit').onclick = () => {
        const name = document.getElementById('m-meal-name').value.trim();
        const kcal = parseInt(document.getElementById('m-meal-kcal').value, 10);
        if (!name || isNaN(kcal)) return;
        const type = document.getElementById('m-meal-type').value;
        const p = parseInt(document.getElementById('m-meal-p').value, 10) || 0;
        const c = parseInt(document.getElementById('m-meal-c').value, 10) || 0;
        state.meals.push({
          id: 'm_' + Date.now(),
          type,
          name,
          kcal,
          p,
          c,
          f: Math.max(0, Math.round((kcal - (p * 4 + c * 4)) / 9))
        });
        saveState();
        closeModal();
        render();
        toast('Repas enregistré');
      };
    } else if (type === 'tx') {
      body.innerHTML = `
        <h3>Nouvelle Transaction</h3>
        <div class="fields">
          <div>
            <label class="flabel">Description</label>
            <input class="input" id="m-tx-label" placeholder="Ex: Déjeuner boulangerie" autofocus>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Catégorie</label>
              <input class="input" id="m-tx-cat" placeholder="Alimentation, Loisirs..." value="Alimentation">
            </div>
            <div>
              <label class="flabel">Montant EUR (négatif si dépense)</label>
              <input class="input" id="m-tx-amt" type="number" step="0.01" placeholder="-12.50" value="-12.50">
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-tx-submit">Enregistrer</button>
        </div>
      `;
      document.getElementById('m-tx-submit').onclick = () => {
        const label = document.getElementById('m-tx-label').value.trim();
        const amt = parseFloat(document.getElementById('m-tx-amt').value);
        if (!label || isNaN(amt)) return;
        const cat = document.getElementById('m-tx-cat').value.trim() || 'Divers';
        state.transactions.unshift({
          id: 'tx_' + Date.now(),
          label,
          cat,
          amt,
          date: 'Aujourd’hui',
          status: 'Effectué'
        });
        saveState();
        closeModal();
        render();
        toast('Transaction ajoutée');
      };
    } else if (type === 'goal') {
      body.innerHTML = `
        <h3>Nouvel Objectif d'épargne</h3>
        <div class="fields">
          <div>
            <label class="flabel">Nom de l'objectif</label>
            <input class="input" id="m-goal-name" placeholder="Ex: Permis de conduire" autofocus>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Montant actuel (€)</label>
              <input class="input" id="m-goal-cur" type="number" value="200">
            </div>
            <div>
              <label class="flabel">Cible (€)</label>
              <input class="input" id="m-goal-tgt" type="number" value="1500">
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-goal-submit">Créer</button>
        </div>
      `;
      document.getElementById('m-goal-submit').onclick = () => {
        const name = document.getElementById('m-goal-name').value.trim();
        const cur = parseFloat(document.getElementById('m-goal-cur').value) || 0;
        const target = parseFloat(document.getElementById('m-goal-tgt').value);
        if (!name || isNaN(target) || target <= 0) return;
        state.savingsGoals.push({ name, cur, target });
        saveState();
        closeModal();
        render();
        toast('Objectif créé');
      };
    } else if (type === 'hw') {
      body.innerHTML = `
        <h3>Nouveau Devoir Pronote</h3>
        <div class="fields">
          <div>
            <label class="flabel">Matière</label>
            <input class="input" id="m-hw-sub" placeholder="Mathématiques, Physique..." autofocus value="Mathématiques">
          </div>
          <div>
            <label class="flabel">Intitulé du devoir</label>
            <input class="input" id="m-hw-title" placeholder="Ex: DM N°4 exercices 1 à 3">
          </div>
          <div>
            <label class="flabel">Date d'échéance</label>
            <input class="input" id="m-hw-due" placeholder="Lundi 6 Janvier" value="Lundi 6 Janvier">
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-hw-submit">Ajouter</button>
        </div>
      `;
      document.getElementById('m-hw-submit').onclick = () => {
        const sub = document.getElementById('m-hw-sub').value.trim();
        const title = document.getElementById('m-hw-title').value.trim();
        const due = document.getElementById('m-hw-due').value.trim() || 'Bientôt';
        if (!sub || !title) return;
        state.pronoteHomework.unshift({
          id: 'h_' + Date.now(),
          sub,
          title,
          due,
          urgent: false,
          done: false
        });
        saveState();
        closeModal();
        render();
        toast('Devoir ajouté');
      };
    } else if (type === 'crypto') {
      body.innerHTML = `
        <h3>Ajouter une position Crypto</h3>
        <div class="fields">
          <div class="frow">
            <div>
              <label class="flabel">Symbole</label>
              <input class="input" id="m-c-sym" placeholder="AVAX" value="AVAX" autofocus>
            </div>
            <div>
              <label class="flabel">Nom complet</label>
              <input class="input" id="m-c-name" placeholder="Avalanche" value="Avalanche">
            </div>
          </div>
          <div class="frow">
            <div>
              <label class="flabel">Prix unitaire ($)</label>
              <input class="input" id="m-c-price" type="number" step="0.01" value="38.50">
            </div>
            <div>
              <label class="flabel">Quantité</label>
              <input class="input" id="m-c-qty" type="number" step="0.001" value="12">
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" onclick="window.closeDashboardModal()">Annuler</button>
          <button class="btn primary" id="m-c-submit">Ajouter l'actif</button>
        </div>
      `;
      document.getElementById('m-c-submit').onclick = () => {
        const sym = document.getElementById('m-c-sym').value.trim().toUpperCase();
        const name = document.getElementById('m-c-name').value.trim();
        const price = parseFloat(document.getElementById('m-c-price').value);
        const qty = parseFloat(document.getElementById('m-c-qty').value);
        if (!sym || !name || isNaN(price) || isNaN(qty)) return;
        state.cryptoPositions.push({
          id: sym.toLowerCase(),
          name,
          sym,
          price,
          chg: 1.25,
          qty,
          hist: [price * 0.95, price * 0.98, price]
        });
        saveState();
        closeModal();
        render();
        toast(`Position ${sym} ajoutée`);
      };
    }

    overlay.classList.add('open');
  }

  function closeModal() {
    state.modalOpen = null;
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('open');
  }
  window.closeDashboardModal = closeModal;

  // --- Command Palette (⌘K) ---
  const PALETTE_COMMANDS = [
    { label: 'Vue d’ensemble (Accueil)', hint: 'Navigation', k: 'G H', act: () => navigateTo('overview') },
    { label: 'Tâches & Routines (Liste / Kanban)', hint: 'Navigation', k: 'G T', act: () => navigateTo('tasks') },
    { label: 'Calories & Journal Nutrition', hint: 'Navigation', k: 'G C', act: () => navigateTo('calories') },
    { label: 'Crypto & Valorisation Portefeuille', hint: 'Navigation', k: 'G K', act: () => navigateTo('crypto') },
    { label: 'Pronote (Emploi du temps & Devoirs)', hint: 'Navigation', k: 'G P', act: () => navigateTo('pronote') },
    { label: 'Finance & Gestion Budgétaire', hint: 'Navigation', k: 'G F', act: () => navigateTo('finance') },
    { label: 'Créer une nouvelle tâche', hint: 'Action', k: 'N T', act: () => openModal('task') },
    { label: 'Enregistrer un aliment consommé', hint: 'Action', k: 'N M', act: () => openModal('meal') },
    { label: 'Ajouter une transaction bancaire', hint: 'Action', k: 'N X', act: () => openModal('tx') },
    { label: 'Ajouter un devoir Pronote', hint: 'Action', k: 'N D', act: () => openModal('hw') },
    { label: 'Boire un verre d’eau (250 ml)', hint: 'Action', k: 'W', act: () => { state.waterGlasses = Math.min(8, state.waterGlasses + 1); saveState(); render(); toast('Verre d’eau enregistré'); } },
    { label: 'Bascule effet verre liquide (Subtil / Profond)', hint: 'Préférence', k: 'T G', act: () => { state.glassMode = state.glassMode === 'standard' ? 'soft' : 'standard'; applyGlassMode(); saveState(); toast(`Verre : ${state.glassMode}`); } }
  ];

  function openPalette() {
    const overlay = document.getElementById('palette-overlay');
    const input = document.getElementById('palette-input');
    if (!overlay || !input) return;
    input.value = '';
    renderPaletteResults('');
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 20);
  }

  function closePalette() {
    const overlay = document.getElementById('palette-overlay');
    if (overlay) overlay.classList.remove('open');
  }

  function renderPaletteResults(query) {
    const res = document.getElementById('palette-results');
    if (!res) return;
    const q = query.trim().toLowerCase();
    const matches = PALETTE_COMMANDS.filter(cmd =>
      !q || cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q)
    );
    if (matches.length === 0) {
      res.innerHTML = '<div class="empty">Aucune commande trouvée</div>';
      return;
    }
    res.innerHTML = matches.map((cmd, i) => `
      <div class="pitem ${i === 0 ? 'on' : ''}" data-idx="${i}">
        <span>${escapeHtml(cmd.label)}</span>
        <span class="hint">${escapeHtml(cmd.hint)}</span>
        <span class="k">${cmd.k}</span>
      </div>
    `).join('');

    res.querySelectorAll('.pitem').forEach(item => {
      item.onclick = () => {
        const idx = parseInt(item.dataset.idx, 10);
        closePalette();
        matches[idx].act();
      };
    });
  }

  function navigateTo(v) {
    location.hash = '#/' + (v === 'overview' ? '' : v);
  }

  // Keyboard shortcut listener (⌘K, Esc) — contextuel
  window.addEventListener('keydown', e => {
    // ⌘K only when palette AND modal are closed (context aware)
    const paletteOpen = document.getElementById('palette-overlay')?.classList.contains('open');
    const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !paletteOpen && !modalOpen) {
      e.preventDefault();
      openPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (paletteOpen) { closePalette(); return; }
      if (modalOpen) { closeModal(); return; }
    }
  });

  const palInput = document.getElementById('palette-input');
  if (palInput) {
    palInput.addEventListener('input', e => renderPaletteResults(e.target.value));
  }

  // Hash change
  window.addEventListener('hashchange', render);

  // --- Subtle Three.js Ambient Field (calibrated, non-intrusive) ---
  function initAmbientField() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || !window.THREE) return;

    try {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 50);
      camera.position.z = 8;

      // Soft particle field (subtle floating light points)
      const particleCount = 42;
      const geom = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 14;
        positions[i + 1] = (Math.random() - 0.5) * 10;
        positions[i + 2] = (Math.random() - 0.5) * 6;
      }
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        color: 0x93C5FD,
        size: 0.08,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
      });
      const points = new THREE.Points(geom, mat);
      scene.add(points);

      let mouseX = 0, mouseY = 0;
      window.addEventListener('mousemove', e => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      });

      function animate(time) {
        points.rotation.y = time * 0.00004 + mouseX * 0.2;
        points.rotation.x = time * 0.00002 + mouseY * 0.2;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);

      window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      });
    } catch (err) {
      // Graceful fallback to CSS gradient
    }
  }

  // --- Init ---
  applyGlassMode();
  applyRailMode();
  render();
  initAmbientField();

})();
