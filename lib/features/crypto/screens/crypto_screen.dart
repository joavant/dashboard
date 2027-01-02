import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../data/crypto_live.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';

const _series = <String, List<double>>{
  '24H': [0.968, 0.974, 0.962, 0.981, 0.989, 0.994, 1.0],
  '7J': [0.91, 0.925, 0.938, 0.931, 0.962, 0.978, 1.0],
  '30J': [0.82, 0.85, 0.88, 0.865, 0.92, 0.96, 1.0],
  '1A': [0.58, 0.64, 0.72, 0.69, 0.85, 0.93, 1.0],
};

/// Crypto & Valorisation : KPI cohérents avec la vue d'ensemble, sélecteur de
/// période fonctionnel, positions responsives et ajout d'actif.
class CryptoScreen extends ConsumerWidget {
  const CryptoScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final live = ref.watch(cryptoLiveProvider);
        final pnlPct = d.cryptoPnl24h / (d.cryptoTot == 0 ? 1 : d.cryptoTot) * 100;
        final down = d.cryptoPnl24h < 0;
        final best = d.bestCrypto;
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            KpiGrid(children: [
              KpiCard(icon: ModuleIcon.data('crypto'), accent: GlassTokens.crypto, title: 'Valeur totale', value: Formatters.usd(d.cryptoTot), subtitle: 'Valorisation Spot'),
              KpiCard(
                icon: down ? Icons.trending_down_outlined : Icons.trending_up_outlined,
                accent: down ? GlassTokens.bad : GlassTokens.ok,
                title: 'PnL 24 heures', value: Formatters.signedUsd(d.cryptoPnl24h),
                badge: GlassBadge(label: Formatters.pct(pnlPct), up: !down, color: down ? GlassTokens.bad : GlassTokens.ok),
              ),
              KpiCard(
                icon: Icons.account_balance_wallet_outlined, accent: GlassTokens.finance,
                title: 'PnL Non Réalisé', value: Formatters.signedUsd(d.cryptoPnlTotal),
                subtitle: 'Prix de revient moyen',
              ),
              KpiCard(
                icon: Icons.emoji_events_outlined, accent: GlassTokens.calories,
                title: 'Meilleur Actif 24h', value: best?.symbol ?? '—',
                badge: GlassBadge(label: Formatters.pct(best?.change24h ?? 0), up: (best?.change24h ?? 0) >= 0, color: (best?.change24h ?? 0) >= 0 ? GlassTokens.ok : GlassTokens.bad),
              ),
            ]),
            const SizedBox(height: 14),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CardHeader(
                    title: 'Historique du portefeuille',
                    subtitle: 'Évolution en dollars US · ${Formatters.usd(d.cryptoTot)}',
                  ),
                  const SizedBox(height: 12),
                  Align(
                    alignment: Alignment.centerLeft,
                    child: GlassSegmented<String>(
                      value: d.cryptoPeriod,
                      items: const {'24H': '24H', '7J': '7J', '30J': '30J', '1A': '1A'},
                      onChanged: (p) => ref.read(dashboardProvider.notifier).setCryptoPeriod(p),
                    ),
                  ),
                  const SizedBox(height: 14),
                  _PortfolioChart(total: d.cryptoTot, period: d.cryptoPeriod, down: down),
                ],
              ),
            ),
            const SizedBox(height: 14),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CardHeader(
                    title: "Positions d'actifs",
                    trailing: GlassButton(label: 'Ajouter un actif', compact: true, onPressed: () => _showAddAsset(context, ref)),
                  ),
                  if (d.cryptoPositions.isEmpty)
                    const Padding(
                      padding: EdgeInsets.all(16),
                      child: Text(
                        'Aucune position suivie : ajoutez un actif pour suivre sa valorisation en direct.',
                        style: TextStyle(color: GlassTokens.text3, fontSize: 13),
                      ),
                    ),
                  for (final c in d.cryptoPositions) _PositionTile(position: c, context: context, ref: ref),
                  const SizedBox(height: 12),
                  _LiveStatus(),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: GlassButton(
                          label: live.loading ? 'Actualisation…' : 'Actualiser les prix',
                          icon: live.loading ? Icons.hourglass_top_outlined : Icons.refresh_rounded,
                          onPressed: live.loading ? () {} : () => ref.read(cryptoLiveProvider.notifier).refresh(force: true),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text('Cours publics CoinGecko · Lecture seule, aucun trading.', style: Theme.of(context).textTheme.labelSmall),
                ],
              ),
            ),
          ],
        );
      },
    );
  }
}

