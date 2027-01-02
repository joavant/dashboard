import '../../features/pronote/models/pronote_homework.dart';
import '../../features/tasks/models/task.dart';
import 'item.dart';

/// Projection des modules existants vers le modèle unifié.
///
/// Le tableau de bord « tout-en-un » ne doit pas créer de silos : les tâches,
/// les devoirs Pronote et les éléments capturés rapidement sont tous
/// réifiés sous la même forme (`Item`), afin que le planificateur et la vue
/// « Aujourd'hui » les traitent de façon identique.
///
/// Les modules restent la source de vérité de leurs données : la projection
/// est **calculée à la volée**, sans copie ni duplication en base.

/// Contexte d'exécution déduit de l'étiquette d'une tâche.
String contextForTag(String tag) {
  switch (tag) {
    case 'Cours':
    case 'Pronote':
      return 'École';
    case 'Finance':
    case 'Crypto':
      return 'Argent';
    case 'Perso':
      return 'Perso';
    case 'Dev':
      return 'Bureau';
    default:
      return 'Général';
  }
}

/// Priorité unifiée d'une tâche du module Tâches.
ItemPriority priorityForTask(TaskPriority priority) {
  switch (priority) {
    case TaskPriority.high:
      return ItemPriority.high;
    case TaskPriority.medium:
      return ItemPriority.medium;
    case TaskPriority.low:
      return ItemPriority.low;
  }
}

/// Convertit une échéance libre en date (« Aujourd'hui », « Demain »…).
DateTime? parseFlexibleDue(String? due, {DateTime? now}) {
  if (due == null) return null;
  final reference = now ?? DateTime.now();
  final today = DateTime(reference.year, reference.month, reference.day);
  final value = due.trim().toLowerCase();
  if (value.isEmpty) return null;
  if (value.contains('aujourd')) return today;
  if (value.contains('hier')) return today.subtract(const Duration(days: 1));
  if (value.contains('demain')) return today.add(const Duration(days: 1));
  if (value.contains('termin')) return null;
  return null;
}

/// Projette une tâche du module Tâches vers un élément unifié.
Item itemFromTask(Task task, {DateTime? now}) => Item(
      id: 'task:${task.id}',
      title: task.title,
      kind: ItemKind.task,
      domain: task.tag == 'Finance' || task.tag == 'Crypto' ? ItemDomain.money : ItemDomain.work,
      priority: priorityForTask(task.priority),
      status: switch (task.status) {
        TaskStatus.done => ItemStatus.done,
        TaskStatus.inProgress => ItemStatus.doing,
        TaskStatus.todo => ItemStatus.todo,
      },
      due: parseFlexibleDue(task.due, now: now),
      durationMin: 30,
      context: contextForTag(task.tag),
      source: kSourceTasks,
      sourceId: task.id,
      createdAt: task.createdAt ?? now,
    );

/// Projette un devoir Pronote vers un élément unifié.
Item itemFromHomework(PronoteHomework homework, {DateTime? now}) => Item(
      id: 'pronote:${homework.id}',
      title: homework.title,
      kind: ItemKind.task,
      domain: ItemDomain.work,
      priority: ItemPriority.high,
      status: homework.done ? ItemStatus.done : ItemStatus.todo,
      due: parseFlexibleDue(homework.dueDate, now: now),
      durationMin: 45,
      context: 'École',
      notes: homework.subject,
      source: kSourcePronote,
      sourceId: homework.id,
      createdAt: now,
    );

/// Liste unifiée : modules + éléments capturés.
///
/// L'ordre est stable : d'abord les éléments capturés (les plus récents),
/// puis les tâches, puis les devoirs. Les éléments déjà terminés sont
/// projetés **avec leur statut** : la projection est fidèle à la source, le
/// planificateur ignore ensuite tout ce qui n'est plus ouvert.
List<Item> buildUnifiedItems({
  required List<Task> tasks,
  required List<PronoteHomework> homework,
  required List<Item> items,
  DateTime? now,
}) {
  final reference = now ?? DateTime.now();
  return [
    ...items,
    ...tasks.map((t) => itemFromTask(t, now: reference)),
    ...homework.map((h) => itemFromHomework(h, now: reference)),
  ];
}

/// Regroupe les éléments par contexte d'exécution (« Bureau », « École »…).
///
/// C'est le regroupement de la vue « Aujourd'hui » : on range ensemble ce qui
/// se fait au même endroit, plutôt que par module d'origine.
Map<String, List<Item>> groupByContext(Iterable<Item> items) {
  final groups = <String, List<Item>>{};
  for (final item in items) {
    final key = item.context.trim().isEmpty ? 'Général' : item.context.trim();
    groups.putIfAbsent(key, () => <Item>[]).add(item);
  }
  return groups;
}
