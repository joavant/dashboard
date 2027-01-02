import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';

import 'models.dart';
import 'item.dart';
import '../api/coingecko_client.dart';
import '../capture/quick_capture.dart';
import '../theme/app_theme.dart';
import '../../features/tasks/models/task.dart';
import '../../features/calories/models/meal.dart';
import '../../features/finance/models/bank_account.dart';
import '../../features/pronote/models/pronote_homework.dart';

const _uuid = Uuid();

/// Objectif calorique par défaut (utilisé tant que l'utilisateur n'a pas
/// choisi son propre objectif pendant l'assistant de première utilisation).
const int kDefaultCalorieTarget = 2200;

/// Objectif d'hydratation par défaut (nombre de verres de 250 ml).
const int kDefaultWaterGoal = 8;

/// Formation par défaut alignée sur les données de la démo web.
DashboardData defaultDashboardData() => DashboardData(
      tasks: [
        Task(id: 't1', title: "Rendre projet d'algorithmique", due: "Aujourd'hui", priority: TaskPriority.high, tag: 'Cours', status: TaskStatus.todo),
        Task(id: 't2', title: 'Réviser interrogation Maths (matrices)', due: 'Demain', priority: TaskPriority.high, tag: 'Pronote', status: TaskStatus.todo),
        Task(id: 't3', title: 'Préparer batch cooking semaine', due: 'Ce soir', priority: TaskPriority.medium, tag: 'Perso', status: TaskStatus.inProgress),
        Task(id: 't4', title: 'Analyser rééquilibrage portefeuille BTC/SOL', due: '2 janv.', priority: TaskPriority.low, tag: 'Crypto', status: TaskStatus.inProgress),
        Task(id: 't5', title: 'Vérifier prélèvement automatique loyer', due: '3 janv.', priority: TaskPriority.medium, tag: 'Finance', status: TaskStatus.done),
        Task(id: 't6', title: 'Acheter cahier de travaux pratiques', due: 'Hier', priority: TaskPriority.low, tag: 'Cours', status: TaskStatus.done),
        Task(id: 't7', title: 'Mise à jour application mobile GitHub', due: 'Terminé', priority: TaskPriority.high, tag: 'Dev', status: TaskStatus.done),
      ],
      meals: [
        MealEntry(id: 'm1', type: 'Petit-déjeuner', name: 'Flocons d’avoine, banane & lait d’amande', calories: 430, protein: 18, carbs: 68, fat: 9, eatenAt: DateTime.now().toIso8601String()),
        MealEntry(id: 'm2', type: 'Déjeuner', name: 'Poulet grillé, quinoa & légumes rôtis', calories: 620, protein: 48, carbs: 54, fat: 16, eatenAt: DateTime.now().toIso8601String()),
        MealEntry(id: 'm3', type: 'Collation', name: 'Yaourt grec 0% & poignée d’amandes', calories: 220, protein: 17, carbs: 8, fat: 12, eatenAt: DateTime.now().toIso8601String()),
        MealEntry(id: 'm4', type: 'Dîner', name: 'Pavé de saumon, riz basmati & brocolis', calories: 540, protein: 39, carbs: 46, fat: 19, eatenAt: DateTime.now().toIso8601String()),
      ],
      calorieTarget: 2200,
      waterGlasses: 5,
      waterGoal: 8,
      cryptoPositions: [
        CryptoPosition(id: 'btc', symbol: 'BTC', name: 'Bitcoin', price: 92450, change24h: 2.34, quantity: 0.32, costBasis: 78100, history: const [89, 90.2, 91, 90.8, 91.9, 92.45]),
        CryptoPosition(id: 'eth', symbol: 'ETH', name: 'Ethereum', price: 3420, change24h: -0.82, quantity: 2.4, costBasis: 2980, history: const [3.48, 3.46, 3.42, 3.45, 3.41, 3.42]),
        CryptoPosition(id: 'sol', symbol: 'SOL', name: 'Solana', price: 186.4, change24h: 5.62, quantity: 18.5, costBasis: 142, history: const [172, 174, 179, 181, 183, 186.4]),
        CryptoPosition(id: 'usdc', symbol: 'USDC', name: 'USD Coin', price: 1.0, change24h: 0.01, quantity: 1540, costBasis: 1.0, history: const [1, 1, 1, 1, 1, 1]),
      ],
      cryptoPeriod: '7J',
      accounts: [
        BankAccount(id: 'acc1', name: 'Compte Courant BNP', balance: 2430.50, type: 'Banque'),
        BankAccount(id: 'acc2', name: 'Livret A (Épargne)', balance: 8500.00, type: 'Épargne'),
        BankAccount(id: 'acc3', name: 'PayPal Solde', balance: 184.20, type: 'PayPal'),
      ],
      transactions: [
        FinanceTransaction(id: 'tx1', label: 'Supermarché Bio', date: '30 Déc', category: 'Alimentation', amount: -64.80),
        FinanceTransaction(id: 'tx2', label: 'Virement Bourse CROUS', date: '28 Déc', category: 'Revenu', amount: 520.00),
        FinanceTransaction(id: 'tx3', label: 'Abonnement Salle de sport', date: '27 Déc', category: 'Loisirs', amount: -34.99),
        FinanceTransaction(id: 'tx4', label: 'Recharge Pass Transport', date: '26 Déc', category: 'Transport', amount: -42.00),
        FinanceTransaction(id: 'tx5', label: 'Remboursement Restaurant (Léo)', date: '25 Déc', category: 'Revenu', amount: 22.50),
        FinanceTransaction(id: 'tx6', label: 'Pharmacie Centrale', date: '23 Déc', category: 'Santé', amount: -18.40),
      ],
      savingsGoals: [
        SavingsGoal(name: 'Fonds d’urgence (3 mois)', current: 3800, target: 5000),
        SavingsGoal(name: 'Prochain MacBook Pro M4', current: 1450, target: 2200),
        SavingsGoal(name: 'Voyage Japon Été 2027', current: 920, target: 2500),
      ],
      schedule: [
        ScheduleSlot(time: '08h30 - 10h20', subject: 'Mathématiques Expertes', room: 'Salle B204', professor: 'M. Roche', accent: GlassTokens.tasksArgb),
        ScheduleSlot(time: '10h35 - 12h25', subject: 'Physique-Chimie', room: 'Labo P03', professor: 'Mme Valois', accent: GlassTokens.financeArgb),
        ScheduleSlot(time: '13h30 - 15h20', subject: 'Informatique & Numérique', room: 'Salle Info 2', professor: 'M. Chen', accent: GlassTokens.cryptoArgb),
        ScheduleSlot(time: '15h35 - 17h25', subject: 'Anglais LV1', room: 'Salle A101', professor: 'Mme Taylor', accent: GlassTokens.pronoteArgb),
      ],
      homework: [
        PronoteHomework(id: 'h1', subject: 'Mathématiques', title: 'Exercices 42 à 45 page 188 (Espaces vectoriels)', dueDate: 'Demain (31 Déc)', done: false),
        PronoteHomework(id: 'h2', subject: 'Physique', title: 'Compte-rendu TP Spectrométrie de masse', dueDate: '3 Janvier', done: false),
        PronoteHomework(id: 'h3', subject: 'Informatique', title: 'Implémentation de l’algorithme Dijkstra en Python', dueDate: '5 Janvier', done: false),
        PronoteHomework(id: 'h4', subject: 'Philosophie', title: 'Lecture chapitre III : Le désir et la conscience', dueDate: '6 Janvier', done: true),
      ],
      grades: [
        PronoteGrade(subject: 'Informatique & Numérique', average: 17.8, lastGrade: '18.5/20', coefficient: 6),
        PronoteGrade(subject: 'Mathématiques Expertes', average: 15.6, lastGrade: '16.0/20', coefficient: 7),
        PronoteGrade(subject: 'Physique-Chimie', average: 14.9, lastGrade: '15.5/20', coefficient: 6),
        PronoteGrade(subject: 'Anglais LV1', average: 16.4, lastGrade: '17.0/20', coefficient: 3),
        PronoteGrade(subject: 'Philosophie', average: 13.8, lastGrade: '14.0/20', coefficient: 4),
      ],
      tasksViewMode: 'list',
    );