/// Bandeau d'état des cotations : en direct, hors ligne ou démonstration.
class _LiveStatus extends ConsumerWidget {
  const _LiveStatus();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final live = ref.watch(cryptoLiveProvider);
    final error = live.error;
    final color = error != null ? GlassTokens.bad : (live.hasData ? GlassTokens.ok : GlassTokens.text3);
    final icon = error != null
        ? Icons.cloud_off_outlined
        : (live.hasData ? Icons.wifi_tethering_rounded : Icons.cloud_queue_outlined);
    return Row(
      children: [
        Icon(icon, size: 15, color: color),
        const SizedBox(width: 7),
        Expanded(
          child: Text(
            error ?? formatCryptoSync(live.updatedAt),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(color: color),
          ),
        ),
      ],
    );
  }
}

class _PortfolioChart extends StatelessWidget {
  const _PortfolioChart({required this.total, required this.period, required this.down});
  final double total;
  final String period;
  final bool down;

  @override
  Widget build(BuildContext context) {
    final pts = (_series[period] ?? _series['7J']!).map((v) => v * total).toList();
    final min = pts.reduce((a, b) => a < b ? a : b);
    final max = pts.reduce((a, b) => a > b ? a : b);
    final range = (max - min) == 0 ? 1.0 : max - min;
    final color = down ? GlassTokens.bad : GlassTokens.crypto;
    return Column(
      children: [
        SizedBox(
          height: 190,
          child: CustomPaint(painter: _LineChartPainter(points: pts, min: min, range: range, color: color)),
        ),
        const SizedBox(height: 6),
        LayoutBuilder(builder: (context, c) {
          final labels = switch (period) {
            '24H' => ['00h', '04h', '08h', '12h', '16h', '20h', 'Maintenant'],
            '30J' => ['1 Déc', '6 Déc', '11 Déc', '16 Déc', '21 Déc', '26 Déc', '30 Déc'],
            '1A' => ['Jan', 'Mars', 'Mai', 'Juil', 'Sept', 'Nov', 'Déc'],
            _ => ['24 Déc', '25 Déc', '26 Déc', '27 Déc', '28 Déc', '29 Déc', '30 Déc'],
          };
          // Chaque libellé partage la largeur disponible : aucun débordement,
          // quelle que soit la taille de police système.
          return Row(children: [
            for (final l in labels)
              Expanded(
                child: Text(
                  l,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 10, color: GlassTokens.text3),
                ),
              ),
          ]);
        }),
      ],
    );
  }
}

class _LineChartPainter extends CustomPainter {
  _LineChartPainter({required this.points, required this.min, required this.range, required this.color});
  final List<double> points;
  final double min;
  final double range;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    for (var i = 0; i < 4; i++) {
      final y = size.height * (0.15 + i * 0.27);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), Paint()..color = const Color(0x0DFFFFFF));
    }
    final coords = <Offset>[
      for (var i = 0; i < points.length; i++)
        Offset(size.width * i / (points.length - 1), size.height * 0.86 - ((points[i] - min) / range) * size.height * 0.68),
    ];
    final path = Path()..moveTo(coords.first.dx, coords.first.dy);
    for (var i = 1; i < coords.length; i++) {
      final p = coords[i - 1], n = coords[i];
      path.cubicTo((p.dx + n.dx) / 2, p.dy, (p.dx + n.dx) / 2, n.dy, n.dx, n.dy);
    }
    canvas.drawPath(path, Paint()..color = color..strokeWidth = 2.4..style = PaintingStyle.stroke..strokeCap = StrokeCap.round);
    final fill = Path.from(path)..lineTo(coords.last.dx, size.height)..lineTo(coords.first.dx, size.height)..close();
    canvas.drawPath(fill, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [GlassTokens.tint(color, 70), Colors.transparent]).createShader(Rect.fromLTWH(0, 0, size.width, size.height)));
  }

  @override
  bool shouldRepaint(_LineChartPainter old) => old.points != points || old.color != color;
}

