import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/api/coingecko_client.dart';

final cryptoProvider = FutureProvider<List<CryptoQuote>>((ref) async {
  return CoinGeckoClient().fetchMarkets();
});

class CryptoScreen extends ConsumerWidget {
  const CryptoScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final quotes = ref.watch(cryptoProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Crypto & Bourse')),
      body: quotes.when(
        data: (list) => ListView(
          children: [
            if (list.isNotEmpty)
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Prix en temps réel (CoinGecko, lecture seule)',
                        style: TextStyle(fontSize: 12)),
                    const SizedBox(height: 8),
                  ],
                ),
              ),
            for (final q in list)
              ListTile(
                leading: CircleAvatar(child: Text(q.symbol.toUpperCase()[0])),
                title: Text(q.name),
                subtitle: Text(q.symbol.toUpperCase()),
                trailing: Text('\$${q.usdPrice.toStringAsFixed(2)}',
                    style: const TextStyle(fontWeight: FontWeight.bold)),
                onTap: () {},
              ),
            const Padding(
              padding: EdgeInsets.all(16),
              child: Text('CoinGecko : API publique, pas de trading.',
                  style: TextStyle(fontSize: 11)),
            ),
          ],
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Erreur réseau : $e')),
      ),
    );
  }
}