/// Données d'une installation neuve : aucun jeu de démonstration, seuls les
/// réglages par défaut sont présents. C'est l'état de l'application après
/// installation, avant la configuration faite dans l'assistant.
DashboardData emptyDashboardData() => DashboardData(
      tasks: const <Task>[],
      meals: const <MealEntry>[],
      calorieTarget: kDefaultCalorieTarget,
      waterGlasses: 0,
      waterGoal: kDefaultWaterGoal,
      cryptoPositions: const <CryptoPosition>[],
      cryptoPeriod: '7J',
      accounts: const <BankAccount>[],
      transactions: const <FinanceTransaction>[],
      savingsGoals: const <SavingsGoal>[],
      schedule: const <ScheduleSlot>[],
      homework: const <PronoteHomework>[],
      grades: const <PronoteGrade>[],
      tasksViewMode: 'list',
    );

/// Abstraction de persistance : SQLite en production, mémoire pour les tests widgets.
abstract class DashboardStore {
  Future<DashboardData> load();
  Future<void> save(DashboardData data);

  /// L'application n'a-t-elle jamais été configurée (première utilisation) ?
  Future<bool> isFirstRun();

  /// Marque l'assistant de première utilisation comme terminé.
  Future<void> completeOnboarding();
}

class InMemoryDashboardStore implements DashboardStore {
  InMemoryDashboardStore({DashboardData? initial, this.firstRun = false})
      : _data = initial ?? defaultDashboardData();

