<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/stars/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="GitHub Stars" src="https://www.shieldcn.dev/github/stars/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/forks/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="GitHub Forks" src="https://www.shieldcn.dev/github/forks/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/watchers/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="Watchers" src="https://www.shieldcn.dev/github/watchers/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/branches/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="Branches" src="https://www.shieldcn.dev/github/branches/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/contributors/joavant/dashboard.svg?theme=emerald&amp;variant=ghost&amp;mode=dark"><img alt="Contributors" src="https://www.shieldcn.dev/github/contributors/joavant/dashboard.svg?theme=emerald&amp;variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/last-commit/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="Last commit" src="https://www.shieldcn.dev/github/last-commit/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/commits/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="Commits" src="https://www.shieldcn.dev/github/commits/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/open-issues/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="Open issues" src="https://www.shieldcn.dev/github/open-issues/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/closed-issues/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="Closed issues" src="https://www.shieldcn.dev/github/closed-issues/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/open-prs/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="Open PRs" src="https://www.shieldcn.dev/github/open-prs/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/closed-prs/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="Closed PRs" src="https://www.shieldcn.dev/github/closed-prs/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/merged-prs/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="Merged PRs" src="https://www.shieldcn.dev/github/merged-prs/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/release/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="Release" src="https://www.shieldcn.dev/github/release/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/ci/joavant/dashboard.svg?variant=secondary&amp;mode=dark"><img alt="CI" src="https://www.shieldcn.dev/github/ci/joavant/dashboard.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/license/joavant/dashboard.svg?variant=ghost&amp;mode=dark"><img alt="License" src="https://www.shieldcn.dev/github/license/joavant/dashboard.svg?variant=ghost&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/badge/Private-package-red.svg?variant=secondary&amp;mode=dark"><img alt="Private package" src="https://www.shieldcn.dev/badge/Private-package-red.svg?variant=secondary&amp;mode=light"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/badge/Package_mgr-npm-CB3837.svg?logo=npm&amp;variant=branded&amp;mode=dark"><img alt="Package mgr · npm" src="https://www.shieldcn.dev/badge/Package_mgr-npm-CB3837.svg?logo=npm&amp;variant=branded&amp;mode=light"></picture>


# Dashboard Personnel — Liquid Glass

Dashboard personnel **100 % web** (PWA) : **vue d'ensemble**, **agenda & calendrier**,
**tâches & routines**, **calories**, **crypto**, **devoirs Pronote** et **finances**.

La direction artistique *Liquid Glass* (translucidité calibrée, flou 24 px, reflet supérieur,
chiffres tabulaires) est **partagée entre la démo web et l'application Android** : les tokens
vivent dans `web-assets/styles/main.css` et `lib/core/theme/app_theme.dart`.

> **Direction du projet** : le produit est désormais une application web installable
> (PWA, hors ligne, données locales). Le chemin Android / Flutter est conservé tel quel
> dans `lib/` et `android/` comme implémentation de référence, mais **aucun effort
> supplémentaire n'y est investi** : les nouvelles fonctionnalités sont web d'abord.

---

## 1. Application web (Liquid Glass)

