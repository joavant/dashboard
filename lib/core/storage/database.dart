import 'package:path/path.dart';
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';

/// Aide SQLite : unique base de données pour le dashboard (tâches, routines,
/// calories, finances manuelles).
class AppDatabase {
  AppDatabase._privateConstructor();
  static final AppDatabase instance = AppDatabase._privateConstructor();

  static Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB();
    return _database!;
  }

  Future<Database> _initDB() async {
    final dir = await getApplicationDocumentsDirectory();
    final path = join(dir.path, 'dashboard.db');
    return await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE tasks(
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            status TEXT DEFAULT 'todo',
            priority TEXT DEFAULT 'medium',
            due TEXT,
            created_at TEXT NOT NULL
          )
        ''');
        await db.execute('''
          CREATE TABLE routines(
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            streak INTEGER DEFAULT 0,
            last_done TEXT
          )
        ''');
        await db.execute('''
          CREATE TABLE meals(
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            calories INTEGER NOT NULL,
            eaten_at TEXT NOT NULL
          )
        ''');
        await db.execute('''
          CREATE TABLE accounts(
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            balance REAL DEFAULT 0,
            type TEXT DEFAULT 'bank'
          )
        ''');
      },
    );
  }
}