  DashboardData _data;

  /// L'application est-elle à son premier lancement (assistant à faire) ?
  final bool firstRun;
  bool _onboardingDone = false;

  @override
  Future<DashboardData> load() async => _data;
  @override
  Future<void> save(DashboardData data) async => _data = data;
  @override
  Future<bool> isFirstRun() async => firstRun && !_onboardingDone;
  @override
  Future<void> completeOnboarding() async => _onboardingDone = true;
}

final dashboardStoreProvider = Provider<DashboardStore>((ref) => InMemoryDashboardStore());

/// Contrôleur du statut « première utilisation ».
///
/// Tant que l'assistant n'est pas terminé, l'application affiche les pages de
/// configuration au lieu du tableau de bord (et ne montre aucune donnée de
/// démonstration).
class FirstRunController extends StateNotifier<bool> {
  FirstRunController(super.initial);

  /// L'assistant est terminé : le tableau de bord devient accessible.
  void complete() => state = false;
}

final firstRunProvider = StateNotifierProvider<FirstRunController, bool>((ref) {
  return FirstRunController(false);
});

final dashboardProvider = StateNotifierProvider<DashboardController, AsyncValue<DashboardData>>((ref) {
  return DashboardController(ref.watch(dashboardStoreProvider));
});

class DashboardController extends StateNotifier<AsyncValue<DashboardData>> {
  DashboardController(this._store) : super(const AsyncLoading()) {
    _init();
  }

  final DashboardStore _store;