| Fichier | Rôle |
|---|---|
| `web-assets/index.html` | Entry point servi par GitHub Pages (chemins relatifs `styles/`, `vendor/`, `scripts/`) |
| `index.html` | même coquille, chemins préfixés `web-assets/` (ouverture directe depuis le dépôt) |
| `demo.html` | idem — point d'entrée « démo » de la showcase |
| `web-assets/styles/main.css` | tokens glass, thème, responsive, 8 modules |
| `web-assets/scripts/app.js` | état dérivé, 8 vues, interactions, modales, palette ⌘K, raccourcis, PWA |
| `web-assets/scripts/pronote.js` | client Pronote pour navigateur (BigInt RSA, MD5, session, appels chiffrés) |
| `web-assets/manifest.webmanifest` | métadonnées PWA (nom, icônes, raccourcis, display standalone) |
| `web-assets/sw.js` | service worker : coquille hors ligne, API vivantes exclues |
| `sw.js` | service worker racine (points d'entrée `index.html` / `demo.html`) |
| `web-assets/assets/` | icônes SVG + PNG 192/512 générées par `tools/make-icons.mjs` |
| `web-assets/vendor/` | `three.min.js` (0.160.0) + `gsap.min.js` (3.12.5) vendorisés pour un rendu hors-ligne identique |
| `tools/pronote-proxy.mjs` | proxy CORS local (contournement des restrictions navigateur → Pronote) |
| `tools/verify-demo.js` | harnais jsdom de la démo (**531** contrôles) |
| `tools/verify-integration.js` | harnais jsdom des parcours utilisateurs (**66** contrôles) |
| `tools/verify-proxy.mjs` | test d'intégration du proxy (**14** contrôles) |
| `tools/verify-pronote-client.mjs` | serveur Pronote mocké chiffré (**27** contrôles) |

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

**Modules (8)**

- **Vue d'ensemble** : KPI calories / crypto / patrimoine / tâches, courbes d'évolution,
  météo en direct, minuteur de concentration, agenda du jour, prochaines échéances.
- **Agenda & calendrier** : grille mensuelle (42 cases, lundi en tête), navigation par mois,
  rendez-vous modifiables (date, heure, lieu, note, couleur), fusion automatique des tâches à
  échéance et des devoirs Pronote dans le calendrier, liste des 7 prochains jours,
  **export iCalendar (.ics)** et **import .ics**.
- **Tâches & routines** : liste + Kanban (glisser-déposer), filtres priorité / catégorie,
  création / édition / suppression, date d'échéance, tableaux de bord de productivité
  (taux de complétion, avancement par priorité, charge par catégorie, échéances 7 jours).
  Les **routines** se répètent automatiquement : chaque jour, les jours ouvrés, chaque
  semaine, toutes les 2 semaines, chaque mois ou chaque année — terminer une routine en
  crée la suivante à la bonne date (fin de mois et 29 février gérés).
- **Calories** : bilan énergétique, macro-branches, hydratation, donut des macronutriments,
  conseils nutritionnels automatiques.
- **Notes** : bloc-notes local (texte, couleur, épinglage), recherche instantanée,
  aperçu sur la vue d'ensemble, export **Markdown**, recherche dans la palette ⌘K.
- **Crypto** : valorisation, PnL 24 h / non réalisé, allocation du portefeuille,
  performance par actif, cours publics CoinGecko en direct.
- **Pronote** : connexion réelle (URL, identifiant, mot de passe, proxy), devoirs,
  emploi du temps, moyennes par matière et moyenne de classe, validation des devoirs
  renvoyée au serveur. *Mode démo* explicite tant qu'aucune authentification n'a réussi.
- **Finances** : comptes, flux de trésorerie, donut par catégorie, objectifs d'épargne,
  suivi du budget mensuel (consommation, projection de fin de mois, budget restant / jour),
  taux d'épargne, convertisseur et taux de change en direct (BCE / Frankfurter).
  Les **charges récurrentes** (loyer, abonnement, salaire) se déclarent en une fois :
  chaque gabarit porte un montant, une fréquence (quotidien, jours ouvrés, hebdomadaire,
  bihebdomadaire, mensuel, annuel) et une première échéance. À chaque échéance atteinte,
  une vraie transaction est enregistrée et le gabarit passe à l'occurrence suivante ;
  la création est **idempotente** (recharger la page ne duplique rien), les échéances
  de fin de mois et du 29 février sont gérées, et une transaction ponctuelle reste
  ponctuelle (aucun gabarit créé). La vue Finances liste les prochaines occurrences
  et le **total mensuel récurrent**.

**Données en direct** (toutes sans clé ni compte, avec repli hors ligne)

| Service | Usage | Repli |
|---|---|---|
| CoinGecko | cours crypto | dernières valeurs connues |
| Open-Meteo | météo actuelle + prévisions | météo de démonstration |
| Open-Meteo Geocoding | recherche de ville par nom | coordonnées conservées |
| Frankfurter (BCE) | taux de change EUR → USD/GBP/JPY/CHF/CAD | taux de démonstration |

**Capacités web natives**

- **PWA installable** : manifeste complet, icônes 192/512 + maskable, service worker
  (coquille hors ligne, API vivantes jamais mises en cache), raccourcis d'application,
  métadonnées iOS (`apple-touch-icon`, `apple-mobile-web-app-*`).
- **Notifications du navigateur** : permission demandée explicitement, rappel des tâches
  du jour et fin de session de concentration.
- **Minuteur de concentration** : anneau de progression, reprise après expiration de l'onglet
  (`endsAt` horodaté), durée réglable.
- **Raccourcis clavier à accord** : `g` + `h/t/c/k/p/f/a` (navigation), `n` + `t/m/d/g/x/a/p/v`
  (création), `e c` (export calendrier), `r` + `p/m/t` (rafraîchir), `v k`, `t g`,
  `w` (verre d'eau), `s` (rafraîchir tout), `?` (palette), `1`–`7` (vues directes).
- **Palette de commandes ⌘K** : navigation, actions, et recherche dans les tâches, devoirs,
  événements, transactions et objectifs d'épargne.
- **Saisie en langage naturel** : « demain », « vendredi », « dans 3 jours », « 12 mars »,
  « 12/03 14h30 » sont interprétés pour les échéances de tâches et les événements.
- **Import CSV** : transactions et tâches relues depuis n'importe quel tableur —
  séparateur `;` ou `,` détecté, guillemets gérés, en-têtes français ou anglais,
  montants au format français (`-64,80`) ou international (`12.5`), doublons ignorés,
  lignes invalides signalées sans interrompre l'import.
- **Application installable** : bouton « Installer l'application » dans les réglages
  (API `beforeinstallprompt`), partage de l'agenda via l'API Web Share (repli sur le
  presse-papier) et synchronisation automatique entre onglets ouverts.
- **Suppressions annulables** :Supprimer une tâche, un événement ou un aliment
  propose « Annuler » pendant quelques secondes.
- **Portabilité des données** : export/import **JSON** (sauvegarde complète),
  export **CSV** (transactions, tâches), **import CSV** (transactions, tâches) et
  export/import **iCalendar (.ics)**.
- **Accessibilité clavier** : la modale piège le focus (Tab et Maj+Tab y restent),
  le focus revient au bouton qui l'a ouverte à la fermeture — même si la vue a été
  re-rendue entre-temps (le contrôle est retrouvé par son identité, pas par sa
  référence) — et Échap ferme toujours la fenêtre courante, sans laisser le focus
  piégé dans une modale fermée.
- **Offline-first** : tout l'état vit dans `localStorage` (clé `liquid_dashboard_data_v2`),
  la coquille est servie depuis le cache, aucune donnée n'est envoyée à un serveur.
  Les **derniers cours, la météo et les taux de change réels** sont conservés à part
  (clé `liquid_dashboard_live_v1`) et réappliqués au démarrage : hors ligne, le tableau de
  bord affiche des données réelles plutôt que le jeu de démonstration. Les libellés
  indiquent alors « Derniers prix connus · actualisés il y a 12 min ».

### Servir la démo

```bash
npm run serve          # python3 -m http.server 8080 --directory web-assets
# puis http://localhost:8080
```

---

## 2. Connexion Pronote (web)

Les serveurs Pronote n'envoient pas d'en-tête CORS : une page web ne peut donc pas
appellationner l'espace élève d'un établissement. Le proxy local relaie les requêtes
et ajoute les en-têtes nécessaires.

```bash
npm run proxy          # node tools/pronote-proxy.mjs --port 8787
# → Proxy Pronote : http://127.0.0.1:8787/pronote
```

Puis, dans la démo : **Connexion Pronote** → *Proxy Pronote* = `http://127.0.0.1:8787/pronote`.

- Le proxy **n'enregistre rien** : il ne relaie que la requête émise par le navigateur
  (URL, méthode, en-têtes, corps). Les identifiants Pronote ne quittent jamais votre poste.
- Seuls les domaines Pronote / Index Education sont acceptés
  (`PRONOTE_ALLOWED_HOSTS`, séparés par des virgules) ; toute autre cible renvoie `403`.
- Le protocole appliqué par le client web est le même que celui de l'application Flutter :
  session `Start(...)` de la page d'accueil → `FonctionParametres` → `Identification` →
  résolution du challenge → `Authentification` → `ParametresUtilisateur` → appels
  `appelfonction` chiffrés (AES-128-CBC + DEFLATE + MD5).

> Aucun identifiant n'est stocké dans le dépôt ni dans la démo publique : la connexion
> vit uniquement dans la session du navigateur.

---

## 3. Application Android (Flutter) — mode première utilisation

> L'APK publié s'ouvre désormais sur un **assistant de configuration** : plus de jeu de
> démonstration pré-installé, uniquement des pages à paramétrer.

```
lib/
├── main.dart                     # ProviderScope + SqliteDashboardStore + GoRouter (ShellRoute)
├── core/
│   ├── api/coingecko_client.dart # cours publics (lecture seule)
│   ├── capture/quick_capture.dart # analyse en langage naturel (capture rapide)
│   ├── scheduling/scheduler.dart # moteur de planification flexible (pur Dart)
│   ├── state/                    # DashboardData (snapshot immuable), DashboardController,
│   │                             #   item.dart (modèle unifié), unified_items.dart (projection)
│   ├── storage/database.dart     # SQLite v4 + SqliteDashboardStore (InMemoryDashboardStore en test)
│   ├── theme/app_theme.dart      # GlassTokens + AppTheme.dark()
│   └── widgets/                  # glass.dart, ambient_background.dart, app_shell.dart, state_view.dart
└── features/
    ├── onboarding/screens/       # assistant de première utilisation (6 pages)
    └── {today,tasks,calories,crypto,pronote,finance}/
        ├── data/                 # clients Pronote, contrôleur crypto live
        ├── screens/              # vue « Aujourd'hui » + 5 modules + feuille de connexion Pronote
        └── models/               # modèles de domaine
```

### Première utilisation (APK)

À l'installation, l'application **ne démarre pas en mode démo** : la base est créée vide
(aucun jeu de démonstration n'est injecté) et l'assistant de configuration prend le relais.

| Page | Configuration |
|---|---|
| 1 · Bienvenue | présentation des modules, aucune donnée pré-remplie |
| 2 · Profil & objectifs | prénom (accueil personnalisé), objectif calorique, objectif d'hydratation |
| 3 · Comptes bancaires | nom, type et solde de chaque compte (facultatif) |
| 4 · Portefeuille crypto | quantités détenues, prix lus en direct (facultatif) |
| 5 · Connexion Pronote | adresse de l'espace élève, identifiant, mot de passe chiffré (facultatif) |
| 6 · Récapitulatif | synthèse, validation, ou chargement explicite d'un jeu d'exemple |

- L'état « première utilisation » est persisté (`onboardingCompleted` dans la table
  `settings`) : l'assistant ne se réaffiche qu'à l'installation (ou à la mise à jour
  depuis une version qui pré-installait la démo, dont les lignes de démonstration sont
  retirées à la migration SQLite v2 → v3).
- Tant que l'assistant n'est pas terminé, le routeur redirige vers `/onboarding` : le
  tableau de bord n'est pas accessible. L'assistant reste ouvrable depuis la vue
  d'ensemble (carte « Configuration initiale ») pour reconfigurer l'application.
- Les identifiants Pronote sont chiffrés dans le keystore Android ; rien n'est stocké
  dans le dépôt.

- **Un seul état partagé** (`DashboardController` → `DashboardData`) : la vue « Aujourd'hui »
  et les 5 modules lisent les mêmes sélecteurs (KPI, totaux, planning, devoirs).
- **Coque commune** `AppShell` : header homogène, rail (≥ 840 dp) ou dock tactile (< 840 dp),
  palette de commandes, transitions douces entre les modules.
- **Verre liquide** : `GlassCard` (flou 24 px, bordure 1 px 9 %, reflet 14 %), `GlassButton`,
  `GlassChip`, `GlassSegmented`, `GlassCheckbox` 48 dp, `GlassMeter`, `GlassBadge`, `KpiCard`.
- `AmbientBackground` reproduit le champ de lueurs de la démo (`CustomPaint`, respecte
  `MediaQuery.disableAnimations`).

### Vue « Aujourd'hui » : le tout-en-un

La première destination n'est plus une juxtaposition de modules : c'est une **vue
d'exécution**. Tout ce que l'utilisateur doit faire (tâches, devoirs Pronote, captures
rapides) est **réifié dans un modèle unique** (`Item`), planifié dans la journée, puis
regroupé par **contexte d'exécution** (Bureau, École, Courses…).

| Fichier | Rôle |
|---|---|
| `lib/core/state/item.dart` | modèle unifié immuable : nature, domaine, priorité, statut, échéance, durée, énergie, contexte, heure préférée, provenance (`source` / `sourceId`) |
| `lib/core/state/unified_items.dart` | **projection** des modules vers `Item` : les tâches et les devoirs Pronote restent la source de vérité de leur module, aucune donnée n'est dupliquée |
| `lib/core/scheduling/scheduler.dart` | moteur de planification flexible (pur Dart, testable seul) |
| `lib/core/capture/quick_capture.dart` | analyse en langage naturel d'une phrase |
| `lib/features/today/screens/today_screen.dart` | la vue : prochaine action, conflits à arbitrer, blocs par contexte, reportés, KPI modules |

**Modèle unifié.** Chaque élément porte une priorité (`Critique` > `Élevé` > `Moyen` >
`Faible`), une durée, une énergie, un contexte et une provenance. Cocher une case dans la
vue « Aujourd'hui » met à jour **le module d'origine** (tâche ou devoir), pas une copie.

**Planification flexible.** Rien n'est verrouillé à une heure stricte :

1. les éléments ayant une **heure préférée** réservent leur créneau (les cours de l'emploi
   du temps, eux, sont des blocs immuables) ;
2. les autres sont placés dans le premier créneau libre de la **plage horaire de travail**
   (8 h – 20 h par défaut, réglable depuis la vue) ;
3. s'il n'y a pas de place, un élément **plus prioritaire** peut **déloger** un élément de
   priorité inférieure : priorité la plus faible d'abord, puis celui qui a le plus de
   marge de report, puis le plus récemment créé ;
4. avant tout report, l'élément déplacé est **réorganisé dans un autre créneau de la même
   journée** ;
5. s'il n'y a vraiment pas de place, l'élément est **reporté** au jour suivant, en
   **conservant sa priorité** : il est réintégré dès qu'une place se libère, sans doubler
   un travail plus prioritaire ;
6. deux éléments de **même priorité** ne peuvent pas se déplacer l'un l'autre sans
   accord : le conflit est affiché dans la vue « Aujourd'hui » et l'utilisateur tranche.

Un élément n'est jamais planifié **après** son échéance ; un élément en retard reste
visible dans la journée.

**Capture rapide.** La palette de commandes (ou le champ de capture de la vue) lit une
phrase et en déduit l'élément à créer :

| Saisie | Compréhension |
|---|---|
| `Appeler le plombier demain 10h !!` | échéance demain, heure préférée 10 h, priorité Élevée |
| `Réviser les matrices 45min` | durée 45 min |
| `Spréparer le batch cooking 2h` | durée 2 h (heure trop basse pour une horloge) |
| `Réviser les matrices 10h` / `10:30` | heure d'horloge |
| `#bureau` / `@courses` | contexte d'exécution |
| `urgent`, `important`, `!!`, `!!!` | priorité |

Le mot reconnu est **retiré** de la saisie ; les mots qui qualifient l'action (« facture »,
« réunion ») sont détectés **sans** être volés au titre.

