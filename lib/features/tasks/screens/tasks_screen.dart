import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';
import '../models/task.dart';

/// Tâches & Routines : filtres priorités/catégories, bascule Liste/Kanban,
/// cases tactiles et ajout en feuille modale — cohérent avec la démo.
class TasksScreen extends ConsumerWidget {
  const TasksScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final filtered = d.filteredTasks;
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CardHeader(
                    title: 'Tâches & Routines',
                    subtitle: '${filtered.length} tâche${filtered.length > 1 ? 's' : ''} affichée${filtered.length > 1 ? 's' : ''} sur ${d.tasks.length}',
                    trailing: GlassButton(label: 'Nouvelle tâche', onPressed: () => _showAddTask(context, ref, d)),
                  ),
                  Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      GlassSegmented<String>(
                        value: d.tasksViewMode,
                        items: const {'list': 'Vue Liste', 'kanban': 'Vue Kanban'},
                        onChanged: (v) => ref.read(dashboardProvider.notifier).setTasksViewMode(v),
                      ),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(children: [
                          for (final e in <TaskPriority?>[null, TaskPriority.high, TaskPriority.medium, TaskPriority.low])
                            Padding(
                              padding: const EdgeInsets.only(right: 7),
                              child: GlassChip(
                                label: switch (e) {
                                  null => 'Toutes',
                                  TaskPriority.high => 'Haute',
                                  TaskPriority.medium => 'Moyenne',
                                  TaskPriority.low => 'Basse',
                                },
                                selected: d.taskPriorityFilter == e,
                                onTap: () => ref.read(dashboardProvider.notifier).setPriorityFilter(e),
                              ),
                            ),
                        ]),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(children: [
                      Padding(
                        padding: const EdgeInsets.only(right: 7),
                        child: GlassChip(
                          label: 'Toutes catégories',
                          selected: d.taskTagFilter == null || d.taskTagFilter == 'all',
                          onTap: () => ref.read(dashboardProvider.notifier).setTagFilter('all'),
                        ),
                      ),
                      for (final tag in d.taskTags)
                        Padding(
                          padding: const EdgeInsets.only(right: 7),
                          child: GlassChip(
                            label: tag,
                            selected: d.taskTagFilter == tag,
                            onTap: () => ref.read(dashboardProvider.notifier).setTagFilter(tag),
                          ),
                        ),
                    ]),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            if (d.tasksViewMode == 'list') ...[
              GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Liste des tâches (${filtered.length})', style: Theme.of(context).textTheme.titleSmall),
                    const SizedBox(height: 6),
                    if (filtered.isEmpty)
                      Padding(
                        padding: const EdgeInsets.all(24),
                        child: Center(
                          child: Text(
                            d.tasks.isEmpty
                                ? 'Aucune tâche : ajoutez votre première tâche pour commencer.'
                                : 'Aucune tâche ne correspond aux filtres',
                            style: const TextStyle(color: GlassTokens.text3, fontSize: 13),
                          ),
                        ),
                      ),
                    for (final t in filtered) _TaskRow(task: t, ref: ref),
                  ],
                ),
              ),
            ] else ...[
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    for (final col in _columns(filtered)) ...[
                      SizedBox(width: 270, child: _KanbanColumn(label: col.$1, tasks: col.$2, ref: ref)),
                      const SizedBox(width: 12),
                    ],
                  ],
                ),
              ),
            ],
          ],
        );
      },
    );
  }
}

List<(String, List<Task>)> _columns(List<Task> tasks) => [
      ('À faire', tasks.where((t) => t.status == TaskStatus.todo).toList()),
      ('En cours', tasks.where((t) => t.status == TaskStatus.inProgress).toList()),
      ('Terminé', tasks.where((t) => t.status == TaskStatus.done).toList()),
    ];

class _TaskRow extends StatelessWidget {
  const _TaskRow({required this.task, required this.ref});
  final Task task;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Color(0x0BFFFFFF)))),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            GlassCheckbox(checked: task.isDone, label: task.title, onChanged: (_) => ref.read(dashboardProvider.notifier).toggleTask(task.id)),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(task.title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w500, color: task.isDone ? GlassTokens.text3 : GlassTokens.text1), overflow: TextOverflow.visible),
                  const SizedBox(height: 4),
                  Wrap(spacing: 6, runSpacing: 4, children: [
                    _PriorityBadge(task.priority),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                      decoration: BoxDecoration(color: GlassTokens.fillSubtle, borderRadius: BorderRadius.circular(999), border: Border.all(color: GlassTokens.border)),
                      child: Text(task.tag, style: Theme.of(context).textTheme.labelSmall),
                    ),
                    Text('Échéance : ${task.due ?? ''}', style: Theme.of(context).textTheme.labelSmall),
                  ]),
                ],
              ),
            ),
            GlassButton(
              label: statusLabel(task.status),
              compact: true,
              onPressed: () => ref.read(dashboardProvider.notifier).cycleTaskStatus(task.id),
            ),
          ],
        ),
      );
}

