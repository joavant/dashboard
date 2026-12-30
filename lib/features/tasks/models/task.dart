enum TaskStatus { todo, done }

enum TaskPriority { low, medium, high }

class Task {
  const Task({
    required this.id,
    required this.title,
    this.status = TaskStatus.todo,
    this.priority = TaskPriority.medium,
    this.due,
  });

  final String id;
  final String title;
  final TaskStatus status;
  final TaskPriority priority;
  final String? due;

  Task copyWith({TaskStatus? status}) => Task(
        id: id,
        title: title,
        status: status ?? this.status,
        priority: priority,
        due: due,
      );

  bool get isDone => status == TaskStatus.done;

  Map<String, dynamic> toMap() => {
        'id': id,
        'title': title,
        'status': status.name,
        'priority': priority.name,
        'due': due,
      };

  static Task fromMap(Map<String, dynamic> m) => Task(
        id: m['id'] as String,
        title: m['title'] as String,
        status: TaskStatus.values.firstWhere(
          (s) => s.name == m['status'],
          orElse: () => TaskStatus.todo,
        ),
        priority: TaskPriority.values.firstWhere(
          (p) => p.name == m['priority'],
          orElse: () => TaskPriority.medium,
        ),
        due: m['due'] as String?,
      );
}