**Persistance.** Le schéma SQLite passe en **version 4** : ajout de la table `items`
(éléments capturés) et des réglages `planStartMin`, `planEndMin`, `approvedPreemptions`.
La migration est **non destructive** : elle crée la nouvelle table et n'écrit rien d'existant.

### Connexion Pronote (Flutter)

| Fichier | Rôle |
|---|---|
| `lib/features/pronote/data/pronote_protocol.dart` | session, version serveur, appels `appelfonction` chiffrés |
| `lib/features/pronote/data/pronote_crypto.dart` | AES-128-CBC (implémentation native), MD5/SHA-256, DEFLATE, RSA PKCS#1 v1.5 |
| `lib/features/pronote/data/pronote_client.dart` | login, devoirs, emploi du temps, moyennes, validation de devoirs |
| `lib/features/pronote/data/pronote_connection.dart` | contrôleur Riverpod de connexion / synchronisation |
| `lib/features/pronote/screens/pronote_connect_sheet.dart` | feuille de saisie des identifiants (stockage chiffré) |
| `lib/core/storage/secure_storage.dart` | URL, identifiant et mot de passe dans le keystore Android |

- Les identifiants sont saisis **par l'utilisateur**, conservés dans le stockage sécurisé
  (`EncryptedSharedPreferences` / keystore) et **jamais committés**.