  Future<void> _init() async {
    try {
      state = AsyncData(await _store.load());
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }

  DashboardData? get peak => state.asData?.value;

  Future<void> _update(DashboardData Function(DashboardData) updater) async {
    final current = peak;
    if (current == null) return;
    final next = updater(current);
    state = AsyncData(next);
    try {
      await _store.save(next);
    } catch (_) {
      // Les données restent disponibles en mémoire si le stockage échoue.
    }
  }

  Future<void> toggleTask(String id) => _update((d) => d.copyWith(
        tasks: [
          for (final t in d.tasks)
            if (t.id == id)
              t.copyWith(status: t.isDone ? TaskStatus.todo : TaskStatus.done)
            else
              t,
        ],
      ));

  Future<void> cycleTaskStatus(String id) => _update((d) => d.copyWith(
        tasks: [
          for (final t in d.tasks)
            if (t.id == id)
              t.copyWith(
                status: switch (t.status) {
                  TaskStatus.todo => TaskStatus.inProgress,
                  TaskStatus.inProgress => TaskStatus.done,
                  TaskStatus.done => TaskStatus.todo,
                },
              )
            else
              t,
        ],
      ));

  Future<void> addTask({required String title, TaskPriority priority = TaskPriority.medium, String tag = 'Cours', String due = 'Demain'}) =>
      _update((d) => d.copyWith(tasks: [
            Task(id: _uuid.v4(), title: title.trim(), priority: priority, tag: tag.trim().isEmpty ? 'Général' : tag.trim(), due: due.trim().isEmpty ? 'Aujourd’hui' : due.trim(), createdAt: DateTime.now()),
            ...d.tasks,
          ]));

  Future<void> deleteTask(String id) => _update((d) => d.copyWith(tasks: d.tasks.where((t) => t.id != id).toList()));
  Future<void> setPriorityFilter(TaskPriority? p) => _update((d) => d.copyWith(clearPriorityFilter: p == null, taskPriorityFilter: p));
  Future<void> setTagFilter(String? tag) => _update((d) => d.copyWith(clearTagFilter: tag == null || tag == 'all', taskTagFilter: tag));
  Future<void> setTasksViewMode(String mode) => _update((d) => d.copyWith(tasksViewMode: mode));

  Future<void> toggleHomework(String id) => _update((d) => d.copyWith(
        homework: [for (final h in d.homework) if (h.id == id) h.copyWith(done: !h.done) else h],
      ));

  Future<void> addHomework({required String subject, required String title, String due = 'Bientôt'}) => _update((d) => d.copyWith(
        homework: [PronoteHomework(id: _uuid.v4(), subject: subject.trim(), title: title.trim(), dueDate: due.trim().isEmpty ? 'Bientôt' : due.trim()), ...d.homework],
      ));

  Future<void> setWater(int glasses) => _update((d) => d.copyWith(waterGlasses: glasses.clamp(0, d.waterGoal).toInt()));

  Future<void> drinkWater() => _update((d) => d.copyWith(waterGlasses: (d.waterGlasses + 1).clamp(0, d.waterGoal).toInt()));

  // --- Éléments unifiés (« tout-en-un ») -----------------------------------

  /// Ajoute un élément unifié stocké (capture rapide).
  Future<void> addItem(Item item) =>
      _update((d) => d.copyWith(items: [item, ...d.items]));

  /// Capture une phrase en langage naturel et l'ajoute aux éléments unifiés.
  ///
  /// Le retour permet à l'interface d'afficher ce qui a été compris (titre
  /// nettoyé, priorité, durée, échéance).
  Future<Item> captureQuick(String text) async {
    final parsed = parseCapture(text);
    final item = parsed.toItem(id: _uuid.v4());
    await addItem(item);
    return item;
  }

  /// Bascule l'état d'un élément unifié stocké.
  Future<void> toggleItem(String id) => _update((d) => d.copyWith(
        items: [
          for (final i in d.items)
            if (i.id == id)
              i.copyWith(status: i.isDone ? ItemStatus.todo : ItemStatus.done)
            else
              i,
        ],
      ));

  /// Supprime un élément unifié stocké.
  Future<void> deleteItem(String id) =>
      _update((d) => d.copyWith(items: d.items.where((i) => i.id != id).toList()));

  /// Bascule n'importe quel élément unifié, quelle que soit sa provenance.
  ///
  /// Les tâches et les devoirs Pronote restent la source de vérité de leur
  /// module : on modifie la source, pas une copie.
  Future<void> toggleUnifiedItem(Item item) async {
    final sourceId = item.sourceId;
    if (sourceId == null) {
      await toggleItem(item.id);
      return;
    }
    if (item.source == kSourceTasks) {
      await toggleTask(sourceId);
    } else if (item.source == kSourcePronote) {
      await toggleHomework(sourceId);
    } else {
      await toggleItem(item.id);
    }
  }

  /// Plage horaire de travail (minutes depuis minuit) utilisée par le
  /// planificateur pour réorganiser les événements flexibles.
  Future<void> setPlanRange(int startMin, int endMin) => _update((d) {
        final start = startMin.clamp(0, 24 * 60 - 30);
        final end = endMin.clamp(start + 30, 24 * 60);
        return d.copyWith(planStartMin: start, planEndMin: end);
      });

  /// Valide un conflit de priorité équivalente : l'utilisateur autorise
  /// l'élément à prendre la place de l'autre.
  Future<void> approvePreemption(String key) =>
      _update((d) => d.copyWith(approvedPreemptions: {...d.approvedPreemptions, key}));

  Future<void> addMeal({required String name, required int kcal, String type = 'Déjeuner', int protein = 0, int carbs = 0}) =>
      _update((d) => d.copyWith(meals: [
            ...d.meals,
            MealEntry(
              id: _uuid.v4(),
              name: name.trim(),
              calories: kcal,
              type: type,
              protein: protein,
              carbs: carbs,
              fat: ((kcal - protein * 4 - carbs * 4) / 9).round().clamp(0, 999).toInt(),
              eatenAt: DateTime.now().toIso8601String(),
            ),
          ]));

  Future<void> deleteMeal(String id) => _update((d) => d.copyWith(meals: d.meals.where((m) => m.id != id).toList()));
  Future<void> setCryptoPeriod(String p) => _update((d) => d.copyWith(cryptoPeriod: p));

  Future<void> addCrypto({required String symbol, required String name, required double price, required double quantity}) =>
      _update((d) => d.copyWith(cryptoPositions: [
            ...d.cryptoPositions,
            CryptoPosition(
              id: _uuid.v4(),
              symbol: symbol.trim().toUpperCase(),
              name: name.trim(),
              price: price,
              change24h: 1.25,
              quantity: quantity,
              costBasis: price * 0.9,
              history: [price * 0.95, price * 0.98, price],
            ),
          ]));

  Future<void> addTransaction({required String label, required double amount, String category = 'Divers', String? accountId}) =>
      _update((d) {
        final accId = accountId ?? (d.accounts.isEmpty ? null : d.accounts.first.id);
        return d.copyWith(
          transactions: [
            FinanceTransaction(id: _uuid.v4(), label: label.trim(), date: Formatters.shortDate(), category: category.trim().isEmpty ? 'Divers' : category.trim(), amount: amount),
            ...d.transactions,
          ],
          accounts: [
            for (final a in d.accounts)
              if (a.id == accId) BankAccount(id: a.id, name: a.name, type: a.type, balance: (a.balance + amount * 100).roundToDouble() / 100)
              else a,
          ],
        );
      });

  Future<void> addSavingsGoal({required String name, required double current, required double target}) =>
      _update((d) => d.copyWith(savingsGoals: [...d.savingsGoals, SavingsGoal(name: name.trim(), current: current, target: target)]));

  // --- Configuration de première utilisation ------------------------------

  /// Prénom affiché dans l'accueil (vide si non renseigné).
  Future<void> setDisplayName(String name) =>
      _update((d) => d.copyWith(displayName: name.trim()));

  /// Objectif calorique quotidien.
  Future<void> setCalorieTarget(int kcal) =>
      _update((d) => d.copyWith(calorieTarget: kcal.clamp(800, 6000)));

  /// Objectif d'hydratation (nombre de verres de 250 ml).
  Future<void> setWaterGoal(int glasses) =>
      _update((d) => d.copyWith(waterGoal: glasses.clamp(2, 20)));

  /// Ajoute un compte bancaire saisi pendant l'assistant.
  Future<void> addAccount({required String name, required double balance, String type = 'Banque'}) =>
      _update((d) => d.copyWith(accounts: [
            ...d.accounts,
            BankAccount(id: _uuid.v4(), name: name.trim().isEmpty ? 'Compte' : name.trim(), type: type, balance: balance),
          ]));

  /// Ajoute une position crypto (le prix est récupéré en direct ensuite).
  Future<void> addCryptoHolding({required String symbol, required String name, required double quantity}) =>
      _update((d) => d.copyWith(cryptoPositions: [
            ...d.cryptoPositions,
            CryptoPosition(
              id: _uuid.v4(),
              symbol: symbol.trim().toUpperCase(),
              name: name.trim(),
              price: 0,
              change24h: 0,
              quantity: quantity,
              costBasis: 0,
              history: const [0, 0, 0, 0, 0],
            ),
          ]));

  /// Charge le jeu de données de démonstration (choix explicite de
  /// l'utilisateur dans l'assistant).
  Future<void> loadDemoData() =>
      _update((d) => defaultDashboardData().copyWith(displayName: d.displayName));

  /// Applique les cotations crypto en direct aux positions existantes.
  ///
  /// Les positions sans correspondance avec l'API conservent leur valeur
  /// (l'utilisateur peut suivre des actifs hors des indices suivis).
  Future<void> applyLiveCryptoQuotes(Map<String, CryptoQuote> quotes) =>
      _update((d) => d.copyWith(
            cryptoPositions: [
              for (final position in d.cryptoPositions)
                _applyQuote(position, quotes),
            ],
          ));

  static CryptoPosition _applyQuote(CryptoPosition position, Map<String, CryptoQuote> quotes) {
    final quote = quotes[position.symbol.toUpperCase()];
    if (quote == null || quote.usdPrice <= 0) return position;
    return position.copyWith(
      price: quote.usdPrice,
      change24h: quote.usd24hChangePct,
      history: [...position.history.skip(position.history.length - 5), quote.usdPrice],
    );
  }

  /// Applique les données synchronisées depuis Pronote (devoirs, emploi du
  /// temps, moyennes). Les champs non fournis sont conservés.
  Future<void> applyPronoteData({
    List<PronoteHomework>? homework,
    List<ScheduleSlot>? schedule,
    List<PronoteGrade>? grades,
  }) =>
      _update((d) => d.copyWith(
            homework: homework ?? d.homework,
            schedule: schedule ?? d.schedule,
            grades: grades ?? d.grades,
          ));
}

// --- Formatteurs partagés (fr-FR / USD, chiffres tabulaires) ---

/// Initialise les données de localisation `intl` (dates et symboles numériques).
///
/// Les symboles de `fr_FR` ne sont pas chargés par défaut : sans cet appel,
/// `DateFormat` lève une `LocaleDataException` au premier affichage de date
/// (en-tête de l'application, historique…). L'initialisation est faite ici pour
/// être valable dans l'app comme dans les tests.
void initializeFormatters() {
  // Les symboles numériques `intl` sont directement disponibles ; seule la
  // table des dates doit être initialisée.
  initializeDateFormatting('fr_FR', null);
}

abstract final class Formatters {
  static bool _localeReady = false;

