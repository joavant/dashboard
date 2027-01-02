import 'package:path/path.dart';
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';

import '../state/dashboard_state.dart';
import '../state/models.dart';
import '../state/item.dart';
import '../scheduling/scheduler.dart';
import '../../features/tasks/models/task.dart';
import '../../features/calories/models/meal.dart';
import '../../features/finance/models/bank_account.dart';
import '../../features/pronote/models/pronote_homework.dart';

/// Base SQLite unique du dashboard (version 4 : 5 modules + préférences +
/// assistant de première utilisation + éléments unifiés).
class AppDatabase {
  AppDatabase._privateConstructor();
  static final AppDatabase instance = AppDatabase._privateConstructor();

  static Database? _database;

  Future<Database> get database async {
    _database ??= await _initDB();
    return _database!;
  }

  Future<Database> _initDB() async {
    final dir = await getApplicationDocumentsDirectory();
    return openDatabase(
      join(dir.path, 'dashboard.db'),
      version: 4,
      onCreate: (db, version) async {
        await _createSchema(db);
        await _seedDefaults(db);
      },
      onUpgrade: (db, oldVersion, newVersion) async {
        if (oldVersion < 2) await _createSchema(db);
        if (oldVersion < 3) await _clearDemoData(db);
        // Version 4 : ajout de la table `items` (éléments unifiés).
        // La migration est **non destructive** : elle ne touche qu'aux
        // nouvelles tables, aucune donnée existante n'est modifiée ni effacée.
        if (oldVersion < 4) await _createItemsTable(db);
      },
    );
  }