- AES-128 est implémenté dans le projet (sans dépendance externe) et validé par les
  vecteurs **FIPS-197** et **NIST SP 800-38A** dans `test/pronote_protocol_test.dart`.

---

## 4. CI

| Workflow | Rôle |
|---|---|
| `.github/workflows/pages.yml` | job `verify-demo` (978 contrôles jsdom + 71 contrôles de parcours + 14 proxy + 41 client Pronote + 30 service worker) puis déploiement de `web-assets/` sur GitHub Pages |
| `.github/workflows/build-apk.yml` | JDK 17 + Flutter stable → `flutter analyze`, `flutter test` (planificateur, capture rapide, projection unifiée, widgets), APK release signé, publication de la release roulante `apk-latest` |
| `.github/workflows/bootstrap-signing-key.yml` | génération de la clé de signature de publication (déposée dans les secrets du dépôt) |

La démo est publiée sur **https://joavant.github.io/dashboard/**.

---

## 4 bis. Certificat de signature de l'APK

Android refuse d'installer un APK par-dessus une installation existante si la **clé de
signature** change (ou si le `versionCode` ne progresse pas). Deux règles sont donc
appliquées :

| Règle | Mise en œuvre |
|---|---|
| Clé de signature **stable** | `android/app/build.gradle.kts` lit `android/key.properties` ; la CI restaure la clé depuis les secrets du dépôt (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). Sans ces secrets, la build retombe sur la clé **de debug** : le certificat change alors à chaque build. |
| `versionCode` croissant | `version: 1.1.0+2` dans `pubspec.yaml` (le `versionCode` est le nombre après `+`). Il doit augmenter à chaque publication. |