class _KanbanColumn extends StatelessWidget {
  const _KanbanColumn({required this.label, required this.tasks, required this.ref});
  final String label;
  final List<Task> tasks;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) => GlassCard(
        padding: const EdgeInsets.all(12),
        fillColor: GlassTokens.fillSubtle,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              Expanded(child: Text(label, style: Theme.of(context).textTheme.titleSmall)),
              Text('${tasks.length}', style: Theme.of(context).textTheme.labelMedium),
            ]),
            const SizedBox(height: 10),
            if (tasks.isEmpty) const Padding(padding: EdgeInsets.symmetric(vertical: 18), child: Text('Aucune tâche', style: TextStyle(color: GlassTokens.text3, fontSize: 12))),
            for (final t in tasks) _KanbanCard(task: t, ref: ref),
          ],
        ),
      );
}

class _KanbanCard extends StatelessWidget {
  const _KanbanCard({required this.task, required this.ref});
  final Task task;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 9),
        padding: const EdgeInsets.all(12),
        decoration: GlassTokens.cardDecoration(radius: GlassTokens.radiusMd),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(spacing: 6, children: [_PriorityBadge(task.priority), Text(task.tag, style: Theme.of(context).textTheme.labelSmall)]),
            const SizedBox(height: 8),
            Text(task.title, style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500), overflow: TextOverflow.visible),
            const SizedBox(height: 10),
            Row(children: [
              Expanded(child: Text(task.due ?? '', style: Theme.of(context).textTheme.labelSmall)),
              GlassButton(label: statusLabel(task.status), compact: true, onPressed: () => ref.read(dashboardProvider.notifier).cycleTaskStatus(task.id)),
              IconButton(
                onPressed: () => ref.read(dashboardProvider.notifier).deleteTask(task.id),
                icon: const Icon(Icons.delete_outline, size: 18),
                color: GlassTokens.text3,
                visualDensity: VisualDensity.compact,
                tooltip: 'Supprimer',
              ),
            ]),
          ],
        ),
      );
}

class _PriorityBadge extends StatelessWidget {
  const _PriorityBadge(this.p);
  final TaskPriority p;
  @override
  Widget build(BuildContext context) => GlassBadge(
        label: p.name.toUpperCase(),
        color: p == TaskPriority.high ? GlassTokens.bad : p == TaskPriority.medium ? GlassTokens.warn : GlassTokens.text2,
      );
}

String statusLabel(TaskStatus s) => switch (s) {
      TaskStatus.todo => 'À faire',
      TaskStatus.inProgress => 'En cours',
      TaskStatus.done => 'Terminé',
    };

void _showAddTask(BuildContext context, WidgetRef ref, DashboardData d) {
  final title = TextEditingController();
  final tag = TextEditingController(text: 'Cours');
  final due = TextEditingController(text: 'Demain');
  var priority = TaskPriority.medium;
  showGlassSheet(
    context,
    title: 'Nouvelle Tâche',
    child: StatefulBuilder(
      builder: (ctx, setState) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          TextField(controller: title, autofocus: true, decoration: const InputDecoration(labelText: 'Titre de la tâche', hintText: 'Ex: Réviser chapitre 4')),
          const SizedBox(height: 12),
          Row(children: [
            Expanded(child: DropdownButtonFormField<TaskPriority>(
              initialValue: priority,
              decoration: const InputDecoration(labelText: 'Priorité'),
              items: const [
                DropdownMenuItem(value: TaskPriority.high, child: Text('Haute')),
                DropdownMenuItem(value: TaskPriority.medium, child: Text('Moyenne')),
                DropdownMenuItem(value: TaskPriority.low, child: Text('Basse')),
              ],
              onChanged: (v) => setState(() => priority = v ?? TaskPriority.medium),
            )),
            const SizedBox(width: 10),
            Expanded(child: TextField(controller: tag, decoration: const InputDecoration(labelText: 'Catégorie'))),
          ]),
          const SizedBox(height: 12),
          TextField(controller: due, decoration: const InputDecoration(labelText: 'Échéance')),
          const SizedBox(height: 18),
          Row(mainAxisAlignment: MainAxisAlignment.end, children: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
            const SizedBox(width: 8),
            FilledButton(
              onPressed: () async {
                if (title.text.trim().isEmpty) return;
                await ref.read(dashboardProvider.notifier).addTask(title: title.text, priority: priority, tag: tag.text, due: due.text);
                if (ctx.mounted) {
                  Navigator.pop(ctx);
                  showToast(ctx, 'Nouvelle tâche ajoutée');
                }
              },
              child: const Text('Enregistrer'),
            ),
          ]),
        ],
      ),
    ),
  );
}
