enum TaskStatus { todo, done, inProgress }

enum TaskPriority { low, medium, high }

class Task {
  const Task({
    required this.id,
    required this.title,
    this.status = TaskStatus.todo,
    this.priority = TaskPriority.medium,
    this.due,
    this.tag = 'Cours',
    this.createdAt,
  });

  final String id;
  final String title;
  final TaskStatus status;
  final TaskPriority priority;
  final String? due;
  final String tag;

  /// Ordre de création : départage les tâches de priorité égale (la plus
  /// récente est déplacée en premier lors d'un conflit de créneau).
  final DateTime? createdAt;

  Task copyWith({
    TaskStatus? status,
    String? title,
    TaskPriority? priority,
    String? due,
    String? tag,
    DateTime? createdAt,
  }) =>
      Task(
        id: id,
        title: title ?? this.title,
        status: status ?? this.status,
        priority: priority ?? this.priority,
        due: due ?? this.due,
        tag: tag ?? this.tag,
        createdAt: createdAt ?? this.createdAt,
      );

  bool get isDone => status == TaskStatus.done;

  String get statusName => switch (status) {
        TaskStatus.todo => 'todo',
        TaskStatus.done => 'done',
        TaskStatus.inProgress => 'in_progress',
      };

  Map<String, dynamic> toMap() => {
        'id': id,
        'title': title,
        'status': statusName,
        'priority': priority.name,
        'due': due,
        'tag': tag,
        if (createdAt != null) 'created_at': createdAt!.toIso8601String(),
      };

  static TaskStatus parseStatus(String? s) => switch (s) {
        'done' => TaskStatus.done,
        'in_progress' => TaskStatus.inProgress,
        _ => TaskStatus.todo,
      };

  static Task fromMap(Map<String, dynamic> m) => Task(
        id: m['id'] as String,
        title: m['title'] as String,
        status: parseStatus(m['status'] as String?),
        priority: TaskPriority.values.firstWhere(
          (p) => p.name == m['priority'],
          orElse: () => TaskPriority.medium,
        ),
        due: m['due'] as String?,
        tag: (m['tag'] as String?) ?? 'Cours',
        createdAt: DateTime.tryParse((m['created_at'] as String?) ?? ''),
      );
}