- La clé privée **n'est jamais versionnée** : `.gitignore` exclut `android/key.properties`,
  `android/release-keystore.p12`, `*.jks`, `*.keystore`, `*.p12`.
- Mise en place : la clé est produite par le workflow **Bootstrap signing key** (onglet
  *Actions* → *Run workflow*), qui la dépose en artefact `release-signing-key`. Chaque
  build renouvelle cet artefact : la clé ne disparaît jamais. Pour en faire une **copie
  durable** dans les secrets du dépôt (le jeton du workflow n'a pas la permission
  d'écrire dans l'API des secrets, l'installation se fait donc en local avec un compte
  administrateur) :

  ```bash
  # 1. télécharger l'artefact « release-signing-key » du dernier run (onglet Actions)
  #    puis le décompresser dans un dossier, par exemple ./cle
  tools/install-secrets.sh ./cle joavant/dashboard
  ```

  ⚠ **Ne jamais régénérer la clé** si un APK signé a déjà été publié : le certificat
  changerait et les installations existantes ne pourraient plus être mises à jour.
  `tools/generate-keystore.sh` n'est donc à utiliser que pour un projet neuf.
- L'empreinte SHA-256 du certificat est affichée par la CI à chaque build et publiée dans
  les notes de la release : elle doit rester **identique** d'une version à l'autre.
