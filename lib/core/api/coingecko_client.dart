import 'dart:convert';
import 'package:http/http.dart' as http;

/// Résultat d'un prix (lecture seule, pas de trading).
class CryptoQuote {
  const CryptoQuote({
    required this.id,
    required this.symbol,
    required this.name,
    required this.usdPrice,
    required this.usd24hChangePct,
  });

  final String id;
  final String symbol;
  final String name;
  final double usdPrice;
  final double usd24hChangePct;
}

/// Correspondance entre les symboles affichés et les identifiants CoinGecko.
const Map<String, String> kCryptoCoinIds = {
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'SOL': 'solana',
  'USDC': 'usd-coin',
};

/// Client CoinGecko public (lecture seule : pas de clé requise pour les prix).
/// Endpoint /api/v3/coins/markets.
class CoinGeckoClient {
  CoinGeckoClient({http.Client? client}) : _client = client ?? http.Client();
  final http.Client _client;

  static const _base = 'https://api.coingecko.com';

  /// Identifiants des actifs suivis par le tableau de bord.
  static String get defaultCoinIds => kCryptoCoinIds.values.join(',');

  Future<List<CryptoQuote>> fetchMarkets({
    int vsCurrencyCode = 1,
    String? coinIds,
  }) async {
    coinIds ??= defaultCoinIds;
    final url = '$_base/api/v3/coins/markets?vs_currency=usd&ids=$coinIds';
    final response = await _client.get(Uri.parse(url));
    if (response.statusCode != 200) {
      throw Exception('CoinGecko HTTP ${response.statusCode}');
    }
    final data = jsonDecode(response.body) as List<dynamic>;
    return data.map((e) => CryptoQuote(
          id: (e['id'] as String?) ?? '',
          symbol: (e['symbol'] as String?) ?? '',
          name: (e['name'] as String?) ?? '',
          usdPrice: (e['current_price'] as num?)?.toDouble() ?? 0,
          usd24hChangePct: (e['price_change_percentage_24h'] as num?)?.toDouble() ?? 0,
        )).toList();
  }
}
