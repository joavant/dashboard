import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';
import '../models/meal.dart';

/// Suivi calorique : anneau énergétique, macros, hydratation, historique 7 jours
/// (étiquette « Auj. » complète) et journal des repas.
class CaloriesScreen extends ConsumerWidget {
  const CaloriesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final pct = (d.totalKcal / d.calorieTarget).clamp(0.0, 1.0).toDouble();
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            _Pair(
              left: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(title: 'Bilan énergétique du jour', trailing: Text('Objectif : ${Formatters.number(d.calorieTarget)} kcal', style: Theme.of(context).textTheme.labelSmall)),
                    Wrap(
                      spacing: 22,
                      runSpacing: 16,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        SizedBox(
                          width: 150,
                          height: 150,
                          child: Stack(alignment: Alignment.center, children: [
                            SizedBox.expand(
                              child: CircularProgressIndicator(
                                value: pct,
                                strokeWidth: 12,
                                backgroundColor: const Color(0x12FFFFFF),
                                color: GlassTokens.calories,
                                strokeCap: StrokeCap.round,
                              ),
                            ),
                            Column(mainAxisSize: MainAxisSize.min, children: [
                              Text(Formatters.number(d.remainingKcal), style: const TextStyle(fontSize: 27, fontWeight: FontWeight.w600, fontFeatures: [FontFeature.tabularFigures()])),
                              Text('kcal restantes', style: Theme.of(context).textTheme.labelSmall),
                            ]),
                          ]),
                        ),
                        SizedBox(
                          width: 230,
                          child: Column(children: [
                            MacroRow(label: 'Consommées', value: Formatters.number(d.totalKcal), progress: pct, color: GlassTokens.calories),
                            MacroRow(label: 'Protéines (4 kcal/g)', value: '${d.protein} / 150g', progress: d.protein / 150, color: GlassTokens.finance),
                            MacroRow(label: 'Glucides (4 kcal/g)', value: '${d.carbs} / 220g', progress: d.carbs / 220, color: GlassTokens.calories),
                            MacroRow(label: 'Lipides (9 kcal/g)', value: '${d.fat} / 70g', progress: d.fat / 70, color: GlassTokens.pronote),
                          ]),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              right: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(
                      title: 'Hydratation',
                      trailing: GlassButton(
                        label: "Verre d'eau",
                        icon: Icons.water_drop_outlined,
                        compact: true,
                        onPressed: () {
                          ref.read(dashboardProvider.notifier).drinkWater();
                          showToast(context, 'Hydratation : ${(d.waterGlasses + 1).clamp(0, d.waterGoal).toInt() * 250} ml');
                        },
                      ),
                    ),
                    Text('${d.waterGlasses * 250} / ${d.waterGoal * 250} ml · Touchez un verre pour enregistrer 250 ml', style: Theme.of(context).textTheme.bodySmall),
                    const SizedBox(height: 14),
                    Wrap(spacing: 8, runSpacing: 8, children: [
                      for (var i = 0; i < d.waterGoal; i++)
                        SizedBox(
                          width: 44,
                          height: 52,
                          child: Material(
                            color: Colors.transparent,
                            child: InkWell(
                              borderRadius: BorderRadius.circular(10),
                              onTap: () => ref.read(dashboardProvider.notifier).setWater(i + 1 == d.waterGlasses ? i : i + 1),
                              child: Container(
                                decoration: BoxDecoration(
                                  color: i < d.waterGlasses ? GlassTokens.tint(GlassTokens.finance, 76) : GlassTokens.fillSubtle,
                                  borderRadius: const BorderRadius.vertical(top: Radius.circular(8), bottom: Radius.circular(11)),
                                  border: Border.all(color: i < d.waterGlasses ? GlassTokens.tint(GlassTokens.finance, 165) : GlassTokens.edge, width: 1.5),
                                ),
                                child: Icon(Icons.check_rounded, size: 18, color: i < d.waterGlasses ? const Color(0xFFDBEAFE) : Colors.transparent),
                              ),
                            ),
                          ),
                        ),
                    ]),
                    const SizedBox(height: 18),
                    Text('Historique des 7 derniers jours (kcal)', style: Theme.of(context).textTheme.labelMedium),
                    const SizedBox(height: 8),
                    _SevenDayChart(meals: d.meals),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CardHeader(
                    title: 'Journal des repas',
                    trailing: GlassButton(label: 'Ajouter un aliment', compact: true, onPressed: () => _showAddMeal(context, ref)),
                  ),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      headingRowHeight: 36,
                      dataRowMinHeight: 44,
                      dataRowMaxHeight: 56,
                      columns: const [
                        DataColumn(label: Text('Repas')),
                        DataColumn(label: Text('Aliments & description')),
                        DataColumn(label: Text('Calories', textAlign: TextAlign.right)),
                        DataColumn(label: Text('Prot.', textAlign: TextAlign.right)),
                        DataColumn(label: Text('Gluc.', textAlign: TextAlign.right)),
                        DataColumn(label: Text('Lip.', textAlign: TextAlign.right)),
                        DataColumn(label: Text('Action', textAlign: TextAlign.right)),
                      ],
                      rows: [
                        for (final m in d.meals)
                          DataRow(cells: [
                            DataCell(GlassBadge(label: m.type, color: GlassTokens.calories)),
                            DataCell(ConstrainedBox(constraints: const BoxConstraints(maxWidth: 300), child: Text(m.name, style: Theme.of(context).textTheme.bodyMedium, overflow: TextOverflow.visible))),
                            DataCell(Text('${m.calories} kcal', textAlign: TextAlign.right, style: const TextStyle(fontFeatures: [FontFeature.tabularFigures()]))),
                            DataCell(Text('${m.protein}g', textAlign: TextAlign.right)),
                            DataCell(Text('${m.carbs}g', textAlign: TextAlign.right)),
                            DataCell(Text('${m.fat}g', textAlign: TextAlign.right)),
                            DataCell(IconButton(
                              onPressed: () => ref.read(dashboardProvider.notifier).deleteMeal(m.id),
                              icon: const Icon(Icons.delete_outline, size: 18),
                              color: GlassTokens.text3,
                              tooltip: 'Supprimer',
                            )),
                          ]),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        );
      },
    );
  }
}

