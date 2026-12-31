# Dashboard Personnel — Liquid Glass

Dashboard personnel tout-en-un : **vue d'ensemble**, **tâches & routines**, **calories**,
**crypto**, **devoirs Pronote** et **finances**.

La direction artistique *Liquid Glass* (translucidité calibrée, flou 24 px, reflet supérieur,
chiffres tabulaires) est **partagée entre la démo web et l'application Android** : les tokens
vivent dans `web-assets/styles/main.css` et `lib/core/theme/app_theme.dart`.

---

## 1. Démo web (Liquid Glass)

| Fichier | Rôle |
|---|---|
| `web-assets/index.html` | Entry point servi par GitHub Pages (chemins relatifs `styles/`, `vendor/`, `scripts/`) |
| `index.html` | même coquille, chemins préfixés `web-assets/` (ouverture directe depuis le dépôt) |
| `demo.html` | idem — point d'entrée « démo » de la showcase |
| `web-assets/styles/main.css` | tokens glass, thème, responsive |
| `web-assets/scripts/app.js` | état dérivé, 6 vues, interactions, modales, palette ⌘K, GSAP, Three.js |
| `web-assets/vendor/` | `three.min.js` (0.160.0) + `gsap.min.js` (3.12.5) vendorisés pour un rendu hors-ligne identique |

### Tokens Liquid Glass (source de vérité)

```css
--blur: 24px;
--sat: 165%;
--glass-fill: rgba(255,255,255,0.045);
--glass-border: rgba(255,255,255,0.09);
--glass-edge: rgba(255,255,255,0.14);   /* reflet inset 0 1px 0 */
```

Le mode « verre doux » (`html[data-glass="soft"]`) conserve **exactement** le flou et la
saturation, seul le voile change — la lisibilité n'est jamais sacrifiée.

### Fonctionnalités

- 6 vues cohérentes : Vue d'ensemble, Tâches, Calories, Crypto, Pronote, Finances.
- Icônes **vectorielles distinctives** par module (SVG inline, aucun emoji, aucune puce uniforme).
- Chiffres tabulaires (`font-variant-numeric: tabular-nums`) et **aucune troncature** :
  noms complets des matières sur Pronote, étiquette « Auj. » complète sur l'historique 7 jours.
- Interactions fonctionnelles : filtres de priorité/étiquette, cases à cocher, bascule
  Liste/Kanban persistée, modales (+ Tâche, + Verre d'eau, + Ajouter un aliment, + Devoir,
  + Objectif, + Transaction, + Ajouter un actif), palette de commandes ⌘K (clavier
  ↑ ↓ ↵ Échap, recherche de vues / actions / tâches / devoirs).
- Animations : transitions entre vues, stagger d'entrée, retour visuel au clic, `prefers-reduced-motion` respecté.
- Arrière-plan Three.js discret (sonde WebGL avant création du renderer) + fallback CSS.
- Persistance locale (`localStorage`, clé `liquid_dashboard_data_v2`) avec gestion du
  quota dépassé.

### Servir la démo

```bash
cd web-assets && python3 -m http.server 8080
# puis http://localhost:8080
```

---

## 2. Application Android (Flutter)

### Architecture

```
lib/
├── main.dart                     # ProviderScope + SqliteDashboardStore + GoRouter (ShellRoute)
├── core/
│   ├── api/coingecko_client.dart # cours publics (lecture seule)
│   ├── state/                    # DashboardData (snapshot immuable), DashboardController, Formatters
│   ├── storage/database.dart     # SQLite v2 + SqliteDashboardStore (InMemoryDashboardStore en test)
│   ├── theme/app_theme.dart      # GlassTokens + AppTheme.dark()
│   └── widgets/                  # glass.dart, ambient_background.dart, app_shell.dart, state_view.dart
└── features/{overview,tasks,calories,crypto,pronote,finance}/screens/
```

- **Un seul état partagé** (`DashboardController` → `DashboardData`) : la vue d'ensemble et les
  5 modules lisent les mêmes sélecteurs (KPI, totaux, planning, devoirs), ce qui garantit la
  cohérence des données entre les vues.
- **Coque commune** `AppShell` : header homogène, rail (≥ 840 dp) ou dock tactile (< 840 dp),
  palette de commandes (équivalent ⌘K), transitions douces entre les modules.
- **Verre liquide** : `GlassCard` (flou 24 px, bordure 1 px 9 %, reflet 14 %), `GlassButton`,
  `GlassChip`, `GlassSegmented`, `GlassCheckbox` 48 dp, `GlassMeter`, `GlassBadge`, `KpiCard`,
  `showGlassSheet` (feuille modale scrollable, insensible au clavier).
- **Ergonomie tactile** : zones de clic ≥ 44 dp, cibles de 48 dp, marges safe-area,
  grilles 1/2/4 colonnes sans débordement, aucun `RenderFlex` contraint en hauteur fixe.
- `AmbientBackground` reproduit le champ de lueurs de la démo (`CustomPaint`, respecte
  `MediaQuery.disableAnimations`).

### Lancer / construire

```bash
flutter pub get
flutter run                 # appareil ou émulateur Android
flutter test                # tests widgets (5 scénarios, stockage en mémoire)
flutter build apk --release
```

Le manifeste Android demande la permission `INTERNET` (cours publics, connexion Pronote) et
utilise un thème de lancement noir (`values/styles.xml`, `values-night/styles.xml`).

---

## 3. CI

| Workflow | Rôle |
|---|---|
| `.github/workflows/build-apk.yml` | JDK 17 + Flutter stable → `flutter analyze`, `flutter test` (7 tests widgets), APK release en artefact, rapport publié dans la PR |
| `.github/workflows/pages.yml` | job `verify-demo` (288 contrôles jsdom) puis déploiement de `web-assets/` sur GitHub Pages |

---

## 4. Vérification

Tout est exécuté en CI à chaque push et sur chaque pull request :

| Contrôle | Résultat |
|---|---|
| `flutter analyze` | 0 erreur, 0 warning |
| `flutter test` | **7/7** tests widgets (viewport 390 × 844) |
| `flutter build apk --release` | APK généré (≈ 52 Mo) |
| Harnais jsdom de la démo (`tools/verify-demo.js`) | **288/288** contrôles, 0 erreur console |

Le harnais de la démo couvre : tokens CSS exacts, icônes vectorielles distinctes, les 6 vues
et leur cohérence de données, la palette ⌘K au clavier, les 6 modales d'ajout, les filtres,
le Kanban, l'hydratation, le responsive, le mode « mouvement réduit », le quota de stockage
et la persistance `localStorage`.

```bash
npm i jsdom@26
node tools/verify-demo.js
```

En local, l'application se lance et se teste avec :

```bash
flutter pub get
flutter run
flutter test
```