  Future<void> _createSchema(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS tasks(
        id TEXT PRIMARY KEY, title TEXT NOT NULL, status TEXT DEFAULT 'todo',
        priority TEXT DEFAULT 'medium', due TEXT, tag TEXT DEFAULT 'Cours',
        sort_order INTEGER DEFAULT 0, created_at TEXT NOT NULL
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS routines(
        id TEXT PRIMARY KEY, name TEXT NOT NULL, streak INTEGER DEFAULT 0, last_done TEXT
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS meals(
        id TEXT PRIMARY KEY, name TEXT NOT NULL, calories INTEGER NOT NULL,
        eaten_at TEXT NOT NULL, type TEXT DEFAULT 'Déjeuner',
        protein INTEGER DEFAULT 0, carbs INTEGER DEFAULT 0, fat INTEGER DEFAULT 0
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS accounts(
        id TEXT PRIMARY KEY, name TEXT NOT NULL, balance REAL DEFAULT 0, type TEXT DEFAULT 'Banque'
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS transactions(
        id TEXT PRIMARY KEY, label TEXT NOT NULL, date TEXT NOT NULL,
        category TEXT NOT NULL, amount REAL NOT NULL
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS savings_goals(
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, current REAL DEFAULT 0, target REAL NOT NULL
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS crypto_positions(
        id TEXT PRIMARY KEY, symbol TEXT NOT NULL, name TEXT NOT NULL,
        price REAL NOT NULL, change24h REAL DEFAULT 0, quantity REAL NOT NULL,
        cost_basis REAL NOT NULL, history TEXT NOT NULL
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS pronote_homework(
        id TEXT PRIMARY KEY, subject TEXT NOT NULL, title TEXT NOT NULL, due_date TEXT NOT NULL, done INTEGER DEFAULT 0
      )''');
    await db.execute('''
      CREATE TABLE IF NOT EXISTS settings(
        key TEXT PRIMARY KEY, value TEXT NOT NULL
      )''');
    await _createItemsTable(db);
  }

  /// Table des éléments unifiés.
  ///
  /// Elle ne stocke que ce qui n'existe dans aucun module (les captures
  /// rapides) : les tâches et les devoirs Pronote restent la source de vérité
  /// de leur module et sont seulement *projetés* vers ce modèle. La migration
  /// est additive : aucune donnée existante n'est touchée.
  Future<void> _createItemsTable(Database db) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS items(
        id TEXT PRIMARY KEY, title TEXT NOT NULL, kind TEXT DEFAULT 'task',
        domain TEXT DEFAULT 'work', priority TEXT DEFAULT 'medium',
        status TEXT DEFAULT 'todo', due TEXT, duration_min INTEGER DEFAULT 30,
        energy INTEGER DEFAULT 2, context TEXT DEFAULT '', notes TEXT DEFAULT '',
        preferred_start_min INTEGER, created_at TEXT, defer_count INTEGER DEFAULT 0,
        source TEXT DEFAULT '', source_id TEXT
      )''');
  }

  /// Installation neuve : seuls les réglages par défaut sont écrits.
  /// Aucune donnée de démonstration n'est injectée — l'application démarre
  /// vide et l'assistant de première utilisation guide la configuration.
  Future<void> _seedDefaults(Database db) async {
    final batch = db.batch();
    batch.insert('settings', {'key': 'calorieTarget', 'value': '$kDefaultCalorieTarget'});
    batch.insert('settings', {'key': 'waterGlasses', 'value': '0'});
    batch.insert('settings', {'key': 'waterGoal', 'value': '$kDefaultWaterGoal'});
    batch.insert('settings', {'key': 'cryptoPeriod', 'value': '7J'});
    batch.insert('settings', {'key': 'tasksViewMode', 'value': 'list'});
    await batch.commit(noResult: true);
  }

  /// Migration depuis les versions antérieures : le jeu de démonstration
  /// installé d'office est retiré, pour que l'application démarre sur une
  /// installation vierge, en mode première utilisation.
  ///
  /// La suppression est **sûre** : une ligne n'est effacée que si elle est
  /// strictement identique à la ligne de démonstration d'origine (identifiant
  /// *et* contenu). Ainsi :
  /// - une ligne que l'utilisateur a modifiée (titre, solde, quantité…) est
  ///   conservée : elle est devenue sa donnée ;
  /// - les lignes créées par l'utilisateur portent un identifiant UUID, elles
  ///   ne peuvent donc jamais correspondre au jeu de démonstration.
  Future<void> _clearDemoData(Database db) async {
    final demo = defaultDashboardData();
    final batch = db.batch();

    /// Supprime la ligne si elle est encore strictement identique à la ligne
    /// de démonstration décrite par [probe] (colonnes et valeurs).
    void deleteIfIdentical(String table, String id, Map<String, Object?> probe) {
      final conditions = <String>[];
      final args = <Object?>[id];
      probe.forEach((column, value) {
        if (value == null) {
          conditions.add('$column IS NULL');
        } else {
          conditions.add('$column = ?');
          args.add(value);
        }
      });
      if (conditions.isEmpty) return;
      batch.delete(
        table,
        where: 'id = ? AND ${conditions.join(' AND ')}',
        whereArgs: args,
      );
    }

    for (final t in demo.tasks) {
      deleteIfIdentical('tasks', t.id, {
        'title': t.title,
        'status': t.statusName,
        'priority': t.priority.name,
        'due': t.due,
        'tag': t.tag,
      });
    }

    for (final m in demo.meals) {
      // `eaten_at` dépend de l'heure d'installation : il n'est pas comparé.
      deleteIfIdentical('meals', m.id, {
        'name': m.name,
        'calories': m.calories,
        'type': m.type,
      });
    }

    for (final a in demo.accounts) {
      deleteIfIdentical('accounts', a.id, {
        'name': a.name,
        'balance': a.balance,
        'type': a.type,
      });
    }

    for (final t in demo.transactions) {
      deleteIfIdentical('transactions', t.id, {
        'label': t.label,
        'date': t.date,
        'category': t.category,
        'amount': t.amount,
      });
    }

    for (final c in demo.cryptoPositions) {
      // Le prix et l'historique évoluent avec les cours en direct : seuls les
      // Champs saisis par l'utilisateur sont comparés.
      deleteIfIdentical('crypto_positions', c.id, {
        'symbol': c.symbol,
        'name': c.name,
        'quantity': c.quantity,
        'cost_basis': c.costBasis,
      });
    }

    for (final h in demo.homework) {
      // `done` évolue quand l'utilisateur coche le devoir.
      deleteIfIdentical('pronote_homework', h.id, {
        'subject': h.subject,
        'title': h.title,
        'due_date': h.dueDate,
      });
    }

    for (final g in demo.savingsGoals) {
      batch.delete(
        'savings_goals',
        where: 'name = ? AND current = ? AND target = ?',
        whereArgs: [g.name, g.current, g.target],
      );
    }

    await batch.commit(noResult: true);
  }
}

/// Persistance SQLite de l'état du dashboard (remplace l'état en mémoire en production).
class SqliteDashboardStore implements DashboardStore {
  SqliteDashboardStore({AppDatabase? db}) : _db = db ?? AppDatabase.instance;
  final AppDatabase _db;

  @override
  Future<DashboardData> load() async {
    final db = await _db.database;
    final settings = {for (final r in await db.query('settings')) r['key'] as String: r['value'] as String};

    final taskRows = await db.query('tasks', orderBy: 'sort_order DESC, created_at DESC');
    final mealRows = await db.query('meals', orderBy: 'eaten_at DESC');
    final accountRows = await db.query('accounts');
    final txRows = await db.query('transactions');
    final goalRows = await db.query('savings_goals', orderBy: 'id ASC');
    final cryptoRows = await db.query('crypto_positions');
    final hwRows = await db.query('pronote_homework');
    final itemRows = await db.query('items', orderBy: 'created_at DESC');

    return DashboardData(
      tasks: taskRows.map(Task.fromMap).toList(),
      meals: mealRows.map(MealEntry.fromMap).toList(),
      calorieTarget: int.tryParse(settings['calorieTarget'] ?? '') ?? kDefaultCalorieTarget,
      waterGlasses: int.tryParse(settings['waterGlasses'] ?? '') ?? 0,
      waterGoal: int.tryParse(settings['waterGoal'] ?? '') ?? kDefaultWaterGoal,
      cryptoPositions: cryptoRows.map((r) => CryptoPosition(
            id: r['id'] as String,
            symbol: r['symbol'] as String,
            name: r['name'] as String,
            price: (r['price'] as num).toDouble(),
            change24h: (r['change24h'] as num?)?.toDouble() ?? 0,
            quantity: (r['quantity'] as num).toDouble(),
            costBasis: (r['cost_basis'] as num?)?.toDouble() ?? 0,
            history: ((r['history'] as String?) ?? '').split(',').where((s) => s.isNotEmpty).map(double.parse).toList(),
          )).toList(),
      cryptoPeriod: settings['cryptoPeriod'] ?? '7J',
      accounts: accountRows.map(BankAccount.fromMap).toList(),
      transactions: txRows.map((r) => FinanceTransaction(
            id: r['id'] as String,
            label: r['label'] as String,
            date: r['date'] as String,
            category: r['category'] as String,
            amount: (r['amount'] as num).toDouble(),
          )).toList(),
      savingsGoals: goalRows.map((r) => SavingsGoal(
            name: r['name'] as String,
            current: (r['current'] as num).toDouble(),
            target: (r['target'] as num).toDouble(),
          )).toList(),
      // L'emploi du temps et les moyennes proviennent de Pronote : tant que
      // l'utilisateur n'est pas connecté, ces listes restent vides (aucune
      // donnée de démonstration).
      schedule: const <ScheduleSlot>[],
      homework: hwRows.map((r) => PronoteHomework(
            id: r['id'] as String,
            subject: r['subject'] as String,
            title: r['title'] as String,
            dueDate: r['due_date'] as String,
            done: (r['done'] as int?) == 1,
          )).toList(),
      grades: const <PronoteGrade>[],
      tasksViewMode: settings['tasksViewMode'] ?? 'list',
      displayName: settings['displayName'] ?? '',
      // Éléments unifiés stockés (captures rapides).
      items: itemRows.map(Item.fromMap).toList(),
      // Plage horaire de travail du planificateur.
      planStartMin: int.tryParse(settings['planStartMin'] ?? '') ?? kDefaultPlanStartMin,
      planEndMin: int.tryParse(settings['planEndMin'] ?? '') ?? kDefaultPlanEndMin,
      // Conflits de priorité équivalente validés par l'utilisateur.
      approvedPreemptions: _decodePreemptions(settings['approvedPreemptions']),
    );
  }

  @override
  Future<bool> isFirstRun() async {
    final db = await _db.database;
    final rows = await db.query('settings', where: 'key = ?', whereArgs: ['onboardingCompleted'], limit: 1);
    if (rows.isEmpty) return true;
    return rows.first['value'] != '1';
  }

  @override
  Future<void> completeOnboarding() async {
    final db = await _db.database;
    await db.insert('settings', {'key': 'onboardingCompleted', 'value': '1'}, conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> save(DashboardData d) async {
    final db = await _db.database;
    await db.transaction((tx) async {
      await tx.delete('tasks');
      await tx.delete('meals');
      await tx.delete('accounts');
      await tx.delete('transactions');
      await tx.delete('savings_goals');
      await tx.delete('crypto_positions');
      await tx.delete('pronote_homework');
      await tx.delete('items');
      for (var i = 0; i < d.tasks.length; i++) {
        // L'ordre de création est conservé : il départage les tâches de
        // priorité égale lors d'un conflit de créneau.
        final createdAt = d.tasks[i].createdAt?.toIso8601String() ?? DateTime.now().toIso8601String();
        await tx.insert('tasks', {...d.tasks[i].toMap(), 'sort_order': d.tasks.length - i, 'created_at': createdAt});
      }
      for (final m in d.meals) {
        await tx.insert('meals', m.toMap());
      }
      for (final a in d.accounts) {
        await tx.insert('accounts', a.toMap());
      }
      for (final t in d.transactions) {
        await tx.insert('transactions', {'id': t.id, 'label': t.label, 'date': t.date, 'category': t.category, 'amount': t.amount});
      }
      for (final g in d.savingsGoals) {
        await tx.insert('savings_goals', {'name': g.name, 'current': g.current, 'target': g.target});
      }
      for (final c in d.cryptoPositions) {
        await tx.insert('crypto_positions', {
          'id': c.id, 'symbol': c.symbol, 'name': c.name, 'price': c.price,
          'change24h': c.change24h, 'quantity': c.quantity, 'cost_basis': c.costBasis,
          'history': c.history.join(','),
        });
      }
      for (final h in d.homework) {
        await tx.insert('pronote_homework', {'id': h.id, 'subject': h.subject, 'title': h.title, 'due_date': h.dueDate, 'done': h.done ? 1 : 0});
      }
      for (final i in d.items) {
        await tx.insert('items', i.toMap());
      }
      await tx.insert('settings', {'key': 'calorieTarget', 'value': '${d.calorieTarget}'}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'waterGlasses', 'value': '${d.waterGlasses}'}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'waterGoal', 'value': '${d.waterGoal}'}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'cryptoPeriod', 'value': d.cryptoPeriod}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'tasksViewMode', 'value': d.tasksViewMode}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'displayName', 'value': d.displayName}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'planStartMin', 'value': '${d.planStartMin}'}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'planEndMin', 'value': '${d.planEndMin}'}, conflictAlgorithm: ConflictAlgorithm.replace);
      await tx.insert('settings', {'key': 'approvedPreemptions', 'value': _encodePreemptions(d.approvedPreemptions)}, conflictAlgorithm: ConflictAlgorithm.replace);
    });
  }
}

/// Encode les conflits validés (liste de clés séparées par des virgules).
String _encodePreemptions(Set<String> keys) => (keys.toList()..sort()).join(',');

/// Décode les conflits validés.
Set<String> _decodePreemptions(String? raw) {
  if (raw == null || raw.trim().isEmpty) return <String>{};
  return raw
      .split(',')
      .map((s) => s.trim())
      .where((s) => s.isNotEmpty)
      .toSet();
}
