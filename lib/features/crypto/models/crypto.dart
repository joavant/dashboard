class CryptoAsset {
  const CryptoAsset({required this.id, required this.name, required this.amount});

  final String id;
  final String name;
  final double amount;
}

class CryptoPrice {
  const CryptoPrice({required this.id, required this.priceUsd, required this.change24h});

  final String id;
  final double priceUsd;
  final double change24h;

  double get valueUsd => priceUsd;
}

class CryptoPortfolio {
  static const _assets = [
    CryptoAsset(id: 'bitcoin', name: 'Bitcoin', amount: 0.0),
    CryptoAsset(id: 'ethereum', name: 'Ethereum', amount: 0.0),
    CryptoAsset(id: 'solana', name: 'Solana', amount: 0.0),
    CryptoAsset(id: 'usd-coin', name: 'USDC', amount: 0.0),
  ];

  static List<CryptoAsset> get assets => _assets;
  static double totalValue(List<CryptoPrice> prices) {
    double sum = 0;
    for (final a in _assets) {
      final p = prices.firstWhere((pr) => pr.id == a.id, orElse: () => CryptoPrice(id: a.id, priceUsd: 0, change24h: 0));
      sum += p.priceUsd * a.amount;
    }
    return sum;
  }
}
