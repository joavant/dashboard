import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../state/dashboard_state.dart';
import '../state/models.dart';
import '../theme/app_theme.dart';
import 'glass.dart';

/// Affiche l'état partagé de façon homogène dans les 6 vues.
class DashboardView extends ConsumerWidget {
  const DashboardView({super.key, required this.builder});

  final Widget Function(BuildContext context, WidgetRef ref, DashboardData data) builder;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ref.watch(dashboardProvider).when(
          loading: () => const Center(child: CircularProgressIndicator(color: GlassTokens.accent)),
          error: (e, _) => Center(child: Padding(padding: const EdgeInsets.all(24), child: Text('Erreur : $e', style: const TextStyle(color: GlassTokens.bad)))),
          data: (data) => builder(context, ref, data),
        );
  }
}

/// Grille KPI responsive 1 / 2 / 4 colonnes, hauteur intrinsèque (aucun débordement).
class KpiGrid extends StatelessWidget {
  const KpiGrid({super.key, required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final w = MediaQuery.sizeOf(context).width;
    final cols = w >= 1180 ? 4 : w >= 640 ? 2 : 1;
    const spacing = 12.0;
    return LayoutBuilder(
      builder: (context, constraints) {
        final itemWidth = (constraints.maxWidth - spacing * (cols - 1)) / cols;
        return Wrap(
          spacing: spacing,
          runSpacing: spacing,
          children: [for (final child in children) SizedBox(width: itemWidth, child: child)],
        );
      },
    );
  }
}

/// Bloc "label / valeur" à chiffres tabulaires.
class MacroRow extends StatelessWidget {
  const MacroRow({super.key, required this.label, required this.value, required this.progress, required this.color});

  final String label;
  final String value;
  final double progress;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Column(
        children: [
          Row(children: [
            Expanded(child: Text(label, style: Theme.of(context).textTheme.labelMedium, overflow: TextOverflow.visible)),
            Text(value, style: Theme.of(context).textTheme.labelMedium?.copyWith(color: GlassTokens.text1, fontFeatures: const [FontFeature.tabularFigures()])),
          ]),
          const SizedBox(height: 6),
          GlassMeter(value: progress, color: color),
        ],
      ),
    );
  }
}