  static void _ensureLocale() {
    if (_localeReady) return;
    _localeReady = true;
    initializeFormatters();
  }

  static final _eur = _build(() => NumberFormat.currency(locale: 'fr_FR', symbol: '€', decimalDigits: 2));
  static final _usd = _build(() => NumberFormat.currency(locale: 'en_US', symbol: '\$', decimalDigits: 2));
  static final _num = _build(() => NumberFormat.decimalPattern('fr_FR'));
  static final _date = _build(() => DateFormat('EEEE d MMMM', 'fr_FR'));
  static final _short = _build(() => DateFormat('d MMM', 'fr_FR'));

  static T _build<T>(T Function() factory) {
    _ensureLocale();
    return factory();
  }

  static String eur(double n) => _eur.format(n);
  static String usd(double n) => _usd.format(n);
  static String number(num n) => _num.format(n);
  static String signedEur(double n) => '${n > 0 ? '+' : ''}${eur(n)}';
  static String signedUsd(double n) => '${n > 0 ? '+' : ''}${usd(n)}';
  static String pct(double n, [int digits = 2]) => '${n > 0 ? '+' : ''}${n.toStringAsFixed(digits)}%';
  static String today() {
    final s = _date.format(DateTime.now());
    return s.substring(0, 1).toUpperCase() + s.substring(1);
  }
  static String shortDate() {
    final s = _short.format(DateTime.now()).replaceAll('.', '');
    return s.substring(0, 1).toUpperCase() + s.substring(1);
  }
}

void showToast(BuildContext context, String message) {
  ScaffoldMessenger.maybeOf(context)?.hideCurrentSnackBar();
  ScaffoldMessenger.maybeOf(context)?.showSnackBar(
    SnackBar(content: Row(children: [const Icon(Icons.check_circle_outline, size: 17, color: GlassTokens.ok), const SizedBox(width: 9), Expanded(child: Text(message))]), duration: const Duration(seconds: 2)),
  );
}
