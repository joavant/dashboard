import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/storage/secure_storage.dart';

final secureStorageProvider = Provider<SecureStorage>((ref) => SecureStorage.instance);

class PronoteScreen extends ConsumerWidget {
  const PronoteScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final secure = ref.watch(secureStorageProvider);
    final login = ref.watch(
      FutureProvider<String?>((ref) async => secure.getPronoteLogin()),
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Devoirs Pronote')),
      body: Column(
        children: [
          const Padding(
            padding: EdgeInsets.all(16),
            child: Text(
              'Pronote n’a pas d’API publique. La connexion non officielle '
              '(scraping) peut violer les conditions d’utilisation et '
              'fragiliser le client selon les changements du site. '
              'Mode sûr : saisie manuelle.',
              style: TextStyle(fontSize: 12),
            ),
          ),
          Expanded(
            child: login.when(
              data: (v) => Center(child: Text(v == null ? 'Non connecté' : 'Connecté')),
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Erreur : $e')),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                const Text('Saisie manuelle des devoirs à venir'),
                const SizedBox(height: 8),
                TextField(
                  decoration: const InputDecoration(labelText: 'Titre du devoir'),
                ),
                const SizedBox(height: 8),
                const TextField(
                  decoration: InputDecoration(labelText: 'Date d’échéance (AAAA-MM-JJ)'),
                ),
                const SizedBox(height: 8),
                TextButton(
                  onPressed: () {
                    // À implémenter : ajout à une table locale.
                  },
                  child: const Text('Ajouter'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