- Pour une build locale signée : la clé locale doit être identique à celle des secrets,
  sinon l'APK local ne pourra pas mettre à jour l'APK publié.
- Vérification : `apksigner verify --print-certs app-release.apk` affiche l'empreinte du
  certificat (la CI le fait à chaque build).

---

## 5. Vérification

Tout est exécuté en CI à chaque push et sur chaque pull request :

| Contrôle | Résultat |
|---|---|
| Harnais jsdom de la démo (`tools/verify-demo.js`) | **978/978** contrôles, 0 erreur console |
| Harnais de parcours (`tools/verify-integration.js`) | **71/71** contrôles |
| Test d'intégration du proxy (`tools/verify-proxy.mjs`) | **14/14** contrôles |
| Client Pronote mocké (`tools/verify-pronote-client.mjs`) | **41/41** contrôles |
| Service workers (`tools/verify-service-worker.mjs`) | **30/30** contrôles |

Le harnais de la démo couvre : tokens CSS exacts, icônes vectorielles distinctives, les 8 vues
et leur cohérence de données, la palette ⌘K au clavier, les modales d'ajout, les filtres,
le Kanban, l'hydratation, le responsive, le mode « mouvement réduit », le quota de stockage,
la persistance `localStorage`, le client Pronote embarqué, les cotations crypto en direct,
la météo et les taux de change en direct, l'agenda mensuel, la saisie de dates en langage
naturel, l'import CSV (transactions et tâches), les tâches répétées, le module Notes,
l'annulation des suppressions, la synchronisation entre onglets, l'installation PWA,
le cache des données en direct hors ligne, les analyses, le format iCalendar et le
repli hors ligne.

Le harnais de parcours couvre : persistance entre deux chargements, cycle complet d'un
événement d'agenda et d'une tâche, export/import JSON, export/import iCalendar, raccourcis
clavier à accord, minuteur de concentration et notifications, chemin d'enregistrement du
service worker sur les trois points d'entrée, état de démonstration explicite de Pronote,
saisie en langage naturel (« demain », « vendredi », « dans 3 jours », « 12 mars »).

```bash
npm i
npm run verify          # les 5 harnais
```

Le harnais des service workers ne nécessite aucun navigateur : il évalue `sw.js`
et `web-assets/sw.js` dans une machine virtuelle JavaScript munie d'un double de
l'API Cache Storage, puis vérifie le préchargement de la coquille, l'éviction
des caches obsolètes, la stratégie réseau-d'abord pour la navigation,
cache-d'abord pour les ressources statiques, l'absence de mise en cache des
appels d'API vivants (crypto, météo, taux de change) et le repli hors ligne.

En local, l'application web se lance avec :

```bash
npm run serve
```
