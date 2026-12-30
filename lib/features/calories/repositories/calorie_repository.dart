import 'package:uuid/uuid.dart';
import '../../../core/storage/database.dart';
import '../models/meal.dart';

class CalorieRepository {
  CalorieRepository._();
  static final CalorieRepository instance = CalorieRepository._();
  final _uuid = const Uuid();

  Future<List<MealEntry>> todayEntries() async {
    final db = await AppDatabase.instance.database;
    final today = DateTime.now().toIso8601String().substring(0, 10);
    final rows = await db.query(
      'meals',
      where: 'eaten_at LIKE ?',
      whereArgs: ['$today%'],
      orderBy: 'eaten_at DESC',
    );
    return rows.map(MealEntry.fromMap).toList();
  }

  Future<void> add(String name, int calories) async {
    final db = await AppDatabase.instance.database;
    final id = _uuid.v4();
    final now = DateTime.now().toIso8601String();
    await db.insert('meals', {'id': id, 'name': name, 'calories': calories, 'eaten_at': now});
  }

  Future<void> delete(String id) async {
    final db = await AppDatabase.instance.database;
    await db.delete('meals', where: 'id = ?', whereArgs: [id]);
  }
}
