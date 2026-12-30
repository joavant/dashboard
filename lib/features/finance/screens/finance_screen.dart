import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/bank_account.dart';
import '../repositories/finance_repository.dart';

final accountsProvider = FutureProvider<List<BankAccount>>((ref) async {
  return FinanceRepository.instance.all();
});

final totalProvider = FutureProvider<double>((ref) async {
  return FinanceRepository.instance.totalBalance();
});

class FinanceScreen extends ConsumerStatefulWidget {
  const FinanceScreen({super.key});
  @override
  ConsumerState<FinanceScreen> createState() => _FinanceScreenState();
}

class _FinanceScreenState extends ConsumerState<FinanceScreen> {
  final _name = TextEditingController();
  final _bal = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final accs = ref.watch(accountsProvider);
    final total = ref.watch(totalProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Finances (démo / saisie manuelle)')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Solde total (lecture seule)'),
                total.when(
                  data: (v) => Text('\$${v.toStringAsFixed(2)}',
                      style: Theme.of(context).textTheme.headlineLarge),
                  loading: () => const CircularProgressIndicator(),
                  error: (e, _) => Text('Erreur : $e'),
                ),
                const Text('Aucune clé API bancaire / PayPal n’est stockée en dur dans le dépôt.',
                    style: TextStyle(fontSize: 11)),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: accs.when(
              data: (list) => ListView.builder(
                itemCount: list.length,
                itemBuilder: (_, i) {
                  final a = list[i];
                  return ListTile(
                    title: Text(a.name),
                    subtitle: Text('${a.type.toUpperCase()} — \$${a.balance.toStringAsFixed(2)}'),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline),
                      onPressed: () async {
                        await FinanceRepository.instance.delete(a.id);
                        ref.invalidate(accountsProvider);
                        ref.invalidate(totalProvider);
                      },
                    ),
                  );
                },
              ),
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Erreur : $e')),
            ),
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
        title: const Text('Ajouter un compte (démo)'),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
          TextField(controller: _name, decoration: const InputDecoration(labelText: 'Nom du compte')),
          TextField(controller: _bal, decoration: const InputDecoration(labelText: 'Solde'), keyboardType: TextInputType.number),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
          TextButton(
            onPressed: () async {
              final bal = double.tryParse(_bal.text) ?? 0;
              if (_name.text.trim().isNotEmpty) {
                await FinanceRepository.instance.add(_name.text.trim(), bal);
                ref.invalidate(accountsProvider);
                ref.invalidate(totalProvider);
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
