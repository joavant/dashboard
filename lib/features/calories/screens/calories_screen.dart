import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/meal.dart';
import '../repositories/calorie_repository.dart';

final mealsProvider = FutureProvider<List<MealEntry>>((ref) async {
  return CalorieRepository.instance.todayEntries();
});

final goalProvider = FutureProvider<int>((ref) async => 2000);

class CaloriesScreen extends ConsumerStatefulWidget {
  const CaloriesScreen({super.key});
  @override
  ConsumerState<CaloriesScreen> createState() => _CaloriesScreenState();
}

class _CaloriesScreenState extends ConsumerState<CaloriesScreen> {
  final _name = TextEditingController();
  final _kcal = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(mealsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Suivi calorique')),
      body: Column(
        children: [
          const SizedBox(height: 16),
          if (async.hasError) Text('Erreur : ${async.error}'),
          async.when(
            data: (meals) {
              final sum = meals.fold(0, (s, e) => s + e.calories);
              final progress = (sum / 2000).clamp(0, 1);
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Total aujourd’hui : $sum / 2000 kcal',
                        style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 8),
                    LinearProgressIndicator(value: progress.clamp(0.0, 1.0).toDouble()),
                    const SizedBox(height: 16),
                    ...meals.map((m) => ListTile(
                          title: Text(m.name),
                          subtitle: Text('${m.calories} kcal'),
                          trailing: IconButton(
                            icon: const Icon(Icons.delete_outline),
                            onPressed: () async {
                              await CalorieRepository.instance.delete(m.id);
                              ref.invalidate(mealsProvider);
                            },
                          ),
                        )),
                  ],
                ),
              );
            },
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(child: Text('Erreur : $e')),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showAdd,
        child: const Icon(Icons.add),
      ),
    );
  }

  void _showAdd() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Ajouter un repas'),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
          TextField(controller: _name, decoration: const InputDecoration(labelText: 'Nom')),
          TextField(controller: _kcal, decoration: const InputDecoration(labelText: 'Calories'), keyboardType: TextInputType.number),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
          TextButton(
            onPressed: () async {
              final kcal = int.tryParse(_kcal.text) ?? 0;
              if (_name.text.trim().isNotEmpty && kcal > 0) {
                await CalorieRepository.instance.add(_name.text.trim(), kcal);
              }
              Navigator.pop(ctx);
            },
            child: const Text('Ajouter'),
          ),
        ],
      ),
    );
  }
}
