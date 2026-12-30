class PronoteHomework {
  const PronoteHomework({
    required this.id,
    required this.subject,
    required this.title,
    required this.dueDate,
    this.done = false,
  });

  final String id;
  final String subject;
  final String title;
  final String dueDate;
  final bool done;

  PronoteHomework copyWith({bool? done}) => PronoteHomework(
        id: id,
        subject: subject,
        title: title,
        dueDate: dueDate,
        done: done ?? this.done,
      );
}
