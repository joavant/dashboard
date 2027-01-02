import '../../../core/api/coingecko_client.dart';

class CryptoRepository {
  CryptoRepository._();
  static final CryptoRepository instance = CryptoRepository._();
  final _client = CoinGeckoClient();

  Future<List<CryptoQuote>> fetchPrices() => _client.fetchMarkets();

  /// Cotations indexées par symbole (BTC, ETH, SOL, USDC).
  Future<Map<String, CryptoQuote>> fetchMap() async {
    final quotes = await fetchPrices();
    return {for (final q in quotes) q.symbol.toUpperCase(): q};
  }
}