/// Historique calorique des 7 derniers jours.
///
/// Les colonnes sont calculées à partir des repas réellement enregistrés :
/// aucun jour n'est inventé. Sans aucun repas, le module reste vide.
class _SevenDayChart extends StatelessWidget {
  const _SevenDayChart({required this.meals});
  final List<MealEntry> meals;

  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final totals = List<double>.filled(7, 0);
    for (final meal in meals) {
      final parsed = DateTime.tryParse(meal.eatenAt);
      if (parsed == null) continue;
      final day = DateTime(parsed.year, parsed.month, parsed.day);
      final diff = today.difference(day).inDays;
      if (diff < 0 || diff > 6) continue;
      totals[6 - diff] += meal.calories;
    }
    final peak = totals.fold<double>(0, (a, b) => b > a ? b : a);
    if (peak <= 0) {
      return Container(
        height: 92,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          border: Border.all(color: GlassTokens.border),
        ),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Text(
            'Aucun repas enregistré : l’historique des 7 derniers jours apparaîtra ici.',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.labelSmall,
          ),
        ),
      );
    }
    final heights = [
      for (final value in totals) value <= 0 ? 3.0 : (value / peak * 58).clamp(8.0, 58.0).toDouble(),
    ];
    final labels = ['J-6', 'J-5', 'J-4', 'J-3', 'J-2', 'Hier', 'Auj.'];
    return LayoutBuilder(builder: (context, c) {
      final barW = ((c.maxWidth - 12 * 6) / 7).clamp(14.0, 32.0).toDouble();
      return SizedBox(
        height: 92,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            for (var i = 0; i < 7; i++)
              Column(mainAxisSize: MainAxisSize.min, children: [
                Container(
                  width: barW,
                  height: heights[i],
                  decoration: BoxDecoration(
                    color: i == 6 ? GlassTokens.calories : GlassTokens.tint(GlassTokens.calories, 105),
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(4)),
                  ),
                ),
                const SizedBox(height: 6),
                Text(labels[i], style: const TextStyle(fontSize: 10.5, color: GlassTokens.text3)),
              ]),
          ],
        ),
      );
    });
  }
}

class _Pair extends StatelessWidget {
  const _Pair({required this.left, required this.right});
  final Widget left;
  final Widget right;
  @override
  Widget build(BuildContext context) {
    if (MediaQuery.sizeOf(context).width < 900) {
      return Column(children: [left, const SizedBox(height: 14), right]);
    }
    return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Expanded(child: left),
      const SizedBox(width: 14),
      Expanded(child: right),
    ]);
  }
}

void _showAddMeal(BuildContext context, WidgetRef ref) {
  final name = TextEditingController();
  final kcal = TextEditingController(text: '450');
  final protein = TextEditingController(text: '30');
  final carbs = TextEditingController(text: '45');
  var type = 'Déjeuner';
  showGlassSheet(
    context,
    title: 'Ajouter un aliment / repas',
    child: StatefulBuilder(
      builder: (ctx, setState) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          TextField(controller: name, autofocus: true, decoration: const InputDecoration(labelText: "Description de l'aliment", hintText: 'Ex: Riz basmati & blanc de dinde')),
          const SizedBox(height: 12),
          Row(children: [
            Expanded(child: DropdownButtonFormField<String>(
              initialValue: type,
              decoration: const InputDecoration(labelText: 'Repas'),
              items: const ['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'].map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
              onChanged: (v) => setState(() => type = v ?? 'Déjeuner'),
            )),
            const SizedBox(width: 10),
            Expanded(child: TextField(controller: kcal, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Calories (kcal)'))),
          ]),
          const SizedBox(height: 12),
          Row(children: [
            Expanded(child: TextField(controller: protein, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Protéines (g)'))),
            const SizedBox(width: 10),
            Expanded(child: TextField(controller: carbs, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Glucides (g)'))),
          ]),
          const SizedBox(height: 18),
          Row(mainAxisAlignment: MainAxisAlignment.end, children: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
            const SizedBox(width: 8),
            FilledButton(
              onPressed: () async {
                final k = int.tryParse(kcal.text) ?? 0;
                if (name.text.trim().isEmpty || k <= 0) return;
                await ref.read(dashboardProvider.notifier).addMeal(
                      name: name.text,
                      kcal: k,
                      type: type,
                      protein: int.tryParse(protein.text) ?? 0,
                      carbs: int.tryParse(carbs.text) ?? 0,
                    );
                if (ctx.mounted) {
                  Navigator.pop(ctx);
                  showToast(ctx, 'Repas enregistré');
                }
              },
              child: const Text('Ajouter au journal'),
            ),
          ]),
        ],
      ),
    ),
  );
}