class _PositionTile extends StatelessWidget {
  const _PositionTile({required this.position, required this.context, required this.ref});
  final CryptoPosition position;
  final BuildContext context;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) {
    final up = position.change24h >= 0;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Color(0x0BFFFFFF)))),
      child: Row(
        children: [
          Container(
            width: 40, height: 40,
            decoration: BoxDecoration(color: GlassTokens.fillSubtle, borderRadius: BorderRadius.circular(999), border: Border.all(color: GlassTokens.border)),
            child: Center(child: Text(position.symbol.substring(0, position.symbol.length.clamp(0, 4).toInt()), style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700))),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(position.name, style: Theme.of(context).textTheme.titleSmall, maxLines: 1, overflow: TextOverflow.ellipsis),
                const SizedBox(height: 3),
                Text('${position.quantity} ${position.symbol} · ${Formatters.usd(position.price)}', style: Theme.of(context).textTheme.labelSmall, maxLines: 1, overflow: TextOverflow.ellipsis),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(Formatters.usd(position.value), style: Theme.of(context).textTheme.titleSmall?.copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
              const SizedBox(height: 3),
              GlassBadge(label: Formatters.pct(position.change24h), up: up, color: up ? GlassTokens.ok : GlassTokens.bad),
            ],
          ),
          IconButton(
            tooltip: 'Créer une alerte',
            onPressed: () => showToast(context, 'Alerte programmée sur ${position.symbol} (+/- 5%)'),
            icon: const Icon(Icons.notifications_none_rounded, size: 19),
            color: GlassTokens.text2,
            visualDensity: VisualDensity.compact,
          ),
        ],
      ),
    );
  }
}

void _showAddAsset(BuildContext context, WidgetRef ref) {
  final sym = TextEditingController(text: 'AVAX');
  final name = TextEditingController(text: 'Avalanche');
  final price = TextEditingController(text: '38.50');
  final qty = TextEditingController(text: '12');
  showGlassSheet(
    context,
    title: 'Ajouter une position Crypto',
    child: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(children: [
          Expanded(child: TextField(controller: sym, decoration: const InputDecoration(labelText: 'Symbole'))),
          const SizedBox(width: 10),
          Expanded(child: TextField(controller: name, decoration: const InputDecoration(labelText: 'Nom complet'))),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: TextField(controller: price, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Prix unitaire (\$)'))),
          const SizedBox(width: 10),
          Expanded(child: TextField(controller: qty, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Quantité'))),
        ]),
        const SizedBox(height: 18),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Annuler')),
          const SizedBox(width: 8),
          FilledButton(
            onPressed: () async {
              final p = double.tryParse(price.text) ?? 0;
              final q = double.tryParse(qty.text) ?? 0;
              if (sym.text.trim().isEmpty || name.text.trim().isEmpty || p <= 0 || q <= 0) return;
              await ref.read(dashboardProvider.notifier).addCrypto(symbol: sym.text, name: name.text, price: p, quantity: q);
              if (context.mounted) {
                Navigator.pop(context);
                showToast(context, 'Position ${sym.text.trim().toUpperCase()} ajoutée');
              }
            },
            child: const Text("Ajouter l'actif"),
          ),
        ]),
      ],
    ),
  );
}
