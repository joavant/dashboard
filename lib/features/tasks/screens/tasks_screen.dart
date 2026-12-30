import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/task.dart';
import '../repositories/task_repository.dart';

final tasksProvider = FutureProvider<List<Task>>((ref) async {
  return TaskRepository.instance.all();
});

class TasksScreen extends ConsumerStatefulWidget {
  const TasksScreen({super.key});
  @override
  ConsumerState<TasksScreen> createState() => _TasksScreenState();
}

class _TasksScreenState extends ConsumerState<TasksScreen> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(tasksProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Tâches & Routines')),
      body: async.when(
        data: (tasks) => ListView.builder(
          itemCount: tasks.length,
          itemBuilder: (_, i) {
            final t = tasks[i];
            return ListTile(
              leading: Checkbox(
                value: t.isDone,
                onChanged: (_) async {
                  await TaskRepository.instance.toggle(t.id);
                  ref.invalidate(tasksProvider);
                },
              ),
              title: Text(t.title,
                  style: t.isDone
                      ? const TextStyle(decoration: TextDecoration.lineThrough)
                      : null),
              trailing: IconButton(
                icon: const Icon(Icons.delete_outline),
                onPressed: () async {
                  await TaskRepository.instance.delete(t.id);
                  ref.invalidate(tasksProvider);
                },
              ),
            );
          },
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erreur : $e')),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showAdd(context),
        child: const Icon(Icons.add),
      ),
    );
  }

  void _showAdd(BuildContext context) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Nouvelle tâche'),
        content: TextField(controller: _controller, autofocus: true),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Annuler')),
          TextButton(
            onPressed: () async {
              final title = _controller.text.trim();
              if (title.isNotEmpty) {
                await TaskRepository.instance.add(title);
                _controller.clear();
                ref.invalidate(tasksProvider);
              }
              Navigator.pop(context);
            },
            child: const Text('Ajouter'),
          ),
        ],
      ),
    );
  }
}
