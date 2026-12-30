import 'package:uuid/uuid.dart';
import '../../../core/storage/database.dart';
import '../models/task.dart';

class TaskRepository {
  TaskRepository._();
  static final TaskRepository instance = TaskRepository._();
  final _uuid = const Uuid();

  Future<List<Task>> all() async {
    final db = await AppDatabase.instance.database;
    final rows = await db.query('tasks', orderBy: 'created_at DESC');
    return rows.map(Task.fromMap).toList();
  }

  Future<Task> add(String title, {TaskPriority p = TaskPriority.medium}) async {
    final db = await AppDatabase.instance.database;
    final t = Task(id: _uuid.v4(), title: title, priority: p, due: null);
    final map = t.toMap();
    map['created_at'] = DateTime.now().toIso8601String();
    await db.insert('tasks', map);
    return t;
  }

  Future<void> toggle(String id) async {
    final db = await AppDatabase.instance.database;
    final rows = await db.query('tasks', where: 'id = ?', whereArgs: [id]);
    if (rows.isEmpty) return;
    final cur = Task.fromMap(rows.first);
    final next = cur.status == TaskStatus.todo ? TaskStatus.done : TaskStatus.todo;
    await db.update('tasks', {'status': next.name}, where: 'id = ?', whereArgs: [id]);
  }

  Future<void> delete(String id) async {
    final db = await AppDatabase.instance.database;
    await db.delete('tasks', where: 'id = ?', whereArgs: [id]);
  }
}
