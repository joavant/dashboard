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
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l2.5 3.2H6.5z"/></svg>',
    unpin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l2.5 3.2H6.5z"/><line x1="3" y1="3" x2="21" y2="21"/></svg>',
    note: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/></svg>',
    water: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5C9 7 5 10.8 5 14.5a7 7 0 0 0 14 0c0-3.7-4-7.5-7-12z"/></svg>',
    lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    cloud: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 10.5 4.25 4.25 0 0 0 7 19z"/></svg>',
    rain: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 6.5 4.25 4.25 0 0 0 7 15z"/><path d="M8 18.5l-1 2.5M12 18.5l-1 2.5M16 18.5l-1 2.5"/></svg>',
    snow: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 6.5 4.25 4.25 0 0 0 7 15z"/><path d="M8 18v4M6.5 19l3 2M9.5 19l-3 2"/></svg>',
    storm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 14a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.2 5.5 4.25 4.25 0 0 0 7 14z"/><path d="M13 13l-3 4h3l-1 4 4-5h-3z"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    timer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    refresh: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    location: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    globe: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/></svg>'
  };

  // --- Initial / Persistent State ---
  const STORAGE_KEY = 'liquid_dashboard_data_v2';
  const MACRO_TARGETS = { p: 150, c: 220, f: 70 };
  const WATER_GOAL = 8;
  const WATER_ML = 250;

  // --- Helpers de dates (ISO local, sans décalage de fuseau) --------------
  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function todayISO() { return isoDate(new Date()); }
  function parseISO(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  function addDays(d, n) {
    const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    copy.setDate(copy.getDate() + n);
    return copy;
  }
  function dayLabel(value) {
    const d = parseISO(value);
    if (!d) return String(value || '');
    return capitalize(new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(d));
  }
  function shortDayLabel(value) {
    const d = parseISO(value);
    if (!d) return String(value || '');
    return capitalize(new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(d)).replace('.', '');
  }
  const EVENT_COLORS = ['#A78BFA', '#60A5FA', '#34D399', '#F472B6', '#FBBF24', '#F87171'];

  const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  /**
   * Convertit une échéance saisie en langage naturel en date ISO.
   * Comprend : « aujourd'hui », « demain », « après-demain », « hier »,
   * « lundi…dimanche », « dans 3 jours », « 12/03 », « 12 mars »,
   * « 12 mars 2027 » et « 03/12/2027 ».
   * Renvoie null si l'expression n'est pas comprise.
   */
  function parseNaturalDate(text, reference) {
    const raw = String(text || '').trim().toLowerCase();
    if (!raw) return null;
    const base = reference ? new Date(reference.getFullYear(), reference.getMonth(), reference.getDate()) : new Date();

    if (/aujourd|aujoud'hui|now/.test(raw)) return isoDate(base);
    if (/demain/.test(raw)) return isoDate(addDays(base, 1));
    if (/après-demain|apres-demain/.test(raw)) return isoDate(addDays(base, 2));
    if (/\bhier\b/.test(raw)) return isoDate(addDays(base, -1));

    const inDays = /dans\s+(\d{1,3})\s*(jour|jours|semaine|semaines|mois)/.exec(raw);
    if (inDays) {
      const n = Number(inDays[1]);
      const unit = inDays[2];
      if (unit.startsWith('semaine')) return isoDate(addDays(base, n * 7));
      if (unit.startsWith('mois')) {
        const d = new Date(base.getFullYear(), base.getMonth() + n, base.getDate());
        return isoDate(d);
      }
      return isoDate(addDays(base, n));
    }

    // Jour de la semaine : prochain occurrence (aujourd'hui si le même jour).
    const weekDays = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const dayIndex = weekDays.findIndex(d => raw.includes(d));
    if (dayIndex >= 0) {
      const current = base.getDay();
      let delta = (dayIndex - current + 7) % 7;
      if (/prochain/.test(raw) && delta === 0) delta = 7;
      return isoDate(addDays(base, delta));
    }

    // Date ISO déjà prête : 2026-03-15
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const iso = parseISO(raw);
      return iso ? isoDate(iso) : null;
    }

    // JJ/MM[/AAAA]
    const numeric = /(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2,4}))?/.exec(raw);
    // JJ mois [AAAA]
    const textual = new RegExp('(\\d{1,2})\\s+(' + MONTHS_FR.join('|') + ')(?:\\s+(\\d{4}))?').exec(raw);

    if (textual) {
      const day = Number(textual[1]);
      const month = MONTHS_FR.indexOf(textual[2]);
      const year = textual[3] ? Number(textual[3]) : base.getFullYear();
      const d = new Date(year, month, day);
      if (!textual[3] && d < base) d.setFullYear(year + 1);
      return isoDate(d);
    }
    if (numeric) {
      const day = Number(numeric[1]);
      const month = Number(numeric[2]) - 1;
      let year = numeric[3] ? Number(numeric[3]) : base.getFullYear();
      if (numeric[3] && year < 100) year += 2000;
      const d = new Date(year, month, day);
      if (!numeric[3] && d < base) d.setFullYear(year + 1);
      return isoDate(d);
    }
    return null;
  }

  /**
   * Interprète une saisie libre « quand ? » : date + heure optionnelle.
   * Exemples : « demain », « demain 14h », « vendredi 18h30 », « dans 3 jours »,
   * « 12 mars », « 12/03 9h ».
   */
  function parseNaturalWhen(text) {
    const raw = String(text || '').trim().toLowerCase();
    if (!raw) return null;
    const timeMatch = /(\d{1,2})\s*(h|heure|heures|:)(\d{2})?/.exec(raw);
    let time = '';
    if (timeMatch) {
      const hour = Math.min(23, Number(timeMatch[1]));
      const minute = timeMatch[3] ? Math.min(59, Number(timeMatch[3])) : 0;
      time = String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
    }
    const datePart = raw
      .replace(/(\d{1,2})\s*(h|heure|heures|:)(\d{2})?/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const date = parseNaturalDate(datePart);
    if (!date) return null;
    return { date, time };
  }

  /** Libellé court d'une échéence en langage naturel. */
  // --- Cache des données en direct (mode hors ligne) ----------------------

  /**
   * Les dernières valeurs réelles reçues (cours, météo, taux) sont conservées
   * dans une entrée de `localStorage` distincte de l'état utilisateur.
   *
   * Deux bénéfices :
   * - le tableau de bord affiche des données réelles même hors ligne, au lieu
   *   du jeu de démonstration ;
   * - la sauvegarde JSON exportée reste propre : elle ne contient que les
   *   données de l'utilisateur.
   */
  /** Ancienneté d'un horodatage, en français (« il y a 12 min »). */
  function relativeAge(timestamp) {
    if (!timestamp) return 'à une date inconnue';
    const mins = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
    if (mins < 1) return "à l'instant";
    if (mins < 60) return 'il y a ' + mins + ' min';
    const hours = Math.round(mins / 60);
    if (hours < 24) return 'il y a ' + hours + ' h';
    return 'il y a ' + Math.round(hours / 24) + ' j';
  }

  const LIVE_CACHE_KEY = 'liquid_dashboard_live_v1';

  /** Lit le cache des données en direct (jamais bloquant). */
  function readLiveCache() {
    try {
      const raw = localStorage.getItem(LIVE_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  /** Enregistre une section du cache (crypto, weather ou fx). */
  function writeLiveCache(section, payload) {
    try {
      const cache = readLiveCache();
      cache[section] = Object.assign({ at: Date.now() }, payload || {});
      localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(cache));
      return true;
    } catch (_) {
      return false;
    }
  }

  /** Vide le cache des données en direct. */
  function clearLiveCache() {
    try {
      localStorage.removeItem(LIVE_CACHE_KEY);
    } catch (_) { /* stockage indisponible */ }
  }

  /**
   * Applique les valeurs mises en cache à l'état, sans toucher aux autres
   * données. `section` limite la restauration à une source ('crypto',
   * 'weather' ou 'fx') ; sans argument, toutes les sources sont restaurées.
   * Renvoie le nombre de sections restaurées.
   */
  function hydrateFromLiveCache(section) {
    const cache = readLiveCache();
    const want = key => !section || section === key;
    let restored = 0;

    if (want('crypto') && cache.crypto && cache.crypto.prices && state.cryptoPositions) {
      let applied = 0;
      state.cryptoPositions.forEach(p => {
        const sym = String(p.sym || '').toUpperCase();
        const price = cache.crypto.prices[sym];
        if (typeof price === 'number' && price > 0) { p.price = price; applied++; }
        const change = cache.crypto.changes && cache.crypto.changes[sym];
        if (typeof change === 'number') p.chg = change;
      });
      if (applied) {
        state.cryptoLive = { updatedAt: cache.crypto.at || null, source: 'cache', error: null };
        restored++;
      }
    }

    if (want('weather') && cache.weather && typeof cache.weather.temp === 'number') {
      state.weather = Object.assign({}, state.weather, {
        updatedAt: cache.weather.at || null,
        source: 'cache',
        error: null,
        temp: cache.weather.temp,
        feels: cache.weather.feels,
        code: cache.weather.code,
        wind: cache.weather.wind,
        min: cache.weather.min,
        max: cache.weather.max,
        desc: cache.weather.desc
      });
      restored++;
    }

    if (want('fx') && cache.fx && cache.fx.rates) {
      state.fx = Object.assign({}, state.fx, {
        updatedAt: cache.fx.at || null,
        source: 'cache',
        error: null,
        rates: Object.assign({}, cache.fx.rates)
      });
      restored++;
    }
    return restored;
  }

  function naturalDueLabel(iso) {
    const d = parseISO(iso);
    if (!d) return '';
    const base = new Date();
    const delta = Math.round((d - new Date(base.getFullYear(), base.getMonth(), base.getDate())) / 86400000);
    if (delta === 0) return 'Aujourd’hui';
    if (delta === 1) return 'Demain';
    if (delta === -1) return 'Hier';
    return shortDayLabel(iso);
  }

  // --- Tâches répétées (routines) ----------------------------------------

  /** Libellés des récurrences proposées dans le formulaire de tâche. */
  const REPEAT_OPTIONS = [
    ['', 'Aucune'],
    ['daily', 'Chaque jour'],
    ['weekdays', 'Jours ouvrés (lun–ven)'],
    ['weekly', 'Chaque semaine'],
    ['biweekly', 'Toutes les 2 semaines'],
    ['monthly', 'Chaque mois'],
    ['yearly', 'Chaque année']
  ];

  /** Libellé court d'une récurrence (affiché sur les cartes de tâche). */
  function repeatLabel(repeat) {
    const found = REPEAT_OPTIONS.find(r => r[0] === repeat);
    return found ? found[1] : '';
  }

  /**
   * Avance une date d'un intervalle de répétition.
   *
   * Les cas mensuels et annuels sont bornés au dernier jour du mois cible :
   * le 31 janvier tombe ainsi sur le 28 (ou 29) février, et non sur le 3 mars.
   */
  function advanceBy(repeat, iso) {
    const d = parseISO(iso);
    if (!d) return null;
    if (repeat === 'daily') return isoDate(addDays(d, 1));
    if (repeat === 'weekdays') {
      let next = addDays(d, 1);
      let guard = 0;
      while ((next.getDay() === 0 || next.getDay() === 6) && guard < 7) {
        next = addDays(next, 1);
        guard += 1;
      }
      return isoDate(next);
    }
    if (repeat === 'weekly') return isoDate(addDays(d, 7));
    if (repeat === 'biweekly') return isoDate(addDays(d, 14));
    if (repeat === 'monthly') {
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = Math.min(d.getDate(), new Date(y, m + 1, 0).getDate());
      return isoDate(new Date(y, m, day));
    }
    if (repeat === 'yearly') {
      const y = d.getFullYear() + 1;
      const m = d.getMonth();
      const day = Math.min(d.getDate(), new Date(y, m + 1, 0).getDate());
      return isoDate(new Date(y, m, day));
    }
    return null;
  }

  /**
   * Prochaine occurrence d'une tâche répétée : la première date au moins
   * égale à aujourd'hui.
   */
  function nextOccurrence(repeat, iso) {
    if (!repeat) return null;
    let next = iso;
    // La borne est large : une routine « quotidienne » créée il y a plus de
    // dix ans doit tout de même retomber sur une date future.
    for (let i = 0; i < 5000; i += 1) {
      next = advanceBy(repeat, next);
      if (!next) return null;
      if (next >= todayISO()) return next;
    }
    return null;
  }

  /**
   * Fait tourner une routine : lorsqu'une tâche répétée est terminée, la
   * suivante est créée automatiquement à la date de sa prochaine occurrence.
   * Renvoie la tâche créée, ou null si la tâche ne se répète pas.
   */
  function spawnNextOccurrence(task) {
    if (!task || !task.repeat) return null;
    const nextDate = nextOccurrence(task.repeat, task.date || todayISO());
    if (!nextDate) return null;
    const created = Object.assign({}, task, {
      id: 't_rep_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      date: nextDate,
      due: naturalDueLabel(nextDate),
      status: 'todo',
      createdAt: new Date().toLocaleDateString('fr-FR')
    });
    state.tasks.unshift(created);
    return created;
  }

  /** Marque une tâche comme terminée et déclenche la récurrence éventuelle. */
  function completeTask(task) {
    if (!task) return null;
    task.status = 'done';
    return task.repeat ? spawnNextOccurrence(task) : null;
  }

  /** Événements de démonstration ancrés sur la date du jour. */
  function defaultEvents() {
    const t = new Date();
    return [
      { id: 'ev1', title: 'Réunion de suivi de projet', date: isoDate(t), start: '09:30', end: '10:30', place: 'Salle B204', color: '#A78BFA', note: 'Préparer le compte-rendu' },
      { id: 'ev2', title: 'Séance de sport', date: isoDate(t), start: '18:00', end: '19:00', place: 'Salle de sport', color: '#34D399', note: '' },
      { id: 'ev3', title: 'Cours particulier de maths', date: isoDate(addDays(t, 1)), start: '14:00', end: '15:30', place: 'En ligne', color: '#60A5FA', note: '' },
      { id: 'ev4', title: 'Entretien d’embauche', date: isoDate(addDays(t, 3)), start: '10:00', end: '11:00', place: 'Bureau 3.04', color: '#F472B6', note: 'Préparer 3 questions' },
      { id: 'ev5', title: 'Concert', date: isoDate(addDays(t, -2)), start: '20:00', end: '22:00', place: 'Le Transbordeur', color: '#FBBF24', note: '' }
    ];
  }

  const DEFAULT_STATE = {
    glassMode: 'standard',
    railMode: false,
    tasks: [
      { id: 't1', title: 'Rendre projet d\'algorithmique', due: 'Aujourd\'hui', date: todayISO(), prio: 'high', tag: 'Cours', status: 'todo' },
      { id: 't2', title: 'Réviser interrogation Maths (matrices)', due: 'Demain', date: isoDate(addDays(new Date(), 1)), prio: 'high', tag: 'Pronote', status: 'todo' },
      { id: 't3', title: 'Préparer batch cooking semaine', due: 'Ce soir', date: todayISO(), prio: 'medium', tag: 'Perso', status: 'in_progress' },
      { id: 't4', title: 'Analyser rééquilibrage portefeuille BTC/SOL', due: '2 janv.', date: isoDate(addDays(new Date(), 2)), prio: 'low', tag: 'Crypto', status: 'in_progress' },
      { id: 't5', title: 'Vérifier prélèvement automatique loyer', due: '3 janv.', date: isoDate(addDays(new Date(), 3)), prio: 'medium', tag: 'Finance', status: 'done' },
      { id: 't6', title: 'Acheter cahier de travaux pratiques', due: 'Hier', date: isoDate(addDays(new Date(), -1)), prio: 'low', tag: 'Cours', status: 'done' },
      { id: 't7', title: 'Mise à jour application mobile GitHub', due: 'Terminé', date: isoDate(addDays(new Date(), -2)), prio: 'high', tag: 'Dev', status: 'done' },
      { id: 't8', title: 'Revue de la feuille de route', due: 'Aujourd’hui', date: todayISO(), prio: 'medium', tag: 'Dev', status: 'todo', repeat: 'weekly' },
      { id: 't9', title: 'Séance de sport', due: 'Demain', date: isoDate(addDays(new Date(), 1)), prio: 'medium', tag: 'Perso', status: 'todo', repeat: 'weekdays' },
      { id: 't10', title: 'Relevé de compte bancaire', due: 'Dans 5 jours', date: isoDate(addDays(new Date(), 5)), prio: 'low', tag: 'Finance', status: 'todo', repeat: 'monthly' }
    ],
    events: defaultEvents(),
    notes: [
      { id: 'n1', title: 'Identifiants & liens', body: 'Pronote : demo.index-education.net\nProxy local : http://localhost:8787/pronote\nWallet crypto : 1BTC · 2,4ETH · 18,5SOL', color: '#A78BFA', pinned: true, createdAt: 'Aujourd’hui', updatedAt: 'Aujourd’hui' },
      { id: 'n2', title: 'Idées de projets', body: '• Tableau de bord de glycémie (capteur Xiaomi)\n• Suivi de remboursement des notes de frais\n• Automatiser le rapport de lecture', color: '#60A5FA', pinned: false, createdAt: 'Hier', updatedAt: 'Hier' },
      { id: 'n3', title: 'Recettes rapides', body: 'Pâtes : 180 g de coquillettes, 2 œufs, crème, parmesan\nPoêle 12 minutes, assaisonnement au piment.', color: '#34D399', pinned: false, createdAt: 'Il y a 3 jours', updatedAt: 'Il y a 3 jours' }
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
    recurringTx: [
      { id: 'rt1', label: 'Loyer', cat: 'Logement', amt: -650, repeat: 'monthly', date: isoDate(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5)) },
      { id: 'rt2', label: 'Abonnement musique', cat: 'Loisirs', amt: -10.99, repeat: 'monthly', date: isoDate(addDays(new Date(), -2)) },
      { id: 'rt3', label: 'Salaire', cat: 'Revenu', amt: 1450, repeat: 'monthly', date: isoDate(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 28)) }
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
      { id: 'h1', sub: 'Mathématiques', title: 'Exercices 42 à 45 page 188 (Espaces vectoriels)', due: 'Demain (31 Déc)', date: isoDate(addDays(new Date(), 1)), urgent: true, done: false },
      { id: 'h2', sub: 'Physique', title: 'Compte-rendu TP Spectrométrie de masse', due: '3 Janvier', date: isoDate(addDays(new Date(), 2)), urgent: false, done: false },
      { id: 'h3', sub: 'Informatique', title: 'Implémentation de l’algorithme Dijkstra en Python', due: '5 Janvier', date: isoDate(addDays(new Date(), 4)), urgent: false, done: false },
      { id: 'h4', sub: 'Philosophie', title: 'Lecture chapitre III : Le désir et la conscience', due: '6 Janvier', date: isoDate(addDays(new Date(), 5)), urgent: false, done: true }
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
    settings: {
      proxy: '', cryptoLive: true, autoRefreshMin: 15,
      weatherLive: true, fxLive: true, notifications: false,
      city: 'Lyon', lat: 45.7578, lon: 4.8320, units: 'metric',
      baseCurrency: 'EUR', accent: '#A78BFA', focusMinutes: 25,
      monthlyBudget: 1200, budgetCategories: {}
    },
    cryptoLive: { updatedAt: null, source: 'seed', error: null },
    weather: {
      updatedAt: null, source: 'seed', error: null,
      temp: 18, feels: 17, code: 3, wind: 9, min: 14, max: 22, desc: 'Nuageux'
    },
    fx: {
      updatedAt: null, source: 'seed', error: null,
      rates: { USD: 1.0856, GBP: 0.8421, JPY: 163.42, CHF: 0.9382, CAD: 1.4712 }
    },
    focus: { running: false, remaining: 1500, total: 1500, endsAt: null, mode: 'focus' },
    digestDate: null,
    pronote: {
      connected: false, student: '', establishment: '', className: '',
      updatedAt: null, error: null, step: '', url: '', username: ''
    }
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function migrateState(parsed) {
    const s = Object.assign({}, clone(DEFAULT_STATE), parsed || {});
    ['tasks', 'meals', 'cryptoPositions', 'financeAccounts', 'transactions',
      'savingsGoals', 'pronoteSchedule', 'pronoteHomework', 'pronoteGrades',
      'events', 'notes', 'recurringTx'].forEach(k => {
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
    s.weather = Object.assign({}, clone(DEFAULT_STATE.weather), s.weather || {});
    s.fx = Object.assign({}, clone(DEFAULT_STATE.fx), s.fx || {});
    s.focus = Object.assign({}, clone(DEFAULT_STATE.focus), s.focus || {});
    if (typeof s.digestDate !== 'string') s.digestDate = null;
    s.pronote = Object.assign({}, clone(DEFAULT_STATE.pronote), s.pronote || {});
    if (!s.fx.rates || typeof s.fx.rates !== 'object') s.fx.rates = clone(DEFAULT_STATE.fx.rates);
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

      <div class="grid row-3">
        <div class="card glass">
          <div class="card-head">
            <h2>Météo · ${escapeHtml(state.settings.city)}</h2>
            <button class="btn sm ghost" data-act="refresh-weather" aria-label="Actualiser la météo">${ICONS.refresh} Actualiser</button>
          </div>
          <div class="weather-now">
            <div class="weather-ico">${weatherIcon(state.weather.code)}</div>
            <div>
              <div class="weather-temp">${state.weather.temp}°C</div>
              <div class="weather-desc">${escapeHtml(state.weather.desc)}</div>
            </div>
            <div class="weather-meta">
              <div><span>Ressenti</span><strong>${state.weather.feels}°C</strong></div>
              <div><span>Vent</span><strong>${state.weather.wind} km/h</strong></div>
              <div><span>Min / Max</span><strong>${state.weather.min}° / ${state.weather.max}°</strong></div>
            </div>
          </div>
          <div class="card-foot-row">
            <span>${escapeHtml(weatherLiveLabel())}</span>
            <button class="btn sm ghost" data-act="open-settings">${ICONS.settings} Réglages</button>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Minuteur de concentration</h2>
            <span class="chip">${state.settings.focusMinutes} min</span>
          </div>
          <div class="focus-wrap">
            <svg class="focus-ring" viewBox="0 0 60 60" width="118" height="118" aria-hidden="true">
              <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4"/>
              <circle id="focus-ring" cx="30" cy="30" r="26" fill="none" stroke="var(--c-tasks)" stroke-width="4"
                stroke-linecap="round" stroke-dasharray="163" stroke-dashoffset="0" transform="rotate(-90 30 30)"/>
            </svg>
            <div class="focus-info">
              <div class="focus-clock" id="focus-clock">${focusLabel()}</div>
              <div class="focus-state">${state.focus.running ? 'Session en cours' : 'En pause'}</div>
              <div class="focus-actions">
                <button class="btn sm primary" data-act="focus-toggle">${state.focus.running ? 'Pause' : 'Démarrer'}</button>
                <button class="btn sm ghost" data-act="focus-reset">Réinitialiser</button>
              </div>
            </div>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Agenda du jour</h2>
            <a href="#/pronote" class="btn sm ghost">Détail</a>
          </div>
          ${agendaItems().length ? agendaItems().map(a => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:${a.color}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(a.title)}</div>
                <div class="t2"><span>${escapeHtml(a.time)}</span><span>· ${escapeHtml(a.where)}</span></div>
              </div>
            </div>
          `).join('') : '<div class="empty">Aucun événement aujourd\'hui</div>'}
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>Notes</h2>
            <a href="#/notes" class="btn sm ghost">Détail</a>
          </div>
          ${overviewNotes().length ? overviewNotes().map(n => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:${escapeHtml(n.color || '#A78BFA')}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(n.title || 'Sans titre')}${n.pinned ? ' <span class="note-pin-inline">' + ICONS.pin + '</span>' : ''}</div>
                <div class="t2"><span>${escapeHtml(notePreview(n.body, 1).split('\n')[0].slice(0, 60))}</span></div>
              </div>
            </div>
          `).join('') : '<div class="empty">Aucune note pour l’instant</div>'}
        </div>
      </div>
    `;
  }

  /** Aperçu rapide des notes sur la vue d'ensemble : les épinglées d'abord. */
  function overviewNotes() {
    return (state.notes || [])
      .filter(n => n && (n.title || n.body))
      .slice()
      .sort((a, b) => (!!b.pinned ? 1 : 0) - (!!a.pinned ? 1 : 0))
      .slice(0, 4);
  }

  /** Événements du jour : rendez-vous, cours, devoirs et repas, fusionnés et triés. */
  function agendaItems() {
    const items = [];
    (state.events || []).filter(e => e && e.date === todayISO()).forEach(e => {
      items.push({ time: e.start || 'Rendez-vous', title: e.title, where: e.place || 'Agenda', color: e.color || '#A78BFA', kind: 'evenement' });
    });
    state.pronoteSchedule.forEach(s => {
      const start = (s.time || '').split(' - ')[0] || '';
      items.push({ time: start, title: s.sub, where: (s.room || '') + ' · ' + (s.prof || ''), color: s.color || '#A78BFA', kind: 'cours' });
    });
    state.pronoteHomework.filter(h => !h.done).forEach(h => {
      items.push({ time: 'Devoir', title: h.title, where: h.sub + ' · ' + h.due, color: '#F472B6', kind: 'devoir' });
    });
    state.tasks.filter(t => t.status !== 'done' && t.date === todayISO()).forEach(t => {
      items.push({ time: 'Tâche', title: t.title, where: t.tag + ' · ' + (t.due || ''), color: '#60A5FA', kind: 'tache' });
    });
    state.meals.forEach(m => {
      items.push({ time: 'Repas', title: m.name, where: m.type + ' · ' + fmtNum(m.kcal) + ' kcal', color: '#FBBF24', kind: 'repas' });
    });
    const order = { 'evenement': 0, 'cours': 1, 'devoir': 2, 'tache': 3, 'repas': 4 };
    return items.sort((a, b) => (order[a.kind] - order[b.kind]) || String(a.time).localeCompare(String(b.time)));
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
          <div class="card-head">
            <h2>Charges récurrentes</h2>
            <button class="btn sm ghost" data-act="open-new-tx">${ICONS.plus} Récurrente</button>
          </div>
          ${(state.recurringTx || []).length ? `
            <div class="table-wrap">
              <table>
                <thead><tr><th>Désignation</th><th>Fréquence</th><th>Prochaine</th><th class="num">Montant</th></tr></thead>
                <tbody>${(state.recurringTx || []).map(t => `
                  <tr><td><b>${escapeHtml(t.label)}</b> <span class="tag">${escapeHtml(t.cat)}</span></td>
                  <td class="t-sub">${escapeHtml(repeatLabel(t.repeat))}</td>
                  <td class="t-sub">${escapeHtml(shortDayLabel(t.date))}</td>
                  <td class="num" style="font-weight:600;color:${t.amt > 0 ? 'var(--ok)' : 'var(--text-1)'}">${signed(t.amt, fmtEur)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
            <div class="settings-hint">Total mensuel récurrent : ${signed(recurringMonthlyTotal(), fmtEur)}</div>`
            : '<div class="empty">Aucune charge récurrente — indiquez une répétition lors de l’ajout d’une transaction.</div>'}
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

      <div class="grid row-2b">
        <div class="card glass">
          <div class="card-head">
            <h2>Suivi du budget</h2>
            <button class="btn sm ghost" data-act="open-settings">${ICONS.settings} Régler</button>
          </div>
          ${(() => {
            const budget = Number(state.settings.monthlyBudget) || 0;
            const spent = fin.expense;
            const ratio = budget > 0 ? spent / budget : 0;
            const alert = Number(state.settings.budgetAlert) || 80;
            const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
            const dayOfMonth = new Date().getDate();
            const daysLeft = Math.max(0, daysInMonth - dayOfMonth);
            const dailyBudget = daysLeft > 0 ? Math.max(0, budget - spent) / daysLeft : 0;
            const projection = Math.round(spent / Math.max(1, dayOfMonth) * daysInMonth);
            const level = ratio * 100 >= alert ? 'down' : ratio * 100 >= alert * 0.75 ? 'flat' : 'up';
            const pctSpent = Math.min(999, Math.round(ratio * 100));
            return `
              <div class="stat-box stat-inline" style="margin-bottom:12px;">
                <div>
                  <div style="font-size:12px;color:var(--text-3);">Dépensé ce mois</div>
                  <div style="font-size:22px;font-weight:700;margin-top:2px;">${fmtEur(spent)}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:12px;color:var(--text-3);">Budget</div>
                  <div style="font-size:16px;font-weight:650;margin-top:2px;">${budget > 0 ? fmtEur(budget) : 'Non défini'}</div>
                </div>
              </div>
              ${budget > 0 ? `
                ${meter(ratio, level === 'down' ? 'var(--bad)' : level === 'flat' ? 'var(--warn)' : 'var(--ok)')}
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-3);margin-top:6px;">
                  <span>${pctSpent}% consommé</span>
                  <span>${fmtEur(Math.max(0, budget - spent))} restants</span>
                </div>
                ${ratio * 100 >= alert ? `<div class="badge down" style="margin-top:10px">Seuil d'alerte dépassé (${alert}%)</div>` : ''}
                <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
                  <div class="stat-box"><div style="font-size:17px;font-weight:700;">${fmtEur(dailyBudget)}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Budget Restant / jour (${daysLeft} j)</div></div>
                  <div class="stat-box"><div style="font-size:17px;font-weight:700;color:${projection > budget ? 'var(--bad)' : 'var(--ok)'}">${fmtEur(projection)}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Projection fin de mois</div></div>
                </div>` : '<div class="empty">Définissez un budget mensuel dans les réglages pour suivre votre consommation.</div>'}
            `;
          })()}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Analyse des flux</h2><span class="chip">${escapeHtml(getTodayLabel())}</span></div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;">
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:var(--ok);">${fmtEur(fin.income)}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Revenus cumulés</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:var(--bad);">${fmtEur(fin.expense)}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Dépenses cumulées</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:${fin.income - fin.expense >= 0 ? 'var(--ok)' : 'var(--bad)'};">${fmtEur(fin.income - fin.expense)}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Solde du mois</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;">${fin.income > 0 ? Math.round(((fin.income - fin.expense) / fin.income) * 100) : 0}%</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Taux d'épargne</div></div>
          </div>
          <div class="card-title" style="margin:14px 0 8px;">Dépense moyenne par opération</div>
          <div class="rowitem">
            <span class="agenda-dot" style="background:#60A5FA"></span>
            <div class="grow"><div class="t1">Dépense moyenne</div><div class="t2"><span>${state.transactions.filter(t => t.amt < 0).length} opérations débitées</span></div></div>
            <div class="fx-cell">${fmtEur(fin.expense / Math.max(1, state.transactions.filter(t => t.amt < 0).length))}</div>
          </div>
          <div class="rowitem">
            <span class="agenda-dot" style="background:#34D399"></span>
            <div class="grow"><div class="t1">Revenu moyen</div><div class="t2"><span>${state.transactions.filter(t => t.amt > 0).length} opérations créditées</span></div></div>
            <div class="fx-cell">${fmtEur(fin.income / Math.max(1, state.transactions.filter(t => t.amt > 0).length))}</div>
          </div>
        </div>
      </div>

      <div class="grid row-3">
        <div class="card glass">
          <div class="card-head">
            <h2>Convertisseur de devises</h2>
            <button class="btn sm ghost" data-act="refresh-fx" aria-label="Actualiser les taux">${ICONS.refresh} Actualiser</button>
          </div>
          <div class="fx-row">
            <div class="fx-input">
              <label class="flabel" for="fx-amount">Montant (${escapeHtml(state.settings.baseCurrency)})</label>
              <input class="input" id="fx-amount" type="number" step="0.01" value="100" data-act="fx-amount">
            </div>
            <div class="fx-input">
              <label class="flabel" for="fx-target">Devise cible</label>
              <select class="input" id="fx-target" data-act="fx-target">
                ${Object.keys(state.fx.rates).sort().map(c => `<option value="${escapeHtml(c)}" ${c === 'USD' ? 'selected' : ''}>${escapeHtml(c)} · ${escapeHtml(FX_LABELS[c] || c)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="fx-result">
            <span class="fx-value" id="fx-result">${fxConvert(100, 'USD')}</span>
            <span class="fx-rate" id="fx-rate">${fxRateLabel('USD')}</span>
          </div>
          <div class="card-foot-row">
            <span>${escapeHtml(fxLiveLabel())}</span>
            <button class="btn sm ghost" data-act="open-settings">${ICONS.settings} Réglages</button>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Taux de change</h2><span class="chip">base ${escapeHtml(state.settings.baseCurrency)}</span></div>
          ${Object.keys(state.fx.rates).sort().map(c => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:#60A5FA"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(c)} · ${escapeHtml(FX_LABELS[c] || c)}</div>
                <div class="t2"><span>1 ${escapeHtml(state.settings.baseCurrency)}</span></div>
              </div>
              <div class="fx-cell">${state.fx.rates[c].toFixed(4)}</div>
            </div>
          `).join('')}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Répartition des dépenses</h2><span class="chip">${escapeHtml(String(catList.length))} catégories</span></div>
          ${catList.length ? catList.map(([name, v]) => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:${colors[catList.findIndex(x => x[0] === name) % colors.length]}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(name)}</div>
                <div class="t2"><span>${Math.round((v / catTotal) * 100)}% des dépenses</span></div>
              </div>
              <div class="fx-cell">${fmtEur(v)}</div>
            </div>
          `).join('') : '<div class="empty">Aucune dépense enregistrée</div>'}
        </div>
      </div>
    `;
  }

  /** Convertit un montant de la devise de base vers la devise demandée. */
  function fxConvert(amount, currency) {
    const rate = (state.fx.rates || {})[currency];
    if (typeof rate !== 'number') return '—';
    const value = (parseFloat(amount) || 0) * rate;
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(value);
  }

  function fxRateLabel(currency) {
    const rate = (state.fx.rates || {})[currency];
    if (typeof rate !== 'number') return 'Taux indisponible';
    return '1 ' + state.settings.baseCurrency + ' = ' + rate.toFixed(4) + ' ' + currency;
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

      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head"><h2>Allocation du portefeuille</h2><span class="chip">${state.cryptoPositions.length} actifs</span></div>
          <div class="donut-wrap">
            ${(() => {
              const total = crypto.total || 1;
              const circ = 2 * Math.PI * 46;
              let off = 0;
              const palette = ['#34D399', '#60A5FA', '#A78BFA', '#FBBF24', '#F472B6', '#F87171'];
              const items = state.cryptoPositions.map((c, i) => ({
                sym: c.sym, color: palette[i % palette.length],
                value: c.price * c.qty, pct: ((c.price * c.qty) / total) * 100
              }));
              const segs = items.map(it => {
                const len = (it.pct / 100) * circ;
                const seg = `<circle cx="65" cy="65" r="46" fill="none" stroke="${it.color}" stroke-width="16" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
                off += len;
                return seg;
              }).join('');
              return `<svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-label="Allocation du portefeuille crypto">${segs}</svg>
                <div class="legend">${items.map(it => `
                  <div class="li"><span class="sw" style="background:${it.color}"></span><span>${escapeHtml(it.sym)}</span><span class="v">${it.pct.toFixed(1)}%</span></div>`).join('')}</div>`;
            })()}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Performance par actif</h2><span class="badge ${crypto.pnlTotal >= 0 ? 'up' : 'down'}">${signed(crypto.pnlTotal, fmtUsd)}</span></div>
          ${state.cryptoPositions.map(c => {
            const value = c.price * c.qty;
            const pnl = (c.price - c.cost) * c.qty;
            const pnlPct = c.cost ? ((c.price - c.cost) / c.cost) * 100 : 0;
            return `<div class="rowitem">
              <span class="agenda-dot" style="background:${pnl >= 0 ? 'var(--ok)' : 'var(--bad)'}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(c.sym)} · ${escapeHtml(c.name)}</div>
                <div class="t2"><span>${fmtUsd(value)}</span><span>· PR ${fmtUsd(c.cost)}</span></div>
              </div>
              <div class="fx-cell" style="color:${pnl >= 0 ? 'var(--ok)' : 'var(--bad)'}">${signed(pnl, fmtUsd)}<br><small style="color:var(--text-3)">${pct(pnlPct)}</small></div>
            </div>`;
          }).join('')}
          <div class="card-foot-row">
            <span>${state.cryptoPositions.filter(c => c.price > c.cost).length} actif(s) en gain · ${state.cryptoPositions.filter(c => c.price < c.cost).length} en perte</span>
            <button class="btn sm ghost" data-act="open-new-crypto">${ICONS.plus} Ajouter</button>
          </div>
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
    if (live.source === 'cache') return 'Derniers prix connus · actualisés ' + relativeAge(live.updatedAt);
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
      // Les derniers cours réels sont conservés pour le mode hors ligne.
      const prices = {};
      const changes = {};
      state.cryptoPositions.forEach(p => {
        const sym = String(p.sym || '').toUpperCase();
        if (typeof p.price === 'number') prices[sym] = p.price;
        if (typeof p.chg === 'number') changes[sym] = p.chg;
      });
      writeLiveCache('crypto', { prices, changes });
      saveState();
      render({ animate: false });
      if (!silent) toast(updated ? 'Prix mis à jour (CoinGecko)' : 'Aucun prix mis à jour');
      return true;
    } catch (e) {
      const message = (e && e.message) || 'Réseau indisponible';
      // Hors ligne : on réaffiche les derniers cours connus plutôt que le jeu
      // de démonstration.
      const restored = hydrateFromLiveCache('crypto');
      state.cryptoLive = {
        updatedAt: (state.cryptoLive || {}).updatedAt || null,
        source: restored ? 'cache' : ((state.cryptoLive || {}).source || 'seed'),
        error: message
      };
      saveState();
      render({ animate: false });
      if (!silent) toast('Actualisation impossible : ' + message);
      return false;
    }
  }

  // --- Météo (Open-Meteo) : API publique, sans clé ni compte ------------
  // Codes WMO traduits en français.
  const WMO = {
    0: 'Ensoleillé', 1: 'Peu nuageux', 2: 'Partiellement nuageux', 3: 'Couvert',
    45: 'Brouillard', 48: 'Brouillard givrant', 51: 'Bruine légère', 53: 'Bruine',
    55: 'Bruine dense', 56: 'Bruine verglaçante', 57: 'Bruine verglaçante forte',
    61: 'Pluie faible', 63: 'Pluie', 65: 'Pluie forte', 66: 'Pluie verglaçante',
    67: 'Pluie verglaçante forte', 71: 'Neige faible', 73: 'Neige', 75: 'Neige forte',
    77: 'Grains de neige', 80: 'Averses', 81: 'Averses modérées', 82: 'Averses violentes',
    85: 'Averses de neige', 86: 'Averses de neige fortes', 95: 'Orage', 96: 'Orage avec grêle',
    99: 'Orage violent avec grêle'
  };

  function weatherIcon(code) {
    if (code === 0) return ICONS.sun;
    if (code <= 3) return ICONS.cloud;
    if (code >= 51 && code <= 67) return ICONS.rain;
    if (code >= 71 && code <= 77) return ICONS.snow;
    if (code >= 80 && code <= 86) return ICONS.rain;
    if (code >= 95) return ICONS.storm;
    return ICONS.cloud;
  }

  function weatherLiveLabel() {
    const live = state.weather || {};
    if (live.error) return 'Météo indisponible · ' + live.error;
    if (!live.updatedAt) return 'Météo de démonstration';
    if (live.source === 'cache') return 'Dernière météo connue · actualisée ' + relativeAge(live.updatedAt);
    const mins = Math.max(0, Math.round((Date.now() - live.updatedAt) / 60000));
    if (mins < 1) return 'Météo en direct · actualisée à l\'instant';
    if (mins < 60) return 'Météo en direct · actualisée il y a ' + mins + ' min';
    return 'Météo en direct · actualisée il y a ' + Math.round(mins / 60) + ' h';
  }

  async function fetchLiveWeather(silent) {
    if (!state.settings.weatherLive) return false;
    if (typeof fetch !== 'function') return false;
    const metric = state.settings.units !== 'imperial';
    try {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + state.settings.lat +
        '&longitude=' + state.settings.lon +
        '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
        '&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1';
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const current = data.current || {};
      const daily = data.daily || {};
      const code = typeof current.weather_code === 'number' ? current.weather_code : 3;
      state.weather = {
        updatedAt: Date.now(),
        source: 'open-meteo',
        error: null,
        temp: Math.round(typeof current.temperature_2m === 'number' ? current.temperature_2m : state.weather.temp),
        feels: Math.round(typeof current.apparent_temperature === 'number' ? current.apparent_temperature : state.weather.feels),
        code: code,
        wind: Math.round(typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : state.weather.wind),
        min: Math.round((daily.temperature_2m_min && daily.temperature_2m_min[0]) || state.weather.min),
        max: Math.round((daily.temperature_2m_max && daily.temperature_2m_max[0]) || state.weather.max),
        desc: WMO[code] || 'Nuageux'
      };
      writeLiveCache('weather', {
        temp: state.weather.temp,
        feels: state.weather.feels,
        code: state.weather.code,
        wind: state.weather.wind,
        min: state.weather.min,
        max: state.weather.max,
        desc: state.weather.desc,
        city: state.settings.city
      });
      saveState();
      render({ animate: false });
      if (!silent) toast('Météo actualisée · ' + state.settings.city);
      return true;
    } catch (e) {
      const restored = hydrateFromLiveCache('weather');
      state.weather = Object.assign({}, state.weather, {
        error: (e && e.message) || 'Réseau indisponible',
        updatedAt: (state.weather || {}).updatedAt || null,
        source: restored ? 'cache' : (state.weather || {}).source
      });
      saveState();
      render({ animate: false });
      if (!silent) toast('Météo indisponible : ' + state.weather.error);
      return false;
    }
  }

  /** Recherche la latitude/longitude d'une ville (géocodage Open-Meteo). */
  async function lookupCity(name) {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(name) + '&count=1&language=fr&format=json';
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const hit = data && data.results && data.results[0];
    if (!hit) throw new Error('Ville introuvable');
    return { name: hit.name, lat: hit.latitude, lon: hit.longitude };
  }

  // --- Taux de change (frankfurter.app, données BCE) : sans clé -----------
  const FX_LABELS = { USD: 'Dollar américain', GBP: 'Livre sterling', JPY: 'Yen japonais', CHF: 'Franc suisse', CAD: 'Dollar canadien', AUD: 'Dollar australien' };

  function fxLiveLabel() {
    const live = state.fx || {};
    if (live.error) return 'Taux indisponibles · ' + live.error;
    if (!live.updatedAt) return 'Taux de démonstration';
    if (live.source === 'cache') return 'Derniers taux connus · actualisés ' + relativeAge(live.updatedAt);
    const mins = Math.max(0, Math.round((Date.now() - live.updatedAt) / 60000));
    if (mins < 1) return 'Taux en direct · actualisés à l\'instant';
    if (mins < 60) return 'Taux en direct · actualisés il y a ' + mins + ' min';
    return 'Taux en direct · actualisés il y a ' + Math.round(mins / 60) + ' h';
  }

  async function fetchLiveFx(silent) {
    if (!state.settings.fxLive) return false;
    if (typeof fetch !== 'function') return false;
    try {
      const base = state.settings.baseCurrency || 'EUR';
      const res = await fetch('https://api.frankfurter.app/latest?from=' + encodeURIComponent(base));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const rates = data && data.rates ? data.rates : null;
      if (!rates) throw new Error('Réponse inattendue');
      state.fx = { updatedAt: Date.now(), source: 'frankfurter', error: null, rates: Object.assign({}, rates) };
      writeLiveCache('fx', { base, rates: Object.assign({}, rates) });
      saveState();
      render({ animate: false });
      if (!silent) toast('Taux de change actualisés');
      return true;
    } catch (e) {
      const restored = hydrateFromLiveCache('fx');
      state.fx = Object.assign({}, state.fx, {
        error: (e && e.message) || 'Réseau indisponible',
        updatedAt: (state.fx || {}).updatedAt || null,
        source: restored ? 'cache' : (state.fx || {}).source
      });
      saveState();
      render({ animate: false });
      if (!silent) toast('Taux de change indisponibles : ' + state.fx.error);
      return false;
    }
  }

  // --- Minuteur de concentration (Pomodoro) ------------------------------
  function focusSecondsLeft() {
    const focus = state.focus || {};
    if (focus.running && focus.endsAt) {
      return Math.max(0, Math.round((focus.endsAt - Date.now()) / 1000));
    }
    return Math.max(0, Math.round(focus.remaining || 0));
  }

  function focusLabel() {
    const seconds = focusSecondsLeft();
    const min = Math.floor(seconds / 60);
    const sec = String(seconds % 60).padStart(2, '0');
    return min + ':' + sec;
  }

  function focusToggle() {
    const focus = state.focus || {};
    if (focus.running) {
      state.focus = Object.assign({}, focus, { running: false, remaining: focusSecondsLeft(), endsAt: null });
      toast('Minuteur en pause');
    } else {
      const remaining = focus.remaining > 0 ? focus.remaining : (state.settings.focusMinutes || 25) * 60;
      state.focus = Object.assign({}, focus, { running: true, remaining: remaining, endsAt: Date.now() + remaining * 1000 });
      toast('Minuteur lancé · ' + Math.round(remaining / 60) + ' min');
    }
    saveState();
    render({ animate: false });
  }

  function focusReset() {
    const total = (state.settings.focusMinutes || 25) * 60;
    state.focus = { running: false, remaining: total, total: total, endsAt: null, mode: 'focus' };
    saveState();
    render({ animate: false });
    toast('Minuteur réinitialisé');
  }

  function focusTick() {
    const focus = state.focus || {};
    if (!focus.running) return;
    if (focusSecondsLeft() <= 0) {
      state.focus = Object.assign({}, focus, { running: false, remaining: 0, endsAt: null });
      saveState();
      render({ animate: false });
      notify('Minuteur terminé', 'La session de concentration est finie.');
      toast('⏱ Session de concentration terminée');
      return;
    }
    const seconds = focusSecondsLeft();
    const node = document.getElementById('focus-clock');
    if (node) {
      const min = Math.floor(seconds / 60);
      const sec = String(seconds % 60).padStart(2, '0');
      node.textContent = min + ':' + sec;
    }
    const ring = document.getElementById('focus-ring');
    if (ring) {
      const total = Math.max(1, (state.focus.total || 1500));
      const ratio = Math.max(0, Math.min(1, seconds / total));
      ring.style.strokeDashoffset = String((1 - ratio) * 163);
    }
  }

  // --- Notifications du navigateur ---------------------------------------
  function notify(title, body) {
    if (!state.settings.notifications) return;
    if (typeof Notification === 'undefined') return;
    if (Notification.permission !== 'granted') return;
    try { new Notification(title, { body: body, icon: 'assets/icon.svg' }); } catch (e) { /* ignoré */ }
  }

  async function requestNotifications() {
    if (typeof Notification === 'undefined') {
      toast('Ce navigateur ne gère pas les notifications.');
      return false;
    }
    if (Notification.permission === 'granted') { state.settings.notifications = true; saveState(); render({ animate: false }); return true; }
    const permission = await Notification.requestPermission();
    const granted = permission === 'granted';
    state.settings.notifications = granted;
    saveState();
    render({ animate: false });
    toast(granted ? 'Notifications activées' : 'Notifications refusées');
    return granted;
  }

  /** Rappel des tâches du jour (déclenché au chargement). */
  function remindDueTasks() {
    if (!state.settings.notifications) return;
    const due = state.tasks.filter(t => t.status !== 'done' && (t.date === todayISO() || /Aujourd|aujourd/i.test(t.due || '')));
    if (!due.length) return;
    notify('Tâches du jour', due.length + ' tâche(s) à faire aujourd\'hui : ' + due.map(t => t.title).join(', '));
  }

  /**
   * Résumé quotidien : agenda du jour, échéances et météo.
   * Envoyé une seule fois par jour (la date du dernier digest est mémorisée).
   */
  function sendDailyDigest() {
    if (!state.settings.notifications) return;
    const today = todayISO();
    if (state.digestDate === today) return;
    state.digestDate = today;
    saveState();

    const evs = (state.events || []).filter(e => e && e.date === today);
    const tasks = state.tasks.filter(t => t.status !== 'done' && t.date === today);
    const lines = [];
    if (evs.length) lines.push(evs.map(e => (e.start ? e.start + ' ' : '') + e.title).join(' · '));
    if (tasks.length) lines.push(tasks.length + ' tâche(s) à rendre');
    const w = state.weather || {};
    if (w.temp !== undefined && w.desc) lines.push('Météo : ' + w.temp + '°C · ' + w.desc);
    if (!lines.length) return;
    notify('Votre journée · ' + new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
      lines.join(' — '));
  }

  /** Notification à l'approche d'un événement de l'agenda. */
  function scheduleAgendaReminders() {
    if (!state.settings.notifications) return;
    const today = todayISO();
    const soon = (state.events || []).filter(e => {
      if (!e || e.date !== today || !e.start) return false;
      const m = /^(\d{1,2}):(\d{2})$/.exec(e.start);
      if (!m) return false;
      const minutes = Number(m[1]) * 60 + Number(m[2]);
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      return minutes - nowMinutes >= 0 && minutes - nowMinutes <= 60;
    });
    soon.forEach(e => notify('À venir · ' + e.title, (e.start || '') + (e.place ? ' · ' + e.place : '')));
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

  // Session Pronote vivante : elle n'est jamais persistée (ni le mot de passe,
  // ni la session serveur) et disparaît à la fermeture de l'onglet.
  let pronoteClient = null;
  let pronoteAccount = null;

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
      // Les devoirs Pronote portent une date ISO : ils alimentent l'agenda.
      state.pronoteHomework = homework.map(h => Object.assign({}, h, {
        date: h.date || '',
        due: h.due || 'Bientôt'
      }));
      state.pronoteSchedule = schedule;
      // Les moyennes sont facultatives : un échec ne doit pas invalider la
      // connexion (certains établissements les masquent).
      try {
        const grades = await client.fetchGrades(account.session);
        if (grades && grades.subjects && grades.subjects.length) {
          state.pronoteGrades = grades.subjects.map(g => ({
            sub: g.sub,
            avg: g.avg === null ? 0 : g.avg,
            last: g.last || '—',
            coeff: g.coeff || 1,
            classAvg: g.classAvg,
            lastDate: g.lastDate
          }));
        }
      } catch (e) {
        // Moyennes indisponibles : la connexion reste valide.
      }
      pronoteClient = client;
      pronoteAccount = account;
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
      pronoteClient = null;
      pronoteAccount = null;
      state.pronote = Object.assign({}, state.pronote, { connected: false, error: message, step: '' });
      saveState();
      render({ animate: false });
      toast('Connexion Pronote impossible : ' + message);
      return false;
    }
  }

  // Synchronisation : réutilise la session serveur déjà ouverte (aucun mot de
  // passe n'est demandé ni conservé).
  async function refreshPronote() {
    if (!pronoteClient || !pronoteAccount) {
      toast('Aucune session Pronote ouverte · reconnectez-vous.');
      openModal('pronote');
      return;
    }
    state.pronote = Object.assign({}, state.pronote, { error: null, step: 'Synchronisation…' });
    render({ animate: false });
    try {
      const week = currentSchoolWeek();
      const homework = await pronoteClient.fetchHomework(pronoteAccount.session, week);
      const schedule = await pronoteClient.fetchTimetable(pronoteAccount.session, pronoteAccount.resource, week);
      // Les devoirs Pronote portent une date ISO : ils alimentent l'agenda.
      state.pronoteHomework = homework.map(h => Object.assign({}, h, {
        date: h.date || '',
        due: h.due || 'Bientôt'
      }));
      state.pronoteSchedule = schedule;
      try {
        const grades = await pronoteClient.fetchGrades(pronoteAccount.session);
        if (grades && grades.subjects && grades.subjects.length) {
          state.pronoteGrades = grades.subjects.map(g => ({
            sub: g.sub,
            avg: g.avg === null ? 0 : g.avg,
            last: g.last || '—',
            coeff: g.coeff || 1,
            classAvg: g.classAvg,
            lastDate: g.lastDate
          }));
        }
      } catch (e) {
        // Moyennes indisponibles : la synchronisation reste valide.
      }
      state.pronote = Object.assign({}, state.pronote, { updatedAt: Date.now(), error: null, step: '' });
      saveState();
      render({ animate: false });
      toast('Pronote synchronisé · ' + homework.length + ' devoir(s)');
    } catch (e) {
      const message = (e && e.message) || 'Synchronisation impossible';
      state.pronote = Object.assign({}, state.pronote, { error: message, step: '' });
      render({ animate: false });
      toast('Synchronisation Pronote impossible : ' + message);
    }
  }

  function disconnectPronote() {
    pronoteClient = null;
    pronoteAccount = null;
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

      <div class="grid row-2">
        <div class="card glass">
          <div class="card-head"><h2>Répartition des macronutriments</h2><span class="chip">${state.meals.length} entrées</span></div>
          <div class="donut-wrap">
            ${(() => {
              const kcalFrom = { p: macros.p * 4, c: macros.c * 4, f: macros.f * 9 };
              const totalKcal = kcalFrom.p + kcalFrom.c + kcalFrom.f;
              if (!totalKcal) return '<div class="empty">Aucune donnée</div>';
              const circ = 2 * Math.PI * 46;
              let off = 0;
              const parts = [
                { key: 'p', label: 'Protéines', kcal: kcalFrom.p, color: '#60A5FA' },
                { key: 'c', label: 'Glucides', kcal: kcalFrom.c, color: '#FBBF24' },
                { key: 'f', label: 'Lipides', kcal: kcalFrom.f, color: '#F472B6' }
              ];
              const segs = parts.map(part => {
                const len = (part.kcal / totalKcal) * circ;
                const seg = `<circle cx="65" cy="65" r="46" fill="none" stroke="${part.color}" stroke-width="16" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
                off += len;
                return seg;
              }).join('');
              return `<svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-label="Répartition des macronutriments">${segs}</svg>
                <div class="legend">${parts.map(part => `
                  <div class="li"><span class="sw" style="background:${part.color}"></span><span>${part.label}</span><span class="v">${Math.round((part.kcal / totalKcal) * 100)}%</span></div>`).join('')}</div>`;
            })()}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Conseil nutrition</h2><span class="chip">${escapeHtml(fmtNum(macros.rem))} kcal restantes</span></div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${(() => {
              const advice = [];
              const pGap = MACRO_TARGETS.p - macros.p;
              const cGap = MACRO_TARGETS.c - macros.c;
              const fGap = MACRO_TARGETS.f - macros.f;
              if (pGap > 20) advice.push({ t: 'Renforcer les protéines', d: 'Encore ' + pGap + ' g pour atteindre l’objectif : œufs, poisson, légumineuses ou Skyr.', c: '#60A5FA' });
              if (cGap > 30) advice.push({ t: 'Glucides à appointing', d: 'Il manque ' + cGap + ' g de glucides, énergie des entraînements et des révisions.', c: '#FBBF24' });
              if (fGap > 15) advice.push({ t: 'Lipides à surveiller', d: 'Il reste ' + fGap + ' g : privilégiez avocat, amandes ou olive.', c: '#F472B6' });
              if (pGap <= 20 && cGap <= 30 && fGap <= 15) advice.push({ t: 'Objectifs macro atteints', d: 'Les trois macronutriments sont proches des cibles du jour.', c: '#34D399' });
              if (state.waterGlasses < WATER_GOAL) advice.push({ t: 'Hydratation', d: 'Encore ' + (WATER_GOAL - state.waterGlasses) + ' verre(s) à boire (' + ((WATER_GOAL - state.waterGlasses) * WATER_ML) + ' ml).', c: '#38BDF8' });
              return advice.map(a => `
                <div class="rowitem">
                  <span class="agenda-dot" style="background:${a.c}"></span>
                  <div class="grow"><div class="t1">${escapeHtml(a.t)}</div><div class="t2" style="white-space:normal">${escapeHtml(a.d)}</div></div>
                </div>`).join('');
            })()}
          </div>
          <div class="card-foot-row">
            <span>Objectifs : ${MACRO_TARGETS.p} g protéines · ${MACRO_TARGETS.c} g glucides · ${MACRO_TARGETS.f} g lipides</span>
            <button class="btn sm ghost" data-act="open-settings">${ICONS.settings} Réglages</button>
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
          <div class="card-head">
            <h2>Moyennes par matière</h2>
            <div style="font-size:12px;color:var(--text-3);">${pronote.connected ? 'Données du compte' : 'Démonstration'} · Moyenne ${avg.toFixed(1)} / 20</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:11px;">
            ${state.pronoteGrades.map(g => `
              <div class="grade-bar">
                <span class="subject">${escapeHtml(g.sub)}<small>Dernière note : ${escapeHtml(g.last)} · Coeff. ${g.coeff}${g.classAvg !== null && g.classAvg !== undefined ? ' · Moyenne classe : ' + g.classAvg.toFixed(1) : ''}</small></span>
                ${meter(g.avg / 20, '#F472B6')}
                <span class="val">${g.avg.toFixed(1)} / 20</span>
              </div>`).join('')}
          </div>
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Vie scolaire & assiduité</h2><span class="badge ${pronote.connected ? '' : 'flat'}">${pronote.connected ? 'Statut irréprochable' : 'Données de démonstration'}</span></div>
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
    const routines = state.tasks.filter(t => t && t.repeat);
    let filtered = state.tasks;
    if (state.taskFilterPrio !== 'all') filtered = filtered.filter(t => t.prio === state.taskFilterPrio);
    if (state.taskFilterTag !== 'all') filtered = filtered.filter(t => t.tag === state.taskFilterTag);
    const tags = Array.from(new Set(state.tasks.map(t => t.tag))).sort();
    const todoList = filtered.filter(t => t.status === 'todo');
    const inProgList = filtered.filter(t => t.status === 'in_progress');
    const doneList = filtered.filter(t => t.status === 'done');
    const today = todayISO();
    const upcomingTasks = state.tasks
      .filter(t => t.status !== 'done' && t.date)
      .filter(t => {
        const d = parseISO(t.date);
        if (!d) return false;
        const delta = Math.round((d - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000);
        return delta >= 0 && delta <= 7;
      })
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .slice(0, 5);
    const lateTasks = state.tasks.filter(t => {
      if (t.status === 'done' || !t.date) return false;
      const d = parseISO(t.date);
      if (!d) return false;
      return d < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    });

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

      <div class="grid row-3">
        <div class="card glass">
          <div class="card-head"><h2>Productivité</h2><span class="chip">${state.tasks.length} tâches</span></div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;">
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:var(--ok);">${doneList.length}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Terminées</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:var(--accent);">${inProgList.length}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">En cours</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;color:var(--warn);">${todoList.length}</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">À faire</div></div>
            <div class="stat-box"><div style="font-size:21px;font-weight:700;">${state.tasks.length ? Math.round((doneList.length / state.tasks.length) * 100) : 0}%</div><div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">Taux de complétion</div></div>
          </div>
          <div class="card-title" style="margin:14px 0 8px;">Avancement par priorité</div>
          ${['high', 'medium', 'low'].map(p => {
            const all = state.tasks.filter(t => t.prio === p);
            const okCount = all.filter(t => t.status === 'done').length;
            const color = p === 'high' ? '#F87171' : p === 'medium' ? '#FBBF24' : '#60A5FA';
            return `<div class="bar-row" style="margin-bottom:8px;">
              <span class="name">${p === 'high' ? 'Haute' : p === 'medium' ? 'Moyenne' : 'Basse'}</span>
              ${meter(all.length ? okCount / all.length : 0, color)}
              <span class="val">${okCount}/${all.length}</span>
            </div>`;
          }).join('')}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Charge par catégorie</h2><span class="chip">${tags.length}</span></div>
          ${tags.length ? tags.slice(0, 6).map(t => {
            const all = state.tasks.filter(x => x.tag === t);
            const okCount = all.filter(x => x.status === 'done').length;
            const color = EVENT_COLORS[tags.indexOf(t) % EVENT_COLORS.length];
            return `<div class="rowitem">
              <span class="agenda-dot" style="background:${color}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(t)}</div>
                <div class="t2"><span>${okCount} / ${all.length} terminées</span></div>
              </div>
              <div class="fx-cell">${all.length ? Math.round((okCount / all.length) * 100) : 0}%</div>
            </div>`;
          }).join('') : '<div class="empty">Aucune catégorie</div>'}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Routines</h2><span class="chip">${routines.length}</span></div>
          ${routines.length ? routines.map(t => {
            const next = nextOccurrence(t.repeat, t.date || todayISO());
            return `<div class="rowitem">
              <div class="grow">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2">
                  <span class="repeat-badge">⟳ ${escapeHtml(repeatLabel(t.repeat))}</span>
                  <span>${t.status === 'done' ? 'Terminée' : 'À faire'} · ${escapeHtml(t.tag)}</span>
                </div>
              </div>
              <div class="fx-cell">${next ? escapeHtml(shortDayLabel(next)) : '—'}</div>
            </div>`;
          }).join('') : '<div class="empty">Aucune routine —_activez la répétition d’une tâche pour la faire tourner toute seule.</div>'}
        </div>

        <div class="card glass">
          <div class="card-head"><h2>Échéances (7 jours)</h2><span class="chip">${upcomingTasks.length}</span></div>
          ${upcomingTasks.length ? upcomingTasks.map(t => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:${t.prio === 'high' ? '#F87171' : t.prio === 'medium' ? '#FBBF24' : '#60A5FA'}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2"><span>${escapeHtml(shortDayLabel(t.date))}</span><span>· ${escapeHtml(t.tag)}</span></div>
              </div>
            </div>`).join('') : '<div class="empty">Aucune échéance sur 7 jours</div>'}
          <div class="card-foot-row">
            <span>${lateTasks.length} tâche${lateTasks.length > 1 ? 's' : ''} en retard</span>
            <a href="#/agenda" class="btn sm ghost">Agenda</a>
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
                <div class="t2"><span class="prio ${t.prio}">${t.prio.toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span>${t.repeat ? `<span class="repeat-badge" title="Tâche répétée">⟳ ${escapeHtml(repeatLabel(t.repeat))}</span>` : ''}<span>Échéance : ${escapeHtml(t.due)}</span></div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <button class="btn sm" data-act="cycle-task-status" data-id="${escapeHtml(t.id)}" title="Changer le statut">${statusLabel(t.status)}</button>
                <button class="icon-btn" data-act="edit-task" data-id="${escapeHtml(t.id)}" title="Modifier" aria-label="Modifier la tâche">${ICONS.edit}</button>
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
      <div class="kc-top"><span class="prio ${t.prio}">${t.prio.toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span>${t.repeat ? `<span class="repeat-badge" title="Tâche répétée">⟳ ${escapeHtml(repeatLabel(t.repeat))}</span>` : ''}</div>
      <div class="kc-title">${escapeHtml(t.title)}</div>
      <div class="kc-foot" style="margin-top:8px;">
        <span>${escapeHtml(t.due)}</span><span class="spacer"></span>
        <button class="btn sm ghost" style="padding:3px 7px;" data-act="cycle-task-status" data-id="${escapeHtml(t.id)}" title="Changer le statut">${statusLabel(t.status)}</button>
        <button class="icon-btn" style="width:26px;height:26px;" data-act="edit-task" data-id="${escapeHtml(t.id)}" title="Modifier" aria-label="Modifier la tâche">${ICONS.edit}</button>
        <button class="icon-btn" style="width:26px;height:26px;" data-act="del-task" data-id="${escapeHtml(t.id)}" title="Supprimer" aria-label="Supprimer la tâche">${ICONS.trash}</button>
      </div>
    </div>`;
  }

  // --- 8. NOTES (bloc-notes local) ---------------------------------------

  /** Notes filtrées par la recherche courante, épinglées en premier. */
  function filteredNotes() {
    const query = String(state.notesQuery || '').trim().toLowerCase();
    const list = (state.notes || []).filter(n => n && (n.title || n.body));
    const matching = query
      ? list.filter(n => (String(n.title) + ' ' + String(n.body)).toLowerCase().includes(query))
      : list;
    return matching.slice().sort((a, b) => {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }

  /** Extrait un aperçu textuel d'une note (premières lignes non vides). */
  function notePreview(body, max) {
    const lines = String(body || '').split('\n').map(l => l.trim()).filter(Boolean);
    const limit = max || 4;
    const shown = lines.slice(0, limit).join('\n');
    return lines.length > limit ? shown + '\n…' : shown;
  }

  /** Carte d'une note (utilisée par la vue et par le rechargement de la grille). */
  function noteCard(n) {
    return `<article class="note-card glass" data-id="${escapeHtml(n.id)}" style="--note-color:${escapeHtml(n.color || EVENT_COLORS[0])}">
        <header class="note-head">
          <h3 class="note-title">${escapeHtml(n.title || 'Sans titre')}</h3>
          ${n.pinned ? `<span class="note-pin" title="Épinglée" aria-label="Épinglée">${ICONS.pin}</span>` : ''}
        </header>
        <p class="note-body">${escapeHtml(notePreview(n.body))}</p>
        <footer class="note-foot">
          <span class="note-date">${escapeHtml(n.updatedAt || n.createdAt || '')}</span>
          <div class="note-actions">
            <button class="icon-btn" data-act="pin-note" data-id="${escapeHtml(n.id)}" title="${n.pinned ? 'Désépingler' : 'Épingler'}" aria-label="${n.pinned ? 'Désépingler' : 'Épingler'} la note">${n.pinned ? ICONS.pin : ICONS.unpin}</button>
            <button class="icon-btn" data-act="edit-note" data-id="${escapeHtml(n.id)}" title="Modifier" aria-label="Modifier la note">${ICONS.edit}</button>
            <button class="icon-btn" data-act="del-note" data-id="${escapeHtml(n.id)}" title="Supprimer" aria-label="Supprimer la note">${ICONS.trash}</button>
          </div>
        </footer>
      </article>`;
  }

  /** Contenu des deux grilles de notes (épinglées puis autres). */
  function notesGridHtml() {
    const notes = filteredNotes();
    const pinned = notes.filter(n => n.pinned);
    const others = notes.filter(n => !n.pinned);
    const pinnedBlock = pinned.length ? `
        <div class="card glass" style="margin-bottom:14px;">
          <div class="card-head"><h2>Épinglées</h2><span class="chip">${pinned.length}</span></div>
          <div class="note-grid">${pinned.map(noteCard).join('')}</div>
        </div>` : '';
    const othersBlock = `
        <div class="card glass">
          <div class="card-head"><h2>${pinned.length ? 'Autres notes' : 'Toutes les notes'}</h2><span class="chip">${others.length}</span></div>
          ${others.length
            ? `<div class="note-grid">${others.map(noteCard).join('')}</div>`
            : '<div class="empty">Aucune note pour l’instant — cliquez sur « Nouvelle note » pour commencer.</div>'}
        </div>`;
    return { pinnedBlock, othersBlock, total: notes.length };
  }

  /** Recharge la grille à la frappe, sans reconstruire toute la vue. */
  function refreshNotesGrid() {
    const pinnedHost = document.getElementById('notes-pinned-host');
    const othersHost = document.getElementById('notes-others-host');
    if (!pinnedHost || !othersHost) return;
    const { pinnedBlock, othersBlock, total } = notesGridHtml();
    pinnedHost.innerHTML = pinnedBlock;
    othersHost.innerHTML = othersBlock;
    const counter = document.getElementById('notes-count');
    if (counter) {
      const query = String(state.notesQuery || '').trim();
      counter.textContent = total + ' note' + (total > 1 ? 's' : '') +
        (query ? ' pour « ' + query + ' »' : '') + ' · tout reste dans ce navigateur';
    }
  }

  // --- Charges récurrentes -------------------------------------------------

  /**
   * Matérialise les charges récurrentes dont l'échéance est atteinte.
   *
   * Chaque gabarit produit une transaction réelle à sa date d'échéance, puis
   * passe à l'occurrence suivante. La création est idempotente : recharger
   * la page ne duplique pas les transactions déjà enregistrées.
   */
  function materializeRecurringTransactions(reference) {
    const today = todayISO();
    const created = [];
    (state.recurringTx || []).forEach(template => {
      if (!template || !template.repeat || !template.date) return;
      let guard = 0;
      while (template.date <= today && guard < 400) {
        const label = shortDayLabel(template.date);
        const already = (state.transactions || []).some(t =>
          t.label === template.label && t.date === label);
        if (!already) {
          const tx = {
            id: 'tx_rec_' + template.id + '_' + template.date,
            label: template.label,
            cat: template.cat || 'Divers',
            amt: Number(template.amt) || 0,
            date: label,
            status: 'Effectué',
            recurring: true
          };
          state.transactions.unshift(tx);
          created.push(tx);
          // Le solde du compte est impacté comme pour une saisie manuelle.
          const acc = (state.financeAccounts || [])[0];
          if (acc && typeof acc.bal === 'number') {
            acc.bal = Math.round((acc.bal + tx.amt) * 100) / 100;
          }
        }
        const next = advanceBy(template.repeat, template.date);
        if (!next) break;
        template.date = next;
        guard += 1;
      }
    });
    if (created.length) {
      saveState();
      render({ animate: false });
    }
    return created;
  }

  /** Somme mensuelle des charges récurrentes (les/journaliers sont ramenés au mois). */
  function recurringMonthlyTotal() {
    const perMonth = { daily: 30.44, weekdays: 21.75, weekly: 4.345, biweekly: 2.1725, monthly: 1, yearly: 1 / 12 };
    return (state.recurringTx || []).reduce((sum, t) => {
      const factor = perMonth[t.repeat] || 0;
      return sum + (Number(t.amt) || 0) * factor;
    }, 0);
  }

  function renderNotes() {
    const query = state.notesQuery || '';
    const { pinnedBlock, othersBlock } = notesGridHtml();
    return `
      <div class="card glass" style="margin-bottom:14px;">
        <div class="card-head" style="margin-bottom:14px;">
          <div>
            <h2>Notes</h2>
            <div id="notes-count" style="font-size:12.5px;color:var(--text-3);margin-top:2px;">${filteredNotes().length} note${filteredNotes().length > 1 ? 's' : ''}${query ? ` pour « ${escapeHtml(query)} »` : ''} · tout reste dans ce navigateur</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input class="input" id="notes-search" type="search" placeholder="Rechercher dans les notes…" value="${escapeHtml(query)}" aria-label="Rechercher dans les notes" style="min-width:200px">
            <button class="btn ghost" data-act="export-notes-md" type="button">${ICONS.download} Markdown</button>
            <button class="btn primary" data-act="open-new-note" type="button">${ICONS.plus} Nouvelle note</button>
          </div>
        </div>
      </div>

      <div id="notes-pinned-host">${pinnedBlock}</div>
      <div id="notes-others-host">${othersBlock}</div>
    `;
  }

  // --- 7. AGENDA (calendrier mensuel) ------------------------------------
  let agendaCursor = (() => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() }; })();
  let agendaSelected = todayISO();

  function agendaEventsByDate() {
    const map = {};
    (state.events || []).forEach(ev => {
      if (!ev || !ev.date) return;
      (map[ev.date] = map[ev.date] || []).push(ev);
    });
    Object.keys(map).forEach(k => map[k].sort((a, b) => String(a.start || '').localeCompare(String(b.start || ''))));
    return map;
  }

  function agendaTasksByDate() {
    const map = {};
    (state.tasks || []).forEach(t => {
      if (!t || !t.date) return;
      (map[t.date] = map[t.date] || []).push(t);
    });
    return map;
  }

  function agendaHomeworkByDate() {
    const map = {};
    (state.pronoteHomework || []).forEach(h => {
      if (!h || !h.date) return;
      (map[h.date] = map[h.date] || []).push(h);
    });
    return map;
  }

  /** Grille de 42 cases (6 semaines) alignée sur le lundi. */
  function agendaMatrix() {
    const first = new Date(agendaCursor.y, agendaCursor.m, 1);
    const offset = (first.getDay() + 6) % 7;   // 0 = lundi
    const start = addDays(first, -offset);
    const cells = [];
    for (let i = 0; i < 42; i++) cells.push(addDays(start, i));
    return cells;
  }

  function agendaMonthLabel() {
    return capitalize(new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })
      .format(new Date(agendaCursor.y, agendaCursor.m, 1)));
  }

  function renderAgenda() {
    const events = agendaEventsByDate();
    const tasks = agendaTasksByDate();
    const homework = agendaHomeworkByDate();
    const cells = agendaMatrix();
    const today = todayISO();
    const monthEvents = (state.events || []).filter(e => e && e.date && parseISO(e.date) &&
      parseISO(e.date).getMonth() === agendaCursor.m && parseISO(e.date).getFullYear() === agendaCursor.y);

    const dayEvents = events[agendaSelected] || [];
    const dayTasks = tasks[agendaSelected] || [];
    const dayHomework = homework[agendaSelected] || [];

    // Prochains rendez-vous (7 jours).
    const upcoming = [];
    for (let i = 0; i < 8; i++) {
      const iso = isoDate(addDays(new Date(), i));
      (events[iso] || []).forEach(ev => upcoming.push({ ...ev, date: iso }));
    }
    upcoming.sort((a, b) => (a.date + String(a.start || '')).localeCompare(b.date + String(b.start || '')));

    return `
      <div class="card glass">
        <div class="card-head" style="margin-bottom:14px;">
          <div>
            <h2>Agenda & Calendrier</h2>
            <div style="font-size:12.5px;color:var(--text-3);margin-top:2px;">${monthEvents.length} événement${monthEvents.length > 1 ? 's' : ''} en ${escapeHtml(agendaMonthLabel())} · ${state.events.length} au total</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            <button class="btn sm ghost" data-act="agenda-prev" aria-label="Mois précédent">‹</button>
            <button class="btn sm" data-act="agenda-today">Aujourd'hui</button>
            <button class="btn sm ghost" data-act="agenda-next" aria-label="Mois suivant">›</button>
            <button class="btn sm ghost" data-act="export-ics">${ICONS.download} .ics</button>
            <button class="btn sm primary" data-act="agenda-new">${ICONS.plus} Événement</button>
          </div>
        </div>
        <div class="agenda-month">${escapeHtml(agendaMonthLabel())}</div>
      </div>

      <div class="grid row-2">
        <div class="card glass">
          <div class="cal-grid" role="grid" aria-label="Calendrier mensuel">
            ${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="cal-head" role="columnheader">${d}</div>`).join('')}
            ${cells.map(d => {
              const iso = isoDate(d);
              const evs = events[iso] || [];
              const nTasks = (tasks[iso] || []).filter(t => t.status !== 'done').length;
              const outside = d.getMonth() !== agendaCursor.m;
              const cls = ['cal-cell'];
              if (outside) cls.push('out');
              if (iso === today) cls.push('today');
              if (iso === agendaSelected) cls.push('sel');
              if (evs.length) cls.push('has-events');
              const dots = evs.slice(0, 3).map(ev => `<i style="background:${escapeHtml(ev.color || EVENT_COLORS[0])}"></i>`).join('');
              return `<button class="${cls.join(' ')}" data-act="agenda-select" data-date="${iso}" role="gridcell"
                aria-label="${escapeHtml(dayLabel(iso))}${evs.length ? ' — ' + evs.length + ' événement(s)' : ''}">
                <span class="cal-num">${d.getDate()}</span>
                <span class="cal-dots">${dots}</span>
                ${nTasks ? `<span class="cal-tasks">${nTasks}</span>` : ''}
              </button>`;
            }).join('')}
          </div>
          <div class="card-foot-row">
            <span>Les tâches à échéance et les devoirs Pronote sont fusionnés dans le calendrier.</span>
            <button class="btn sm ghost" data-act="open-new-task">${ICONS.plus} Tâche</button>
          </div>
        </div>

        <div class="card glass">
          <div class="card-head">
            <h2>${escapeHtml(dayLabel(agendaSelected))}</h2>
            <button class="btn sm primary" data-act="agenda-new">${ICONS.plus} Ajouter</button>
          </div>
          ${dayEvents.length ? dayEvents.map(ev => `
            <div class="rowitem">
              <span class="agenda-dot" style="background:${escapeHtml(ev.color || EVENT_COLORS[0])}"></span>
              <div class="grow">
                <div class="t1">${escapeHtml(ev.title)}</div>
                <div class="t2">
                  <span>${escapeHtml(String(ev.start || ''))}${ev.end ? ' – ' + escapeHtml(String(ev.end)) : ''}</span>
                  ${ev.place ? `<span>· ${escapeHtml(ev.place)}</span>` : ''}
                </div>
                ${ev.note ? `<div class="t2" style="color:var(--text-3);">${escapeHtml(ev.note)}</div>` : ''}
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <button class="icon-btn" data-act="edit-event" data-id="${escapeHtml(ev.id)}" title="Modifier" aria-label="Modifier l'événement">${ICONS.edit}</button>
                <button class="icon-btn" data-act="del-event" data-id="${escapeHtml(ev.id)}" title="Supprimer" aria-label="Supprimer l'événement">${ICONS.trash}</button>
              </div>
            </div>`).join('') : '<div class="empty">Aucun événement programmé ce jour-là.</div>'}

          ${dayTasks.length ? `<div class="card-title" style="margin-top:14px;">Tâches à rendre</div>` + dayTasks.map(t => `
            <div class="rowitem">
              <button class="check ${t.status === 'done' ? 'on' : ''}" data-act="toggle-task" data-id="${escapeHtml(t.id)}" aria-label="Marquer la tâche">${ICONS.check}</button>
              <div class="grow ${t.status === 'done' ? 'done' : ''}">
                <div class="t1">${escapeHtml(t.title)}</div>
                <div class="t2"><span class="prio ${t.prio}">${String(t.prio).toUpperCase()}</span><span class="tag">${escapeHtml(t.tag)}</span></div>
              </div>
            </div>`).join('') : ''}

          ${dayHomework.length ? `<div class="card-title" style="margin-top:14px;">Devoirs Pronote</div>` + dayHomework.map(h => `
            <div class="rowitem">
              <button class="check ${h.done ? 'on' : ''}" data-act="toggle-hw" data-id="${escapeHtml(h.id)}" aria-label="Marquer le devoir">${ICONS.check}</button>
              <div class="grow ${h.done ? 'done' : ''}">
                <div class="t1">${escapeHtml(h.title)}</div>
                <div class="t2"><span class="tag" style="color:var(--c-pronote)">${escapeHtml(h.sub)}</span></div>
              </div>
            </div>`).join('') : ''}
        </div>
      </div>

      <div class="card glass">
        <div class="card-head"><h2>Prochains rendez-vous (7 jours)</h2><span class="chip">${upcoming.length}</span></div>
        ${upcoming.length ? upcoming.map(ev => `
          <div class="rowitem">
            <span class="agenda-dot" style="background:${escapeHtml(ev.color || EVENT_COLORS[0])}"></span>
            <div class="grow">
              <div class="t1">${escapeHtml(ev.title)}</div>
              <div class="t2"><span>${escapeHtml(shortDayLabel(ev.date))}</span><span>· ${escapeHtml(String(ev.start || ''))}</span>${ev.place ? `<span>· ${escapeHtml(ev.place)}</span>` : ''}</div>
            </div>
            <button class="btn sm ghost" data-act="agenda-select" data-date="${escapeHtml(ev.date)}">Voir</button>
          </div>`).join('') : '<div class="empty">Aucun rendez-vous à venir.</div>'}
      </div>
    `;
  }

  /** Analyse un fichier .ics et retourne la liste des événements. */
  function parseICS(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    const events = [];
    let current = null;
    const unescapeICS = v => String(v || '').replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
    const parseStamp = value => {
      const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})?)?/.exec(String(value || ''));
      if (!m) return null;
      return {
        date: m[1] + '-' + m[2] + '-' + m[3],
        time: m[4] ? (m[4] + ':' + (m[5] || '00')) : ''
      };
    };
    for (const raw of lines) {
      const line = raw.trim();
      if (line === 'BEGIN:VEVENT') { current = {}; continue; }
      if (line === 'END:VEVENT') {
        if (current && current.title && current.date) {
          events.push({
            id: 'ev_ics_' + Math.random().toString(36).slice(2, 9),
            title: current.title,
            date: current.date,
            start: current.start || '',
            end: current.end || '',
            place: current.place || '',
            note: current.note || '',
            color: current.color || EVENT_COLORS[0]
          });
        }
        current = null;
        continue;
      }
      if (!current) continue;
      const idx = line.indexOf(':');
      if (idx < 0) continue;
      const key = line.slice(0, idx).split(';')[0].toUpperCase();
      const value = line.slice(idx + 1);
      if (key === 'SUMMARY') current.title = unescapeICS(value);
      else if (key === 'LOCATION') current.place = unescapeICS(value);
      else if (key === 'DESCRIPTION') current.note = unescapeICS(value);
      else if (key === 'DTSTART') {
        const s = parseStamp(value);
        if (s) { current.date = s.date; current.start = s.time; }
      } else if (key === 'DTEND') {
        const s = parseStamp(value);
        if (s && s.time) current.end = s.time;
      }
    }
    return events;
  }

  /** Import d'un calendrier .ics : les événements sont fusionnés. */
  function importCalendarICS(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseICS(String(reader.result));
        if (!imported.length) { toast('Aucun événement exploitable dans ce fichier'); return; }
        const existing = new Set((state.events || []).map(e => e.title + '|' + e.date));
        let added = 0;
        imported.forEach(ev => {
          if (existing.has(ev.title + '|' + ev.date)) return;
          state.events = state.events || [];
          state.events.push(ev);
          added++;
        });
        saveState();
        closeModal();
        render({ animate: false });
        toast(added ? added + ' événement(s) importé(s)' : 'Tous les événements étaient déjà présents');
      } catch (e) {
        toast('Fichier .ics illisible');
      }
    };
    reader.readAsText(file);
  }

  /** Export CSV d'un tableau de données (compatible tableur / tableur FR). */
  function exportCSV(filename, headers, rows) {
    const cell = v => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [headers.map(cell).join(';')].concat(rows.map(r => r.map(cell).join(';')));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Export CSV généré');
  }

  function exportTransactionsCSV() {
    exportCSV('transactions-' + todayISO() + '.csv',
      ['Date', 'Description', 'Catégorie', 'Montant', 'Statut'],
      state.transactions.map(t => [t.date, t.label, t.cat, t.amt, t.status]));
  }

  function exportTasksCSV() {
    exportCSV('taches-' + todayISO() + '.csv',
      ['Titre', 'Priorité', 'Catégorie', 'Échéance', 'Date', 'Statut'],
      state.tasks.map(t => [t.title, t.prio, t.tag, t.due, t.date || '', t.status]));
  }

  // --- Import CSV : lecture des exports maison et des fichiers de tableur ---

  /**
   * Découpe un texte CSV en lignes et en champs.
   *
   * Gère le BOM, les guillemets (avec doubles guillemets d'échappement), les
   * fins de ligne CRLF et détecte le séparateur (`;`, `,` ou tabulation) sur
   * la première ligne — les tableurs français exportent en `;`, les autres en
   * `,`.
   */
  function parseCSV(text) {
    const raw = String(text || '').replace(/^﻿/, '');
    if (!raw.trim()) return [];

    const firstLine = raw.split(/\r?\n/)[0] || '';
    const counts = { ';': 0, ',': 0, '\t': 0 };
    let quoted = false;
    for (const ch of firstLine) {
      if (ch === '"') quoted = !quoted;
      else if (!quoted && Object.prototype.hasOwnProperty.call(counts, ch)) counts[ch] += 1;
    }
    const delimiter = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || ';';

    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw[i];
      if (inQuotes) {
        if (ch === '"') {
          if (raw[i + 1] === '"') { field += '"'; i += 1; }
          else inQuotes = false;
        } else field += ch;
        continue;
      }
      if (ch === '"') { inQuotes = true; continue; }
      if (ch === delimiter) { row.push(field); field = ''; continue; }
      if (ch === '\r') continue;
      if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; continue; }
      field += ch;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    // Les lignes entièrement vides ne portent aucune information.
    return rows.filter(r => r.some(c => String(c).trim() !== ''));
  }

  /** Retire les diacritiques : « Catégorie » et « Categorie » sont équivalents. */
  function stripAccents(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  /** Transforme une matrice CSV en objets indexés par en-tête normalisé. */
  function csvToObjects(rows) {
    if (!rows || !rows.length) return [];
    const normalizeKey = k => stripAccents(k).trim().toLowerCase().replace(/[\s_\-.]/g, '');
    const headers = rows[0].map(normalizeKey);
    return rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => {
        if (!h) return;
        obj[h] = String(row[i] === undefined ? '' : row[i]).trim();
      });
      return obj;
    });
  }

  /** Retrouve la valeur d'une colonne parmi plusieurs alias possibles. */
  function csvValue(obj, aliases) {
    const keys = Object.keys(obj || {});
    for (const alias of aliases) {
      const wanted = stripAccents(alias).toLowerCase().replace(/[\s_\-.]/g, '');
      const found = keys.find(k => k === wanted);
      if (found !== undefined && String(obj[found]).trim() !== '') return String(obj[found]).trim();
    }
    return '';
  }

  /**
   * Lit un montant quel que soit son format : « -64,80 », « 1 234,56 € »,
   * « 12.5 », « −42 ». La virgule est traitée comme séparateur décimal si elle
   * apparaît après le dernier point (convention française).
   */
  function parseAmount(value) {
    let s = String(value === null || value === undefined ? '' : value).trim();
    if (!s) return NaN;
    s = s.replace(/−/g, '-').replace(/[^\d,.\-+]/g, '');
    if (!s || !/[0-9]/.test(s)) return NaN;
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > lastDot) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  /** Normalise une priorité (français ou anglais). */
  function normalizePriority(value) {
    const raw = String(value || '').trim().toLowerCase();
    if (/haute?|élevée?|elevee?|high|urgente?/.test(raw)) return 'high';
    if (/basse?|faible|low/.test(raw)) return 'low';
    if (/moyenne?|medium|moyen/.test(raw)) return 'medium';
    return 'medium';
  }

  /** Normalise un statut de tâche (français ou anglais). */
  function normalizeTaskStatus(value) {
    const raw = String(value || '').trim().toLowerCase();
    if (/termin|fait|done|completed|completed|achevé|acheve/.test(raw)) return 'done';
    if (/cours|en cours|in_progress|in progress|progress/.test(raw)) return 'in_progress';
    return 'todo';
  }

  /**
   * Importe des transactions depuis un CSV (export du tableau de bord ou
   * fichier issu d'un tableur). Les lignes en double sont ignorées afin que
   * réimporter le même fichier ne crée pas de doublons.
   */
  function importTransactionsCSV(text) {
    const rows = csvToObjects(parseCSV(text));
    if (!rows.length) return { added: 0, skipped: 0, errors: ['Fichier vide ou sans en-tête lisible.'] };

    const added = [];
    const errors = [];
    let skipped = 0;
    rows.forEach((row, index) => {
      const line = index + 2;
      const label = csvValue(row, ['description', 'libelle', 'label', 'nom', 'intitule']);
      const rawAmount = csvValue(row, ['montant', 'amount', 'amt', 'valeur']);
      const amt = parseAmount(rawAmount);
      if (!label && Number.isNaN(amt)) { skipped += 1; return; }
      if (Number.isNaN(amt)) {
        errors.push(`Ligne ${line} : montant illisible (« ${rawAmount} »).`);
        return;
      }
      const date = csvValue(row, ['date', 'jour', 'datedeloperation', 'datedoperation']);
      const cat = csvValue(row, ['categorie', 'category', 'cat', 'type']) || 'Divers';
      const status = csvValue(row, ['statut', 'status']) || 'Effectué';
      const duplicate = (state.transactions || []).some(t =>
        String(t.label).trim() === label && Math.abs(Number(t.amt) - amt) < 0.005 && (!date || String(t.date) === date)
      );
      if (duplicate) { skipped += 1; return; }
      added.push({
        id: 'tx_imp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        label: label || 'Sans libellé',
        date: date || getShortDateLabel(),
        cat,
        amt,
        status
      });
    });

    state.transactions = (added || []).concat(state.transactions || []);
    return { added: added.length, skipped, errors };
  }

  /**
   * Importe des tâches depuis un CSV. La colonne « Date » est prioritaire ;
   * à défaut, l'échéance est interprétée en langage naturel.
   */
  function importTasksCSV(text) {
    const rows = csvToObjects(parseCSV(text));
    if (!rows.length) return { added: 0, skipped: 0, errors: ['Fichier vide ou sans en-tête lisible.'] };

    const added = [];
    const errors = [];
    let skipped = 0;
    rows.forEach((row, index) => {
      const line = index + 2;
      const title = csvValue(row, ['titre', 'title', 'tache', 'nom', 'intitule']);
      if (!title) { skipped += 1; return; }
      const rawDate = csvValue(row, ['date', 'datedue', 'dateexacte', 'datedeecheance']);
      const rawDue = csvValue(row, ['echeance', 'due', 'echeancier']);
      const date = (rawDate && parseISO(rawDate) ? rawDate : '') || parseNaturalDate(rawDate) || parseNaturalDate(rawDue) || todayISO();
      const due = rawDue || naturalDueLabel(date);
      const duplicate = (state.tasks || []).some(t => t.title === title && String(t.date) === date);
      if (duplicate) { skipped += 1; return; }
      added.push({
        id: 't_imp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        title,
        prio: normalizePriority(csvValue(row, ['priorite', 'priority', 'prio'])),
        tag: csvValue(row, ['categorie', 'category', 'tag', 'etiquette']) || 'Général',
        due,
        date,
        status: normalizeTaskStatus(csvValue(row, ['statut', 'status', 'etat'])),
        createdAt: new Date().toLocaleDateString('fr-FR')
      });
    });

    state.tasks = (added || []).concat(state.tasks || []);
    return { added: added.length, skipped, errors };
  }

  /** Lit un fichier CSV et l'importe (transactions ou tâches). */
  function importCSVFile(file, kind) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      let result;
      try {
        result = kind === 'tasks' ? importTasksCSV(text) : importTransactionsCSV(text);
      } catch (e) {
        toast('Fichier CSV illisible : ' + ((e && e.message) || 'erreur'));
        return;
      }
      saveState();
      closeModal();
      render({ animate: false });
      const parts = [];
      if (result.added) parts.push(result.added + (kind === 'tasks' ? ' tâche(s)' : ' transaction(s)') + ' importée(s)');
      if (result.skipped) parts.push(result.skipped + ' doublon(s) ignoré(s)');
      if (result.errors && result.errors.length) parts.push(result.errors.length + ' ligne(s) en erreur');
      toast(parts.length ? parts.join(' · ') : 'Aucune ligne importable dans ce fichier');
    };
    reader.readAsText(file);
  }

  /** Construit le contenu Markdown de toutes les notes (export portable). */
  function buildNotesMarkdown() {
    const notes = (state.notes || []).filter(n => n && (n.title || n.body));
    const lines = ['# Notes — Dashboard Liquid Glass', '', '_Exporté le ' + new Date().toLocaleDateString('fr-FR') + '_', ''];
    if (!notes.length) {
      lines.push('_Aucune note._');
      return lines.join('\n');
    }
    const pinned = notes.filter(n => n.pinned);
    const others = notes.filter(n => !n.pinned);
    const section = (title, list) => {
      if (!list.length) return;
      lines.push('## ' + title, '');
      list.forEach(n => {
        lines.push('### ' + (n.title || 'Sans titre'));
        const meta = [];
        if (n.updatedAt || n.createdAt) meta.push('Modifiée : ' + (n.updatedAt || n.createdAt));
        if (n.pinned) meta.push('épinglée');
        if (meta.length) lines.push('_' + meta.join(' · ') + '_', '');
        if (n.body) lines.push(n.body, '');
      });
    };
    section('Épinglées', pinned);
    section('Notes', others);
    return lines.join('\n');
  }

  /** Export des notes au format Markdown (téléchargé par le navigateur). */
  function exportNotesMarkdown() {
    const blob = new Blob([buildNotesMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'notes-dashboard-' + todayISO() + '.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Notes exportées (.md)');
  }

  /** Construit le contenu iCalendar (.ics) à partir des événements. */
  function buildICS() {
    const pad = n => String(n).padStart(2, '0');
    const stamp = (iso, hhmm) => {
      const d = parseISO(iso);
      if (!d) return '';
      const parts = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '')) || [null, '09', '00'];
      return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(parts[1]) + pad(parts[2]) + '00';
    };
    const esc = v => String(v || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const now = new Date();
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dashboard Liquid Glass//Agenda//FR',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:Dashboard Liquid Glass'
    ];
    (state.events || []).forEach(ev => {
      if (!ev || !ev.date) return;
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + ev.id + '@dashboard');
      lines.push('DTSTAMP:' + stamp(isoDate(now), '12:00'));
      lines.push('DTSTART:' + stamp(ev.date, ev.start));
      if (ev.end) lines.push('DTEND:' + stamp(ev.date, ev.end));
      lines.push('SUMMARY:' + esc(ev.title));
      if (ev.place) lines.push('LOCATION:' + esc(ev.place));
      if (ev.note) lines.push('DESCRIPTION:' + esc(ev.note));
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  /** Export du calendrier au format iCalendar (.ics). */
  function exportCalendarICS() {
    const blob = new Blob([buildICS()], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agenda-dashboard-' + todayISO() + '.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Calendrier exporté (.ics)');
  }

  // --- Router & Page Controller ---
  const views = { overview: renderOverview, finance: renderFinance, crypto: renderCrypto, calories: renderCalories, pronote: renderPronote, tasks: renderTasks, agenda: renderAgenda, notes: renderNotes };
  let currentView = null;

  function getCurrentView() {
    const hash = (location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (hash === '' || hash === 'home') return 'overview';
    return views[hash] ? hash : 'overview';
  }

  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Rendu de la vue.
   *
   * Le focus de l'utilisateur est conservé d'un rendu à l'autre : une
   * actualisation des cours ou de la météo ne doit pas le renvoyer au début
   * de la page.
   */
  function render(opts = {}) {
    const current = getCurrentView();
    const root = document.getElementById('view-root');
    if (!root) return;
    const viewChanged = current !== currentView;
    currentView = current;

    const mount = () => {
      // Le focus est mémorisé avant le re-rendu : une actualisation des cours
      // ou de la météo ne doit pas faire perdre la place de l'utilisateur au
      // clavier. La vue étant reconstruite, on restaure le focus sur
      // l'élément équivalent du nouveau HTML.
      const focused = document.activeElement;
      const focusKey = focusKeyOf(focused);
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

      // Le focus est restauré APRÈS l'animation : GSAP déplace brièvement les
      // cartes pour mesurer leur transformation, ce qui fait sortir le nœud
      // focalisé du document (le focus est alors perdu). Si l'élément
      // focalisé a été détruit par le re-rendu, on rend le focus à son
      // équivalent dans le nouveau HTML.
      if (focusKey && focused && document.activeElement !== focused) {
        const target = document.contains(focused) ? focused : findByFocusKey(focusKey);
        if (target) {
          try { target.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
        }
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
  /**
   * Message temporaire.
   *
   * `action` est facultatif : `{ label, onClick }` ajoute un bouton (c'est
   * ainsi que se fait l'annulation d'une suppression). Le message reste alors
   * affiché plus longtemps pour laisser le temps de l'action.
   */
  function toast(msg, action) {
    const wrap = document.getElementById('toasts');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast';
    if (action && action.label) {
      t.classList.add('toast-actionable');
      t.innerHTML = `${ICONS.check} <span>${escapeHtml(msg)}</span> <button class="toast-action" type="button">${escapeHtml(action.label)}</button>`;
      const btn = t.querySelector('.toast-action');
      btn.addEventListener('click', () => {
        t.remove();
        if (typeof action.onClick === 'function') action.onClick();
      });
    } else {
      t.innerHTML = `${ICONS.check} <span>${escapeHtml(msg)}</span>`;
    }
    wrap.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(10px)';
      t.style.transition = 'all 0.25s ease';
      setTimeout(() => t.remove(), 250);
    }, action && action.label ? 6500 : 2400);
  }

  /**
   * Annulation d'une suppression : le message propose de remettre l'élément
   * en place tant qu'il est encore en mémoire.
   */
  function undoToast(message, restore) {
    toast(message, {
      label: 'Annuler',
      onClick: () => {
        if (typeof restore === 'function') {
          restore();
          toast('Suppression annulée');
        }
      }
    });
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
            const wasDone = t.status === 'done';
            t.status = targetCol;
            if (targetCol === 'done' && !wasDone) completeTask(t);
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
        if (t.status === 'done') {
          t.status = 'todo';
          saveState(); render({ animate: false });
          toast('Tâche rouverte');
        } else {
          const spawned = completeTask(t);
          saveState(); render({ animate: false });
          toast(spawned
            ? 'Tâche terminée · prochaine occurrence le ' + shortDayLabel(spawned.date)
            : 'Tâche marquée comme terminée !');
        }
      }
      return;
    }
    b = act('cycle-task-status');
    if (b) {
      const cycling = state.tasks.find(x => x.id === b.dataset.id);
      if (cycling) {
        const before = cycling.status;
        cycling.status = cycling.status === 'todo' ? 'in_progress' : cycling.status === 'in_progress' ? 'done' : 'todo';
        if (cycling.status === 'done' && before !== 'done') completeTask(cycling);
        saveState(); render({ animate: false });
        toast(`Statut : ${statusLabel(cycling.status)}`);
      }
      return;
    }
    b = act('del-task');
    if (b) {
      const removed = state.tasks.find(x => x.id === b.dataset.id);
      state.tasks = state.tasks.filter(x => x.id !== b.dataset.id);
      saveState(); render({ animate: false });
      undoToast('Tâche supprimée', () => {
        if (!removed || state.tasks.some(x => x.id === removed.id)) return;
        state.tasks.unshift(removed);
        saveState(); render({ animate: false });
      });
      return;
    }
    b = act('toggle-hw');
    if (b) {
      const h = state.pronoteHomework.find(x => x.id === b.dataset.id);
      if (h) {
        const next = !h.done;
        h.done = next;
        saveState(); render({ animate: false });
        toast(next ? 'Devoir validé !' : 'Devoir remis à faire');
        // Si la session Pronote est ouverte, la modification est renvoyée
        // au serveur (fonction « SaisieTAFFaitEleve »).
        if (pronoteClient && pronoteAccount && h.pronoteId !== null && h.pronoteId !== undefined) {
          pronoteClient.setHomeworkDone(pronoteAccount.session, h.pronoteId, next)
            .then(() => toast('Devoir synchronisé avec Pronote'))
            .catch(err => toast('Synchronisation Pronote impossible : ' + ((err && err.message) || 'erreur')));
        }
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
      const removed = state.meals.find(x => x.id === b.dataset.id);
      state.meals = state.meals.filter(x => x.id !== b.dataset.id);
      saveState(); render({ animate: false });
      undoToast('Aliment retiré du journal', () => {
        if (!removed || state.meals.some(x => x.id === removed.id)) return;
        state.meals.unshift(removed);
        saveState(); render({ animate: false });
      });
      return;
    }
    b = act('alert-crypto');
    if (b) { toast(`Alerte programmée sur ${b.dataset.sym} (+/- 5%)`); return; }
    b = act('refresh-crypto');
    if (b) { fetchLiveCrypto(false); return; }
    b = act('edit-task');
    if (b) { openModal('task', { id: b.dataset.id }); return; }
    b = act('open-settings');
    if (b) { openModal('settings'); return; }
    b = act('refresh-weather');
    if (b) { fetchLiveWeather(false); return; }
    b = act('refresh-fx');
    if (b) { fetchLiveFx(false); return; }
    b = act('focus-toggle');
    if (b) { focusToggle(); return; }
    b = act('focus-reset');
    if (b) { focusReset(); return; }
    b = act('settings-city');
    if (b) { searchCity(); return; }
    b = act('export-data');
    if (b) { exportData(); return; }
    b = act('import-data');
    if (b) { const input = document.getElementById('import-file'); if (input) input.click(); return; }
    b = act('reset-data');
    if (b) { resetData(); return; }
    b = act('open-pronote-connect');
    if (b) { openModal('pronote'); return; }
    b = act('pronote-refresh');
    if (b) { refreshPronote(); return; }
    b = act('pronote-disconnect');
    if (b) { disconnectPronote(); return; }
    b = act('agenda-select');
    if (b) {
      agendaSelected = b.dataset.date || todayISO();
      const parsed = parseISO(agendaSelected);
      if (parsed) agendaCursor = { y: parsed.getFullYear(), m: parsed.getMonth() };
      render({ animate: false });
      return;
    }
    b = act('agenda-prev');
    if (b) {
      agendaCursor = { y: agendaCursor.y, m: agendaCursor.m - 1 };
      if (agendaCursor.m < 0) { agendaCursor.m = 11; agendaCursor.y -= 1; }
      render({ animate: false });
      return;
    }
    b = act('agenda-next');
    if (b) {
      agendaCursor = { y: agendaCursor.y, m: agendaCursor.m + 1 };
      if (agendaCursor.m > 11) { agendaCursor.m = 0; agendaCursor.y += 1; }
      render({ animate: false });
      return;
    }
    b = act('agenda-today');
    if (b) {
      const now = new Date();
      agendaCursor = { y: now.getFullYear(), m: now.getMonth() };
      agendaSelected = todayISO();
      render({ animate: false });
      return;
    }
    b = act('agenda-new');
    if (b) { openModal('event'); return; }
    b = act('edit-event');
    if (b) { openModal('event', { id: b.dataset.id }); return; }
    b = act('del-event');
    if (b) {
      const removed = (state.events || []).find(e => e.id === b.dataset.id);
      state.events = (state.events || []).filter(e => e.id !== b.dataset.id);
      saveState(); closeModal(); render({ animate: false });
      undoToast('Événement supprimé', () => {
        if (!removed || (state.events || []).some(e => e.id === removed.id)) return;
        state.events = (state.events || []).concat([removed]);
        saveState(); render({ animate: false });
      });
      return;
    }
    b = act('export-ics');
    if (b) { exportCalendarICS(); return; }
    b = act('import-ics');
    if (b) { const input = document.getElementById('import-ics-file'); if (input) input.click(); return; }
    b = act('export-tx-csv');
    if (b) { exportTransactionsCSV(); return; }
    b = act('import-tx-csv');
    if (b) { const input = document.getElementById('import-tx-csv-file'); if (input) input.click(); return; }
    b = act('export-tasks-csv');
    if (b) { exportTasksCSV(); return; }
    b = act('import-tasks-csv');
    if (b) { const input = document.getElementById('import-tasks-csv-file'); if (input) input.click(); return; }
    b = act('open-new-note');
    if (b) { openModal('note'); return; }
    b = act('edit-note');
    if (b) { openModal('note', { id: b.dataset.id }); return; }
    b = act('pin-note');
    if (b) {
      const note = (state.notes || []).find(n => n.id === b.dataset.id);
      if (note) {
        note.pinned = !note.pinned;
        note.updatedAt = new Date().toLocaleDateString('fr-FR');
        saveState(); render({ animate: false });
        toast(note.pinned ? 'Note épinglée' : 'Note désépinglée');
      }
      return;
    }
    b = act('del-note');
    if (b) {
      const removed = (state.notes || []).find(n => n.id === b.dataset.id);
      state.notes = (state.notes || []).filter(n => n.id !== b.dataset.id);
      saveState(); closeModal(); render({ animate: false });
      undoToast('Note supprimée', () => {
        if (!removed || (state.notes || []).some(n => n.id === removed.id)) return;
        state.notes = [removed].concat(state.notes || []);
        saveState(); render({ animate: false });
      });
      return;
    }
    b = act('export-notes-md');
    if (b) { exportNotesMarkdown(); return; }
    b = act('clear-live-cache');
    if (b) {
      clearLiveCache();
      toast('Cache des données en direct effacé');
      return;
    }
    b = act('install-app');
    if (b) { promptInstall(); return; }
    b = act('share-agenda');
    if (b) { shareAgenda(); return; }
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
    if (e.target.closest('#settings-btn')) {
      openModal('settings');
      return;
    }
    if (e.target.closest('#toggle-rail-btn')) {
      state.railMode = !state.railMode; applyRailMode(); saveState(); return;
    }
    if (e.target.closest('#sync-btn')) {
      const btn = document.getElementById('sync-btn');
      if (btn) { btn.style.transform = 'rotate(180deg)'; btn.style.transition = 'transform 0.5s ease';
        setTimeout(() => { btn.style.transform = ''; }, 500); }
      fetchLiveCrypto(true);
      if (state.settings.weatherLive) fetchLiveWeather(true);
      if (state.settings.fxLive) fetchLiveFx(true);
      toast('Actualisation des services…');
      return;
    }
  });

  /** Recherche la ville saisie dans les réglages et met à jour les coordonnées. */
  async function searchCity() {
    const input = document.getElementById('m-set-city');
    const hint = document.getElementById('m-set-city-hint');
    const name = (input && input.value ? input.value : '').trim();
    if (!name) { toast('Saisissez une ville.'); return; }
    if (hint) hint.textContent = 'Recherche…';
    try {
      const hit = await lookupCity(name);
      state.settings.city = hit.name;
      state.settings.lat = hit.lat;
      state.settings.lon = hit.lon;
      saveState();
      if (hint) hint.textContent = 'Coordonnées : ' + hit.lat.toFixed(3) + ', ' + hit.lon.toFixed(3);
      fetchLiveWeather(false);
      toast('Ville sélectionnée : ' + hit.name);
    } catch (e) {
      if (hint) hint.textContent = 'Ville introuvable — conservation des coordonnées précédentes.';
      toast('Ville introuvable : ' + ((e && e.message) || 'erreur'));
    }
  }

  /** Export des données au format JSON (téléchargé par le navigateur). */
  function exportData() {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dashboard-liquid-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Sauvegarde exportée');
  }

  /** Import d'une sauvegarde JSON. */
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = migrateState(parsed);
        saveState();
        closeModal();
        render({ animate: false });
        toast('Sauvegarde importée');
      } catch (e) {
        toast('Fichier illisible : ' + ((e && e.message) || 'JSON invalide'));
      }
    };
    reader.readAsText(file);
  }

  /**
   * Enregistre le service worker (PWA) : installation et mode hors ligne.
   *
   * Le chemin du worker est déduit du manifeste (qui est toujours rangé à côté
   * de `sw.js`) : le tableau de bord fonctionne ainsi depuis la racine du
   * dépôt (`/index.html`) comme depuis `web-assets/` (déploiement Pages).
   */
  function serviceWorkerTarget() {
    // Le worker vit toujours à côté de la page servie (`sw.js` à la racine du
    // dépôt pour `index.html`/`demo.html`, `web-assets/sw.js` pour l'application
    // déployée par Pages) : on dérive donc le chemin de la page elle-même.
    try {
      return {
        url: new URL('sw.js', document.baseURI).href,
        scope: new URL('./', document.baseURI).pathname
      };
    } catch (_) { /* URL invalide */ }
    const link = document.querySelector('link[rel="manifest"]');
    if (link && link.href) {
      try {
        return { url: new URL('sw.js', link.href).href, scope: new URL('./', link.href).pathname };
      } catch (_) { /* URL invalide */ }
    }
    return { url: 'sw.js', scope: './' };
  }

  /**
   * Synchronisation entre onglets.
   *
   * L'événement `storage` est émis par le navigateur dans les *autres* onglets
   * de la même origine lorsqu'une donnée `localStorage` change. On recharge
   * alors l'état pour que deux fenêtres ouvertes côte à côte ne divergent pas.
   */
  function setupCrossTabSync() {
    if (typeof window === 'undefined' || !window.addEventListener) return;
    window.addEventListener('storage', (event) => {
      if (!event || (event.key !== STORAGE_KEY && event.key !== null)) return;
      // L'événement porte la nouvelle valeur : on l'utilise en priorité, et on
      // relit le stockage local en secours (écriture directe depuis la console).
      let next = null;
      if (event.newValue) {
        try {
          next = migrateState(JSON.parse(event.newValue));
        } catch (_) { next = null; }
      }
      state = next || loadState();
      applyGlassMode();
      applyRailMode();
      render({ animate: false });
      toast('Données synchronisées depuis un autre onglet');
    });
  }

  // --- Installation de l'application (PWA) et partage ---

  /** Invite d'installation capturée par le navigateur, si elle est disponible. */
  let installPrompt = null;

  function setupInstallPrompt() {
    if (typeof window === 'undefined' || !window.addEventListener) return;
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      installPrompt = event;
      updateInstallButton();
    });
    window.addEventListener('appinstalled', () => {
      installPrompt = null;
      updateInstallButton();
      toast('Application installée sur cet appareil');
    });
  }

  /** L'application peut-elle être installée depuis l'interface ? */
  function canInstall() {
    return !!installPrompt;
  }

  /** Reflète l'état d'installation dans les réglages. */
  function updateInstallButton() {
    const btn = document.getElementById('m-set-install');
    if (!btn) return;
    const hint = document.getElementById('m-set-install-hint');
    if (canInstall()) {
      btn.disabled = false;
      btn.textContent = 'Installer l’application';
      if (hint) hint.textContent = 'L’application s’installe sur cet appareil et fonctionne hors ligne.';
    } else {
      btn.disabled = true;
      btn.textContent = 'Installation indisponible';
      if (hint) {
        hint.textContent = 'Déjà installée, ou installation déjà proposée par le navigateur (menu « Installer l’application »).';
      }
    }
  }

  /** Déclenche l'installation de l'application (PWA). */
  async function promptInstall() {
    if (!installPrompt) {
      toast('Installation déjà effectuée, ou proposition déjà affichée par le navigateur');
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice && choice.outcome === 'accepted') toast('Installation lancée');
    } catch (e) {
      toast('Installation impossible : ' + ((e && e.message) || 'erreur'));
    }
    updateInstallButton();
  }

  /**
   * Partage de l'agenda via l'API Web Share (ou presse-papier en repli).
   */
  async function shareAgenda() {
    const ics = buildICS();
    const title = 'Agenda — Dashboard Liquid Glass';
    const share = (typeof navigator !== 'undefined') ? navigator.share : null;
    if (typeof share === 'function') {
      try {
        const file = new File([ics], 'agenda.ics', { type: 'text/calendar' });
        const canShareFiles = navigator.canShare && navigator.canShare({ files: [file] });
        if (canShareFiles) await share({ title, text: 'Mon agenda', files: [file] });
        else await share({ title, text: 'Mon agenda' });
        toast('Agenda partagé');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        toast('Partage indisponible : ' + ((e && e.message) || 'erreur'));
        return;
      }
    }
    // Repli : copie dans le presse-papier.
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(ics);
        toast('Agenda copié dans le presse-papier');
        return;
      }
    } catch (_) { /* presse-papier refusé */ }
    toast('Partage non pris en charge par ce navigateur');
  }

  function registerServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;
    window.addEventListener('load', () => {
      const target = serviceWorkerTarget();
      const options = { scope: target.scope };
      navigator.serviceWorker.register(target.url, options)
        .catch(() => navigator.serviceWorker.register(target.url).catch(() => {
          // Le tableau de bord reste pleinement utilisable sans service worker.
        }));
    });
  }

  /** Réinitialisation : retour au jeu de démonstration. */
  function resetData() {
    state = clone(DEFAULT_STATE);
    saveState();
    closeModal();
    render({ animate: false });
    toast('Données de démonstration restaurées');
  }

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
    pronote: 'Connexion Pronote', settings: 'Réglages', event: 'Nouvel événement',
    note: 'Nouvelle Note'
  };

  /** État volatil de la modale (jamais persisté). */
  const modalState = { open: null, payload: null, returnFocus: null, focusKey: null };

  /**
   * Identité stable d'un élément, pour le retrouver après un re-rendu.
   *
   * Un re-rendu de la vue (actualisation des cours, de la météo…) remplace
   * le HTML : l'élément qui a ouvert la modale n'est plus dans le document.
   * On garde alors son « identité » (`data-act`, `data-id`, `id`) pour
   * retrouver l'équivalent dans la nouvelle vue.
   */
  function focusKeyOf(el) {
    if (!el || !el.getAttribute) return null;
    const act = el.getAttribute('data-act') || '';
    const dataId = el.getAttribute('data-id') || '';
    const elId = el.id || '';
    if (!act && !elId) return null;
    return { act, dataId, elId };
  }

  /** Retrouve l'élément correspondant à une clé de focus. */
  function findByFocusKey(key) {
    if (!key) return null;
    if (key.elId) {
      const byId = document.getElementById(key.elId);
      if (byId) return byId;
    }
    if (key.act) {
      const selector = key.dataId
        ? `[data-act="${key.act}"][data-id="${key.dataId}"]`
        : `[data-act="${key.act}"]`;
      const root = document.getElementById('view-root');
      const scoped = root && root.querySelector(selector);
      if (scoped) return scoped;
      const anywhere = document.querySelector(selector);
      if (anywhere) return anywhere;
    }
    return null;
  }

  function openModal(type, payload) {
    // L'élément qui ouvre la modale est mémorisé : le focus y revient à la
    // fermeture, pour ne pas perdre sa place au clavier.
    // L'état de la modale est volatil : il ne doit pas être persisté, sinon
    // une page rechargée « rouvrirait » une modale et perdrait la cible du
    // focus à restaurer.
    if (!modalState.open) {
      modalState.returnFocus = document.activeElement || null;
      modalState.focusKey = focusKeyOf(modalState.returnFocus);
    }
    modalState.open = type;
    modalState.payload = payload || null;
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!overlay || !body) return;

    const editingTask = type === 'task' && payload && payload.id
      ? state.tasks.find(t => t.id === payload.id)
      : null;
    const editingEvent = type === 'event' && payload && payload.id
      ? (state.events || []).find(e => e.id === payload.id)
      : null;
    const editingNote = type === 'note' && payload && payload.id
      ? (state.notes || []).find(n => n.id === payload.id)
      : null;

    const fields = {
      task: `
        <div><label class="flabel" for="m-task-title">Titre de la tâche</label><input class="input" id="m-task-title" placeholder="Ex: Réviser chapitre 4" value="${escapeHtml(editingTask ? editingTask.title : '')}" autofocus></div>
        <div class="frow">
          <div><label class="flabel" for="m-task-prio">Priorité</label><select class="input" id="m-task-prio"><option value="high" ${editingTask && editingTask.prio === 'high' ? 'selected' : ''}>Haute</option><option value="medium" ${!editingTask || editingTask.prio === 'medium' ? 'selected' : ''}>Moyenne</option><option value="low" ${editingTask && editingTask.prio === 'low' ? 'selected' : ''}>Basse</option></select></div>
          <div><label class="flabel" for="m-task-tag">Catégorie / Tag</label><input class="input" id="m-task-tag" placeholder="Cours, Dev, Perso" value="${escapeHtml(editingTask ? editingTask.tag : 'Cours')}"></div>
        </div>
        <div class="frow">
          <div><label class="flabel" for="m-task-due">Échéance</label><input class="input" id="m-task-due" placeholder="Demain, 2 janv." value="${escapeHtml(editingTask ? editingTask.due : 'Demain')}"></div>
          <div><label class="flabel" for="m-task-status">Statut</label><select class="input" id="m-task-status"><option value="todo" ${!editingTask || editingTask.status === 'todo' ? 'selected' : ''}>À faire</option><option value="in_progress" ${editingTask && editingTask.status === 'in_progress' ? 'selected' : ''}>En cours</option><option value="done" ${editingTask && editingTask.status === 'done' ? 'selected' : ''}>Terminé</option></select></div>
        </div>
        <div><label class="flabel" for="m-task-date">Date d'échéance (agenda)</label><input class="input" id="m-task-date" type="date" value="${escapeHtml(editingTask && editingTask.date ? editingTask.date : todayISO())}">
            <div class="settings-hint">Écrivez aussi « demain », « vendredi », « dans 3 jours » ou « 12 mars » dans l'échéance : la date est calculée automatiquement.</div>
          </div>
        <div><label class="flabel" for="m-task-repeat">Répétition</label><select class="input" id="m-task-repeat">${REPEAT_OPTIONS.map(([v, l]) => `<option value="${v}" ${(editingTask && editingTask.repeat) === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>
            <div class="settings-hint">Une routine terminée en crée automatiquement la suivante, à la date de sa prochaine occurrence.</div>
          </div>
        ${editingTask ? `<div class="card-foot-row" style="margin-top:6px"><span>Tâche créée le ${escapeHtml(editingTask.createdAt || '—')}</span><button class="btn sm ghost" data-act="del-task" data-id="${escapeHtml(editingTask.id)}" type="button">${ICONS.trash} Supprimer</button></div>` : ''}`,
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
        <div><label class="flabel" for="m-tx-acc">Compte à débiter / créditer</label><select class="input" id="m-tx-acc">${state.financeAccounts.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`).join('')}</select></div>
        <div class="frow">
          <div><label class="flabel" for="m-tx-repeat">Répétition</label><select class="input" id="m-tx-repeat">${REPEAT_OPTIONS.map(([v, l]) => `<option value="${v}">${escapeHtml(l)}</option>`).join('')}</select></div>
          <div><label class="flabel" for="m-tx-date">Première échéance</label><input class="input" id="m-tx-date" type="date" value="${todayISO()}">
            <div class="settings-hint">Une charge récurrente (loyer, abonnement, salaire) est enregistrée automatiquement à chaque échéance.</div>
          </div>
        </div>`,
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
        <p style="font-size:12px;color:var(--text-3);margin:12px 0 0;line-height:1.55">Les identifiants ne quittent votre navigateur que pour votre établissement. Les serveurs Pronote refusant les appels inter-origines, renseignez ici un proxy local (<code>node tools/pronote-proxy.mjs</code>) pour activer la connexion depuis le navigateur.</p>`,
      event: `
        <div><label class="flabel" for="m-ev-title">Titre de l'événement</label><input class="input" id="m-ev-title" placeholder="Ex: Réunion de suivi" value="${escapeHtml(editingEvent ? editingEvent.title : '')}" autofocus></div>
        <div>
          <label class="flabel" for="m-ev-when">Quand ?</label>
          <input class="input" id="m-ev-when" placeholder="demain 14h, vendredi, dans 3 jours, 12 mars…" value="">
          <div class="settings-hint">Saisissez une date en langage naturel : elle remplit le calendrier et l'horaire ci-dessous.</div>
        </div>
        <div class="frow">
          <div><label class="flabel" for="m-ev-date">Date</label><input class="input" id="m-ev-date" type="date" value="${escapeHtml(editingEvent ? editingEvent.date : agendaSelected)}"></div>
          <div><label class="flabel" for="m-ev-start">Début</label><input class="input" id="m-ev-start" type="time" value="${escapeHtml(editingEvent ? (editingEvent.start || '') : '09:00')}"></div>
        </div>
        <div class="frow">
          <div><label class="flabel" for="m-ev-end">Fin</label><input class="input" id="m-ev-end" type="time" value="${escapeHtml(editingEvent ? (editingEvent.end || '') : '10:00')}"></div>
          <div><label class="flabel" for="m-ev-place">Lieu</label><input class="input" id="m-ev-place" placeholder="Salle, adresse…" value="${escapeHtml(editingEvent ? (editingEvent.place || '') : '')}"></div>
        </div>
        <div><label class="flabel" for="m-ev-note">Note</label><input class="input" id="m-ev-note" placeholder="Précision utile…" value="${escapeHtml(editingEvent ? (editingEvent.note || '') : '')}"></div>
        <div>
          <label class="flabel" for="m-ev-color">Couleur</label>
          <div class="color-picker" id="m-ev-color-picker">
            ${EVENT_COLORS.map(c => `<button type="button" class="color-dot${editingEvent && editingEvent.color === c ? ' on' : ''}" data-color="${c}" style="background:${c}" aria-label="Couleur ${c}"></button>`).join('')}
          </div>
          <input type="hidden" id="m-ev-color" value="${escapeHtml(editingEvent ? (editingEvent.color || EVENT_COLORS[0]) : EVENT_COLORS[0])}">
        </div>
        ${editingEvent ? `<div class="card-foot-row" style="margin-top:6px"><span>Créé le ${escapeHtml(editingEvent.createdAt || '—')}</span><button class="btn sm ghost" data-act="del-event" data-id="${escapeHtml(editingEvent.id)}" type="button">${ICONS.trash} Supprimer</button></div>` : ''}`,
      note: `
        <div><label class="flabel" for="m-note-title">Titre</label><input class="input" id="m-note-title" placeholder="Ex: Liste de courses" value="${escapeHtml(editingNote ? editingNote.title : '')}" autofocus></div>
        <div><label class="flabel" for="m-note-body">Contenu</label><textarea class="input" id="m-note-body" rows="7" placeholder="Texte de la note…">${escapeHtml(editingNote ? editingNote.body : '')}</textarea></div>
        <div class="frow">
          <div><label class="flabel" for="m-note-color">Couleur</label>
            <select class="input" id="m-note-color">${EVENT_COLORS.map(c => `<option value="${c}" ${(editingNote && editingNote.color) === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
          </div>
          <div><label class="flabel" for="m-note-pinned">Épinglage</label>
            <label class="switch"><input type="checkbox" id="m-note-pinned" ${editingNote && editingNote.pinned ? 'checked' : ''}><span class="switch-track"></span><span>Épingler en haut</span></label>
          </div>
        </div>
        ${editingNote ? `<div class="card-foot-row" style="margin-top:6px"><span>Modifiée le ${escapeHtml(editingNote.updatedAt || '—')}</span><button class="btn sm ghost" data-act="del-note" data-id="${escapeHtml(editingNote.id)}" type="button">${ICONS.trash} Supprimer</button></div>` : ''}`,
      settings: `
        <div class="settings-group">
          <h4 class="settings-title">Données en direct</h4>
          <label class="switch"><input type="checkbox" id="m-set-crypto" ${state.settings.cryptoLive ? 'checked' : ''}><span class="switch-track"></span><span>Cours crypto (CoinGecko)</span></label>
          <label class="switch"><input type="checkbox" id="m-set-weather" ${state.settings.weatherLive ? 'checked' : ''}><span class="switch-track"></span><span>Météo (Open-Meteo)</span></label>
          <label class="switch"><input type="checkbox" id="m-set-fx" ${state.settings.fxLive ? 'checked' : ''}><span class="switch-track"></span><span>Taux de change (BCE)</span></label>
          <label class="switch"><input type="checkbox" id="m-set-notif" ${state.settings.notifications ? 'checked' : ''}><span class="switch-track"></span><span>Notifications du navigateur</span></label>
          <div class="frow">
            <div><label class="flabel" for="m-set-refresh">Actualisation auto (min)</label><input class="input" id="m-set-refresh" type="number" min="1" max="240" value="${escapeHtml(String(state.settings.autoRefreshMin))}"></div>
            <div><label class="flabel" for="m-set-focus">Durée du minuteur (min)</label><input class="input" id="m-set-focus" type="number" min="5" max="120" step="5" value="${escapeHtml(String(state.settings.focusMinutes))}"></div>
          </div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Localisation & devises</h4>
          <div class="frow">
            <div><label class="flabel" for="m-set-city">Ville (météo)</label><input class="input" id="m-set-city" value="${escapeHtml(state.settings.city)}" placeholder="Lyon"></div>
            <div class="fx-input"><label class="flabel" for="m-set-cur">Devise de base</label><select class="input" id="m-set-cur">${['EUR', 'USD', 'GBP', 'CHF', 'CAD'].map(c => `<option value="${c}" ${state.settings.baseCurrency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          </div>
          <button class="btn sm" data-act="settings-city" type="button">${ICONS.location} Rechercher la ville</button>
          <div class="settings-hint" id="m-set-city-hint">Coordonnées : ${Number(state.settings.lat).toFixed(3)}, ${Number(state.settings.lon).toFixed(3)}</div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Budget</h4>
          <div class="frow">
            <div><label class="flabel" for="m-set-budget">Budget de dépenses mensuel (${escapeHtml(state.settings.baseCurrency)})</label><input class="input" id="m-set-budget" type="number" min="0" step="10" value="${escapeHtml(String(state.settings.monthlyBudget || 0))}"></div>
            <div><label class="flabel" for="m-set-alert">Seuil d'alerte (%)</label><input class="input" id="m-set-alert" type="number" min="50" max="150" step="5" value="${escapeHtml(String(state.settings.budgetAlert || 80))}"></div>
          </div>
          <div class="settings-hint">Le budget est comparé aux dépenses du mois en cours et alimente les alertes de la vue Finances.</div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Pronote</h4>
          <div><label class="flabel" for="m-set-proxy">Proxy Pronote (URL locale)</label><input class="input" id="m-set-proxy" placeholder="http://localhost:8787/pronote" value="${escapeHtml(state.settings.proxy || '')}"></div>
          <div class="settings-hint">Sans proxy, la connexion directe n'est possible que si votre établissement autorise les appels inter-origines.</div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Raccourcis clavier</h4>
          <div class="shortcut-list">
            ${[
              ['Vue d’ensemble', ['g', 'h']], ['Tâches', ['g', 't']], ['Calories', ['g', 'c']],
              ['Crypto', ['g', 'k']], ['Pronote', ['g', 'p']], ['Finances', ['g', 'f']],
              ['Agenda', ['g', 'a']],
              ['Nouvelle tâche', ['n', 't']], ['Ajouter un repas', ['n', 'm']],
              ['Ajouter un devoir', ['n', 'd']], ['Objectif d’épargne', ['n', 'g']],
              ['Transaction', ['n', 'x']], ['Position crypto', ['n', 'a']],
              ['Se connecter à Pronote', ['n', 'p']], ['Nouvel événement', ['n', 'v']],
              ['Exporter le calendrier', ['e', 'c']],
              ['Bascule Liste / Kanban', ['v', 'k']],
              ['Effet verre liquide', ['t', 'g']], ['Actualiser la météo', ['r', 'm']],
              ['Actualiser les devises', ['r', 't']], ['Rafraîchir tout', ['s']],
              ['Verre d’eau', ['w']], ['Rechercher', ['?']], ['Vue 1 → 7', ['1']]
            ].map(([label, keys]) => `
              <div class="shortcut-row"><span>${escapeHtml(label)}</span><span class="keys">${keys.map(k => `<kbd class="kbd">${escapeHtml(k)}</kbd>`).join('')}</span></div>`).join('')}
          </div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Application</h4>
          <div class="settings-actions">
            <button class="btn sm" id="m-set-install" data-act="install-app" type="button" disabled>Installer l’application</button>
            <button class="btn sm" data-act="share-agenda" type="button">Partager l’agenda</button>
            <button class="btn sm ghost" data-act="clear-live-cache" type="button">Vider le cache en direct</button>
          </div>
          <div class="settings-hint" id="m-set-install-hint">Installation déjà proposée par le navigateur (menu « Installer l’application »).</div>
          <div class="settings-hint">Les derniers cours, la météo et les taux sont conservés en local : le tableau de bord reste utilisable hors ligne avec des données réelles.</div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Sauvegarde</h4>
          <div class="settings-actions">
            <button class="btn sm" data-act="export-data" type="button">${ICONS.download} Exporter (JSON)</button>
            <button class="btn sm" data-act="import-data" type="button">${ICONS.upload} Importer (JSON)</button>
            <button class="btn sm ghost" data-act="reset-data" type="button">Réinitialiser la démo</button>
          </div>
          <input type="file" id="import-file" accept="application/json,.json" style="display:none">
          <div class="settings-hint">Vos données restent dans ce navigateur (localStorage). Exportez-les pour les sauvegarder ou les transférer.</div>
        </div>
        <div class="settings-group">
          <h4 class="settings-title">Interopérabilité</h4>
          <div class="settings-actions">
            <button class="btn sm" data-act="export-ics" type="button">${ICONS.cal} Calendrier (.ics)</button>
            <button class="btn sm" data-act="import-ics" type="button">${ICONS.upload} Importer (.ics)</button>
            <button class="btn sm" data-act="export-tx-csv" type="button">${ICONS.download} Transactions (.csv)</button>
            <button class="btn sm" data-act="import-tx-csv" type="button">${ICONS.upload} Importer (.csv)</button>
            <button class="btn sm" data-act="export-tasks-csv" type="button">${ICONS.download} Tâches (.csv)</button>
            <button class="btn sm" data-act="import-tasks-csv" type="button">${ICONS.upload} Importer (.csv)</button>
          </div>
          <input type="file" id="import-ics-file" accept="text/calendar,.ics" style="display:none">
          <input type="file" id="import-tx-csv-file" accept="text/csv,.csv,.txt" style="display:none">
          <input type="file" id="import-tasks-csv-file" accept="text/csv,.csv,.txt" style="display:none">
          <div class="settings-hint">Le format .ics est lu par Google Agenda, Apple Calendrier et Outlook ; le CSV s'ouvre dans tout tableur et se réimporte ici (séparateur <code>;</code> ou <code>,</code> accepté).</div>
        </div>`
    };
    const submitLabel = {
      task: editingTask ? 'Enregistrer les modifications' : 'Enregistrer',
      note: editingNote ? 'Enregistrer les modifications' : 'Créer la note',
      meal: 'Ajouter au journal', tx: 'Enregistrer', goal: 'Créer', hw: 'Ajouter',
      crypto: "Ajouter l'actif", pronote: 'Se connecter', settings: 'Appliquer',
      event: editingEvent ? 'Enregistrer les modifications' : 'Ajouter'
    }[type];

    body.innerHTML = `
      <h3 id="modal-title">${escapeHtml(MODAL_TITLES[type] || '')}</h3>
      <div class="fields">${fields[type] || ''}</div>
      <div class="actions">
        <button class="btn ghost" data-act="close-modal" type="button">Annuler</button>
        <button class="btn primary" id="modal-submit" type="button">${submitLabel}</button>
      </div>`;

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (window.gsap && !reducedMotion()) {
      window.gsap.fromTo(body, { opacity: 0, y: 10, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    // Une modale doit recevoir le clavier dès son ouverture. Le focus est
    // pris APRÈS le lancement de l'animation : GSAP déplace brièvement la
    // modale pour mesurer sa transformation, ce qui ferait sortir le nœud
    // focalisé du document (et donc perdre le focus).
    const first = body.querySelector('input, select');
    if (first) {
      try { first.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
      // Repli asynchrone : si le focus s'est égaré hors de la modale
      // (animation d'entrée, navigateur inhabituel), on le reprend.
      setTimeout(() => {
        const overlayEl = document.getElementById('modal-overlay');
        const inside = overlayEl && overlayEl.contains(document.activeElement);
        if (!inside && document.contains(first)) {
          try { first.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
        }
      }, 60);
    }

    document.getElementById('modal-submit').onclick = () => submitModal(type);
    if (type === 'settings') updateInstallButton();

    // Saisie en langage naturel : « demain 14h », « vendredi », « dans 3 jours »…
    const whenInput = document.getElementById('m-ev-when');
    if (whenInput) {
      whenInput.addEventListener('input', () => {
        const parsed = parseNaturalWhen(whenInput.value);
        if (!parsed) return;
        const dateField = document.getElementById('m-ev-date');
        const startField = document.getElementById('m-ev-start');
        const endField = document.getElementById('m-ev-end');
        if (dateField) dateField.value = parsed.date;
        if (parsed.time && startField) startField.value = parsed.time;
        if (parsed.time && endField) {
          const parts = parsed.time.split(':').map(Number);
          endField.value = String((parts[0] + 1) % 24).padStart(2, '0') + ':' + String(parts[1]).padStart(2, '0');
        }
      });
    }

    // La saisie libre de l'échéance peut aussi fixer la date de l'agenda.
    const dueInput = document.getElementById('m-task-due');
    if (dueInput) {
      dueInput.addEventListener('input', () => {
        const parsed = parseNaturalDate(dueInput.value);
        const dateField = document.getElementById('m-task-date');
        if (parsed && dateField && !dateField.dataset.touched) dateField.value = parsed;
      });
      dueInput.addEventListener('change', () => {
        const dateField = document.getElementById('m-task-date');
        if (dateField) dateField.dataset.touched = '1';
      });
    }

    const picker = document.getElementById('m-ev-color-picker');
    if (picker) {
      picker.addEventListener('click', e => {
        const dot = e.target.closest('[data-color]');
        if (!dot) return;
        const hidden = document.getElementById('m-ev-color');
        if (hidden) hidden.value = dot.dataset.color;
        picker.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('on', d === dot));
      });
    }
  }

  async function submitModal(type) {
    const val = id => (document.getElementById(id) || {}).value;
    const num = id => parseFloat(val(id));
    const checked = id => !!(document.getElementById(id) || {}).checked;
    if (type === 'task') {
      const title = (val('m-task-title') || '').trim();
      if (!title) return focusInvalid('m-task-title');
      const payload = modalState.payload;
      const existing = payload && payload.id ? state.tasks.find(t => t.id === payload.id) : null;
      if (existing) {
        existing.title = title;
        existing.prio = val('m-task-prio');
        existing.tag = (val('m-task-tag') || '').trim() || 'Général';
        existing.due = (val('m-task-due') || '').trim() || 'Aujourd’hui';
        existing.date = (val('m-task-date') || '').trim() || parseNaturalDate(existing.due) || todayISO();
        existing.status = val('m-task-status') || existing.status;
        existing.repeat = val('m-task-repeat') || '';
        toast('Tâche mise à jour');
      } else {
        state.tasks.unshift({
          id: 't_' + Date.now(),
          title,
          prio: val('m-task-prio'),
          tag: (val('m-task-tag') || '').trim() || 'Général',
          due: (val('m-task-due') || '').trim() || 'Aujourd’hui',
          date: (val('m-task-date') || '').trim() || parseNaturalDate(val('m-task-due')) || todayISO(),
          status: 'todo',
          repeat: val('m-task-repeat') || '',
          createdAt: new Date().toLocaleDateString('fr-FR')
        });
        toast('Nouvelle tâche ajoutée');
      }
    } else if (type === 'event') {
      const title = (val('m-ev-title') || '').trim();
      const when = parseNaturalWhen(val('m-ev-when'));
      const date = (val('m-ev-date') || '').trim() || (when && when.date) || agendaSelected;
      if (!title) return focusInvalid('m-ev-title');
      const payload = modalState.payload;
      const existing = payload && payload.id ? (state.events || []).find(e => e.id === payload.id) : null;
      const color = (val('m-ev-color') || EVENT_COLORS[0]);
      if (existing) {
        existing.title = title;
        existing.date = date;
        existing.start = (val('m-ev-start') || '').trim() || (when ? when.time : '');
        existing.end = (val('m-ev-end') || '').trim();
        existing.place = (val('m-ev-place') || '').trim();
        existing.note = (val('m-ev-note') || '').trim();
        existing.color = color;
        toast('Événement mis à jour');
      } else {
        state.events = state.events || [];
        state.events.push({
          id: 'ev_' + Date.now(),
          title, date,
          start: (val('m-ev-start') || '').trim() || (when ? when.time : ''),
          end: (val('m-ev-end') || '').trim(),
          place: (val('m-ev-place') || '').trim(),
          note: (val('m-ev-note') || '').trim(),
          color,
          createdAt: new Date().toLocaleDateString('fr-FR')
        });
        toast('Événement ajouté au calendrier');
      }
      agendaSelected = date;
      const parsed = parseISO(date);
      if (parsed) { agendaCursor = { y: parsed.getFullYear(), m: parsed.getMonth() }; }
    } else if (type === 'note') {
      const title = (val('m-note-title') || '').trim();
      const body = (val('m-note-body') || '').trim();
      if (!title && !body) return focusInvalid('m-note-title');
      const color = val('m-note-color') || EVENT_COLORS[0];
      const pinned = checked('m-note-pinned');
      const payload = modalState.payload;
      const existing = payload && payload.id ? (state.notes || []).find(n => n.id === payload.id) : null;
      const stamp = new Date().toLocaleDateString('fr-FR');
      if (existing) {
        existing.title = title || 'Sans titre';
        existing.body = body;
        existing.color = color;
        existing.pinned = pinned;
        existing.updatedAt = stamp;
        toast('Note mise à jour');
      } else {
        state.notes = state.notes || [];
        state.notes.unshift({
          id: 'n_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          title: title || 'Sans titre',
          body,
          color,
          pinned,
          createdAt: stamp,
          updatedAt: stamp
        });
        toast('Note créée');
      }
      saveState();
      closeModal();
      render({ animate: false });
    } else if (type === 'settings') {
      state.settings.cryptoLive = !!checked('m-set-crypto');
      state.settings.weatherLive = !!checked('m-set-weather');
      state.settings.fxLive = !!checked('m-set-fx');
      const wantNotif = !!checked('m-set-notif');
      state.settings.autoRefreshMin = Math.min(240, Math.max(1, num('m-set-refresh') || 15));
      const focusMinutes = Math.min(120, Math.max(5, num('m-set-focus') || 25));
      if (focusMinutes !== state.settings.focusMinutes) {
        // La durée change : le minuteur repart sur la nouvelle durée.
        state.settings.focusMinutes = focusMinutes;
        state.focus = {
          running: false,
          remaining: focusMinutes * 60,
          total: focusMinutes * 60,
          endsAt: null,
          mode: 'focus'
        };
      } else {
        state.settings.focusMinutes = focusMinutes;
      }
      state.settings.baseCurrency = val('m-set-cur') || 'EUR';
      state.settings.monthlyBudget = Math.max(0, num('m-set-budget') || 0);
      state.settings.budgetAlert = Math.min(150, Math.max(50, num('m-set-alert') || 80));
      state.settings.proxy = (val('m-set-proxy') || '').trim();
      const city = (val('m-set-city') || '').trim();
      if (city) state.settings.city = city;
      saveState();
      closeModal();
      render({ animate: false });
      if (wantNotif && !state.settings.notifications) {
        state.settings.notifications = false;
        saveState();
        await requestNotifications();
      } else {
        state.settings.notifications = wantNotif;
        saveState();
      }
      if (state.settings.cryptoLive) fetchLiveCrypto(true);
      if (state.settings.weatherLive) fetchLiveWeather(true);
      if (state.settings.fxLive) fetchLiveFx(true);
      toast('Réglages appliqués');
      return;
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
      const cat = (val('m-tx-cat') || '').trim() || 'Divers';
      const repeat = val('m-tx-repeat') || '';
      const firstDate = (val('m-tx-date') || '').trim() || todayISO();
      if (repeat) {
        // Gabarit récurrent : la transaction n'est créée qu'à l'échéance.
        state.recurringTx = state.recurringTx || [];
        state.recurringTx.push({
          id: 'rt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          label, cat, amt, repeat, date: firstDate
        });
        toast('Charge récurrente créée · première échéance le ' + shortDayLabel(firstDate));
      } else {
        state.transactions.unshift({ id: 'tx_' + Date.now(), label, cat, amt, date: getShortDateLabel(), status: 'Effectué' });
        const acc = state.financeAccounts.find(a => a.id === val('m-tx-acc')) || state.financeAccounts[0];
        if (acc) acc.bal = Math.round((acc.bal + amt) * 100) / 100;
        toast('Transaction ajoutée');
      }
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
    const focusKey = modalState.focusKey;
    let returnFocus = modalState.returnFocus;
    modalState.open = null;
    modalState.returnFocus = null;
    modalState.focusKey = null;
    modalState.payload = null;
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
    // Le bouton qui a ouvert la modale a pu être remplacé par ce re-rendu :
    // on recherche alors son équivalent.
    if (!returnFocus || !document.contains(returnFocus)) {
      returnFocus = findByFocusKey(focusKey);
    }
    // Le focus revient au bouton qui a ouvert la modale ; à défaut, au
    // document, pour que les raccourcis clavier restent actifs.
    let restored = null;
    if (returnFocus && typeof returnFocus.focus === 'function' && document.contains(returnFocus)) {
      try { returnFocus.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
      // `focus()` peut rester sans effet (le `<body>` n'est pas focusable par
      // défaut) : on ne quitte la fonction que si le focus a bien changé de
      // cible, sinon le focus resterait piégé dans la modale.
      if (document.activeElement === returnFocus) restored = returnFocus;
    }
    if (!restored) {
      // Repli : le focus revient au document.
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (document.body && document.body.focus) {
        try { document.body.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
      }
      restored = (returnFocus && document.contains(returnFocus)) ? returnFocus : null;
    }
    // Sécurité : une animation peut encore déplacer brièvement les cartes
    // (GSAP mesure leur transformation avant de les animer), ce qui ferait
    // perdre le focus. Si le focus est totalement perdu, on le rend au
    // contrôle qui a ouvert la modale.
    if (restored) {
      setTimeout(() => {
        const active = document.activeElement;
        const lost = !active || active === document.body;
        if (lost && document.contains(restored)) {
          try { restored.focus({ preventScroll: true }); } catch (_) { /* ignoré */ }
        }
      }, 40);
    }
  }

  /**
   * Un élément est-il réellement visible (donc focusable) ?
   *
   * On remonte la chaîne des ancêtres : un enfant d'un conteneur en
   * `display: none` n'est pas focusable, même si son propre `display` est
   * normal.
   */
  function isVisibleElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hidden) return false;
    if (el.getAttribute && el.getAttribute('aria-hidden') === 'true') return false;
    if (el.disabled) return false;
    let node = el;
    while (node && node.nodeType === 1) {
      let style = null;
      try { style = window.getComputedStyle(node); } catch (_) { style = null; }
      if (style) {
        if (style.display === 'none') return false;
        if (style.visibility === 'hidden') return false;
      }
      node = node.parentElement;
    }
    return true;
  }

  /**
   * Éléments focusables d'un conteneur, dans l'ordre du document.
   */
  function focusableWithin(container) {
    if (!container) return [];
    const selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
      'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter(isVisibleElement);
  }

  /**
   * Piège de focus : tant que la modale est ouverte, Tab et Maj+Tab
   * restent dans la modale. C'est le comportement attendu d'une boîte de
   * dialogue déclarée `aria-modal="true"`.
   */
  function trapModalFocus(e) {
    if (e.key !== 'Tab' || !modalState.open) return;
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    const items = focusableWithin(overlay);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !overlay.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || !overlay.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  }
  window.closeDashboardModal = closeModal;

  // --- Command Palette (⌘K) with keyboard navigation ---
  const PALETTE_COMMANDS = [
    { label: 'Vue d’ensemble (Accueil)', hint: 'Navigation', k: 'G H', act: () => navigateTo('overview') },
    { label: 'Agenda & Calendrier', hint: 'Navigation', k: 'G A', act: () => navigateTo('agenda') },
    { label: 'Tâches & Routines (Liste / Kanban)', hint: 'Navigation', k: 'G T', act: () => navigateTo('tasks') },
    { label: 'Calories & Journal Nutrition', hint: 'Navigation', k: 'G C', act: () => navigateTo('calories') },
    { label: 'Crypto & Valorisation Portefeuille', hint: 'Navigation', k: 'G K', act: () => navigateTo('crypto') },
    { label: 'Pronote (Emploi du temps & Devoirs)', hint: 'Navigation', k: 'G P', act: () => navigateTo('pronote') },
    { label: 'Finance & Gestion Budgétaire', hint: 'Navigation', k: 'G F', act: () => navigateTo('finance') },
    { label: 'Notes (Bloc-notes local)', hint: 'Navigation', k: 'G N', act: () => navigateTo('notes') },
    { label: 'Créer une nouvelle tâche', hint: 'Action', k: 'N T', act: () => openModal('task') },
    { label: 'Boire un verre d’eau (250 ml)', hint: 'Action', k: 'W', act: () => { state.waterGlasses = Math.min(WATER_GOAL, state.waterGlasses + 1); saveState(); render({ animate: false }); toast('Verre d’eau enregistré'); } },
    { label: 'Enregistrer un aliment consommé', hint: 'Action', k: 'N M', act: () => openModal('meal') },
    { label: 'Ajouter un devoir Pronote', hint: 'Action', k: 'N D', act: () => openModal('hw') },
    { label: 'Nouvel événement (agenda)', hint: 'Action', k: 'N V', act: () => openModal('event') },
    { label: 'Exporter le calendrier (.ics)', hint: 'Action', k: 'E C', act: () => exportCalendarICS() },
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
      (state.events || []).filter(e => e && (e.title || '').toLowerCase().includes(q)).slice(0, 3).forEach(e => {
        paletteMatches.push({
          label: e.title,
          hint: `Événement · ${shortDayLabel(e.date)}`,
          k: '↵',
          act: () => { agendaSelected = e.date; navigateTo('agenda'); }
        });
      });
      state.transactions.filter(t => (t.label || '').toLowerCase().includes(q)).slice(0, 3).forEach(t => {
        paletteMatches.push({ label: t.label, hint: `Transaction · ${t.cat}`, k: '↵', act: () => navigateTo('finance') });
      });
      state.savingsGoals.filter(g => (g.name || '').toLowerCase().includes(q)).slice(0, 2).forEach(g => {
        paletteMatches.push({ label: g.name, hint: 'Objectif d’épargne', k: '↵', act: () => navigateTo('finance') });
      });
      (state.notes || []).filter(n => n && ((n.title || '') + ' ' + (n.body || '')).toLowerCase().includes(q)).slice(0, 3).forEach(n => {
        paletteMatches.push({
          label: n.title || 'Sans titre',
          hint: 'Note · ' + notePreview(n.body, 1).split('\n')[0].slice(0, 48),
          k: '↵',
          act: () => { navigateTo('notes'); openModal('note', { id: n.id }); }
        });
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

  // --- Raccourcis clavier (accord à deux touches) ------------------------
  // « g » puis une lettre navigue, « n » puis une lettre crée, etc.
  const SHORTCUT_CHORDS = {
    'g h': () => navigateTo('overview'),
    'g a': () => navigateTo('agenda'),
    'g t': () => navigateTo('tasks'),
    'g c': () => navigateTo('calories'),
    'g k': () => navigateTo('crypto'),
    'g p': () => navigateTo('pronote'),
    'g f': () => navigateTo('finance'),
    'g n': () => navigateTo('notes'),
    'n t': () => openModal('task'),
    'n m': () => openModal('meal'),
    'n d': () => openModal('hw'),
    'n g': () => openModal('goal'),
    'n x': () => openModal('tx'),
    'n a': () => openModal('crypto'),
    'n p': () => openModal('pronote'),
    'n v': () => openModal('event'),
    'e c': () => exportCalendarICS(),
    'v k': () => { state.tasksViewMode = state.tasksViewMode === 'list' ? 'kanban' : 'list'; saveState(); navigateTo('tasks'); toast('Vue ' + (state.tasksViewMode === 'list' ? 'Liste' : 'Kanban')); },
    't g': () => toggleGlassMode(),
    'r p': () => fetchLiveCrypto(false),
    'r m': () => fetchLiveWeather(false),
    'r t': () => fetchLiveFx(false),
    'd p': () => disconnectPronote()
  };

  const CHORD_STARTS = ['g', 'n', 'v', 't', 'r', 'd', 'e'];
  let pendingChord = null;
  let chordTimer = 0;

  function showChordHint(key) {
    let hint = document.getElementById('chord-hint');
    if (!hint) {
      hint = document.createElement('div');
      hint.id = 'chord-hint';
      hint.className = 'chord-hint';
      document.body.appendChild(hint);
    }
    hint.textContent = key + '…';
    hint.classList.add('show');
    window.clearTimeout(chordTimer);
    chordTimer = window.setTimeout(() => {
      hint.classList.remove('show');
      pendingChord = null;
    }, 1400);
  }

  function runShortcut(key) {
    const target = document.activeElement;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (typing) return;

    if (pendingChord) {
      const combo = pendingChord + ' ' + key;
      pendingChord = null;
      window.clearTimeout(chordTimer);
      const hint = document.getElementById('chord-hint');
      if (hint) hint.classList.remove('show');
      const action = SHORTCUT_CHORDS[combo];
      if (action) { action(); return; }
      return;
    }

    if (CHORD_STARTS.includes(key)) {
      pendingChord = key;
      showChordHint(key);
      return;
    }
    if (key >= '1' && key <= '6') {
      navigateTo(['overview', 'tasks', 'calories', 'crypto', 'pronote', 'finance', 'agenda', 'notes'][Number(key) - 1]);
      return;
    }
    if (key === 'w') {
      state.waterGlasses = Math.min(WATER_GOAL, state.waterGlasses + 1);
      saveState(); render({ animate: false });
      toast('Verre d\'eau enregistré · ' + state.waterGlasses * WATER_ML + ' ml');
      return;
    }
    if (key === 's') {
      fetchLiveCrypto(true);
      if (state.settings.weatherLive) fetchLiveWeather(true);
      if (state.settings.fxLive) fetchLiveFx(true);
      toast('Actualisation des services…');
      return;
    }
    if (key === '?') { openPalette(); return; }
  }

  window.addEventListener('keydown', e => {
    const paletteOpen = document.getElementById('palette-overlay')?.classList.contains('open');
    const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
    if (!paletteOpen && !modalOpen && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1) {
      runShortcut(e.key.toLowerCase());
    }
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
    trapModalFocus(e);
  });

  const palInput = document.getElementById('palette-input');
  if (palInput) palInput.addEventListener('input', e => renderPaletteResults(e.target.value));
  window.addEventListener('hashchange', () => render());

  // --- Convertisseur de devises (reactif, sans re-rendu complet) ---------
  function refreshFxConverter() {
    const amount = document.getElementById('fx-amount');
    const target = document.getElementById('fx-target');
    const out = document.getElementById('fx-result');
    const rate = document.getElementById('fx-rate');
    if (!out) return;
    const currency = target ? target.value : 'USD';
    out.textContent = fxConvert(amount ? amount.value : 0, currency);
    if (rate) rate.textContent = fxRateLabel(currency);
  }

  document.addEventListener('input', e => {
    if (e.target && e.target.id === 'fx-amount') refreshFxConverter();
    if (e.target && e.target.id === 'notes-search') {
      // Filtrage local : seule la grille est rechargée, le champ garde le focus.
      state.notesQuery = e.target.value;
      refreshNotesGrid();
    }
  });
  document.addEventListener('change', e => {
    if (e.target && e.target.id === 'fx-target') refreshFxConverter();
    if (e.target && e.target.id === 'import-file') importData(e.target.files && e.target.files[0]);
    if (e.target && e.target.id === 'import-ics-file') importCalendarICS(e.target.files && e.target.files[0]);
    if (e.target && e.target.id === 'import-tx-csv-file') importCSVFile(e.target.files && e.target.files[0], 'transactions');
    if (e.target && e.target.id === 'import-tasks-csv-file') importCSVFile(e.target.files && e.target.files[0], 'tasks');
  });

  // Le minuteur tourne independently du rendu : seul le compteur est mis à jour.
  window.setInterval(focusTick, 1000);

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
  // Les dernières valeurs réelles connues sont réappliquées avant le premier
  // rendu : le tableau de bord affiche des données réelles même si le réseau
  // est indisponible au démarrage.
  hydrateFromLiveCache();
  render();
  initAmbientField();
  // Les charges récurrentes dont l'échéance est passée sont enregistrées.
  materializeRecurringTransactions();

  // Rafraîchissement automatique des services (silencieux : la démo reste
  // utilisable hors ligne avec les dernières valeurs connues).
  if (state.settings.cryptoLive) {
    fetchLiveCrypto(true);
    const minutes = Math.max(1, parseInt(state.settings.autoRefreshMin, 10) || 15);
    window.setInterval(() => fetchLiveCrypto(true), minutes * 60000);
  }
  if (state.settings.weatherLive) {
    fetchLiveWeather(true);
    window.setInterval(() => fetchLiveWeather(true), 30 * 60000);
  }
  if (state.settings.fxLive) {
    fetchLiveFx(true);
    window.setInterval(() => fetchLiveFx(true), 60 * 60000);
  }
  // Le minuteur doit refléter le temps écoulé même après un rechargement.
  if (state.focus && state.focus.running && state.focus.endsAt && state.focus.endsAt <= Date.now()) {
    state.focus = Object.assign({}, state.focus, { running: false, remaining: 0, endsAt: null });
    saveState();
  }
  remindDueTasks();
  sendDailyDigest();
  scheduleAgendaReminders();
  registerServiceWorker();
  setupCrossTabSync();
  setupInstallPrompt();

  // Expose a minimal read-only hook for automated verification
  window.__dashboard = {
    getState: () => state,
    getView: () => currentView,
    buildICS,
    parseICS,
    parseNaturalDate,
    parseNaturalWhen,
    exportCalendarICS,
    exportTransactionsCSV,
    exportTasksCSV,
    parseCSV,
    csvToObjects,
    parseAmount,
    normalizePriority,
    normalizeTaskStatus,
    importTransactionsCSV,
    importTasksCSV,
    canInstall,
    promptInstall,
    shareAgenda,
    toast,
    repeatLabel,
    advanceBy,
    nextOccurrence,
    spawnNextOccurrence,
    completeTask,
    buildNotesMarkdown,
    filteredNotes,
    readLiveCache,
    writeLiveCache,
    clearLiveCache,
    hydrateFromLiveCache,
    relativeAge,
    fetchLiveCrypto,
    fetchLiveWeather,
    fetchLiveFx,
    focusableWithin,
    isVisibleElement,
    trapModalFocus,
    materializeRecurringTransactions,
    recurringMonthlyTotal
  };
})();
