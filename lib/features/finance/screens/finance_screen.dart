import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';

const _donutColors = [GlassTokens.finance, GlassTokens.calories, GlassTokens.crypto, GlassTokens.pronote, GlassTokens.tasks, GlassTokens.bad];

/// Finances : solde, revenus/dépenses, répartition, objectifs et transactions.
/// L'ajout d'une transaction met à jour le compte sélectionné et donc le solde.
class FinanceScreen extends ConsumerWidget {
  const FinanceScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final categories = <String, double>{};
        for (final t in d.transactions.where((t) => t.amount < 0)) {
          categories[t.category] = (categories[t.category] ?? 0) + t.amount.abs();
        }
        final catList = categories.entries.toList()..sort((a, b) => b.value.compareTo(a.value));
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            if (d.accounts.isEmpty)
              const Padding(padding: EdgeInsets.only(bottom: 14), child: _NoAccountCard()),
            KpiGrid(children: [
              KpiCard(icon: ModuleIcon.data('finance'), accent: GlassTokens.finance, title: 'Solde total', value: Formatters.eur(d.balanceTotal), subtitle: '${d.accounts.length} comptes'),
              KpiCard(icon: Icons.trending_up_outlined, accent: GlassTokens.ok, title: 'Revenus (Décembre)', value: Formatters.eur(d.income), subtitle: '${d.transactions.where((t) => t.amount > 0).length} opérations créditées'),
              KpiCard(icon: Icons.trending_down_outlined, accent: GlassTokens.bad, title: 'Dépenses (Décembre)', value: Formatters.eur(d.expenses), subtitle: '${d.transactions.where((t) => t.amount < 0).length} opérations débitées'),
              KpiCard(icon: Icons.savings_outlined, accent: GlassTokens.accent, title: 'Épargne de précaution', value: Formatters.eur(d.savingsBalance), subtitle: 'Comptes épargne'),
            ]),
            const SizedBox(height: 14),
            _Pair(
              left: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const CardHeader(title: 'Flux de trésorerie', subtitle: 'Revenus vs Dépenses'),
                    _CashflowChart(data: d),
                    const SizedBox(height: 8),
                    const Wrap(spacing: 16, children: [
                      _LegendDot(color: GlassTokens.finance, label: 'Revenus'),
                      _LegendDot(color: GlassTokens.bad, label: 'Dépenses'),
                    ]),
                  ],
                ),
              ),
              right: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const CardHeader(title: 'Répartition par catégories', subtitle: 'Ce mois'),
                    if (catList.isEmpty)
                      const Padding(padding: EdgeInsets.all(20), child: Text('Aucune dépense enregistrée', style: TextStyle(color: GlassTokens.text3, fontSize: 13)))
                    else
                      Wrap(
                        spacing: 18,
                        runSpacing: 12,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          SizedBox(
                            width: 130,
                            height: 130,
                            child: CustomPaint(painter: _DonutChart(entries: catList)),
                          ),
                          SizedBox(
                            width: 175,
                            child: Column(children: [
                              for (var i = 0; i < catList.length; i++)
                                Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 3),
                                  child: Row(children: [
                                    Container(width: 9, height: 9, decoration: BoxDecoration(color: _donutColors[i % _donutColors.length], borderRadius: BorderRadius.circular(3))),
                                    const SizedBox(width: 8),
                                    Expanded(child: Text(catList[i].key, style: Theme.of(context).textTheme.labelMedium, overflow: TextOverflow.visible)),
                                    Text('${(catList[i].value / catList.map((e) => e.value).reduce((a, b) => a + b) * 100).round()}%', style: Theme.of(context).textTheme.labelMedium?.copyWith(color: GlassTokens.text1)),
                                  ]),
                                ),
                            ]),
                          ),
                        ],
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            _Pair(
              leftFlex: 10,
              rightFlex: 17,
              left: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(
                      title: "Objectifs d'épargne",
                      trailing: GlassButton(label: 'Objectif', compact: true, onPressed: () => _showAddGoal(context, ref)),
                    ),
                    for (final g in d.savingsGoals) ...[
                      const SizedBox(height: 7),
                      Row(children: [
                        Expanded(child: Text(g.name, style: Theme.of(context).textTheme.labelMedium?.copyWith(color: GlassTokens.text1), overflow: TextOverflow.visible)),
                        Text('${Formatters.eur(g.current)} / ${Formatters.eur(g.target)}', style: Theme.of(context).textTheme.labelSmall),
                      ]),
                      const SizedBox(height: 6),
                      GlassMeter(value: g.target == 0 ? 0.0 : g.current / g.target, color: GlassTokens.finance),
                    ],
                  ],
                ),
              ),
              right: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(
                      title: 'Transactions récentes',
                      trailing: GlassButton(label: 'Transaction', compact: true, onPressed: () => _showAddTransaction(context, ref, d)),
                    ),
                    for (final t in d.transactions) ...[
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        child: Row(children: [
                          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(t.label, style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600), overflow: TextOverflow.visible),
                            const SizedBox(height: 3),
                            Wrap(spacing: 8, children: [
                              Text(t.date, style: Theme.of(context).textTheme.labelSmall),
                              GlassBadge(label: t.category),
                            ]),
                          ])),
                          const SizedBox(width: 8),
                          Text(Formatters.signedEur(t.amount), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: t.amount > 0 ? GlassTokens.ok : GlassTokens.text1, fontFeatures: const [FontFeature.tabularFigures()])),
                        ]),
                      ),
                      const Divider(height: 1),
                    ],
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

/// Aucun compte saisi : le module ne peut rien afficher sans compte.
class _NoAccountCard extends StatelessWidget {
  const _NoAccountCard();

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const CardHeader(
            title: 'Aucun compte bancaire',
            subtitle: 'Vos soldes apparaîtront ici dès que vous aurez ajouté un compte',
            trailing: GlassBadge(label: 'À configurer', color: GlassTokens.accent),
          ),
          const SizedBox(height: 10),
          GlassButton(
            label: 'Ouvrir l’assistant',
            icon: Icons.tune_rounded,
            primary: true,
            onPressed: () => context.go('/onboarding'),
          ),
        ],
      ),
    );
  }
}

class _LegendDot extends StatelessWidget {
  const _LegendDot({required this.color, required this.label});
  final Color color;
  final String label;
  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [
        Container(width: 8, height: 8, decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2))),
        const SizedBox(width: 6),
        Text(label, style: const TextStyle(fontSize: 11.5, color: GlassTokens.text2)),
      ]);
}

/// Mois regroupés : uniquement les mois réellement présents dans les
/// transactions saisies par l'utilisateur (aucun historique inventé).
class _CashflowMonth {
  const _CashflowMonth(this.label, this.income, this.expenses);
  final String label;
  final double income;
  final double expenses;
}

/// Abréviations de mois utilisées par les dates saisies (« 30 déc. »).
const _frenchMonths = [
  'janv', 'févr', 'mars', 'avr', 'mai', 'juin',
  'juil', 'août', 'sept', 'oct', 'nov', 'déc',
];

/// Regroupe les transactions par mois et renvoie les 6 derniers mois
/// présents dans les données (liste vide si aucune transaction).
List<_CashflowMonth> _buildCashflow(List<FinanceTransaction> transactions) {
  final income = <int, double>{};
  final expenses = <int, double>{};
  for (final t in transactions) {
    final token = t.date.trim().split(RegExp(r'\s+')).last.toLowerCase().replaceAll('.', '');
    final index = _frenchMonths.indexWhere((m) => token == m || token.startsWith(m));
    if (index < 0) continue;
    if (t.amount >= 0) {
      income[index] = (income[index] ?? 0) + t.amount;
    } else {
      expenses[index] = (expenses[index] ?? 0) + t.amount.abs();
    }
  }
  final indexes = {...income.keys, ...expenses.keys}.toList()..sort();
  return indexes
      .skip(math.max(0, indexes.length - 6))
      .map((i) => _CashflowMonth(
            _frenchMonths[i][0].toUpperCase() + _frenchMonths[i].substring(1),
            income[i] ?? 0,
            expenses[i] ?? 0,
          ))
      .toList();
}

class _CashflowChart extends StatelessWidget {
  const _CashflowChart({required this.data});
  final DashboardData data;
  @override
  Widget build(BuildContext context) {
    final months = _buildCashflow(data.transactions);
    if (months.isEmpty) {
      // Aucune opération saisie : aucun historique n'est inventé.
      return Container(
        height: 165,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          border: Border.all(color: GlassTokens.border),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Text(
            'Aucune opération enregistrée : l’historique apparaîtra ici dès votre première transaction.',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.labelSmall,
          ),
        ),
      );
    }
    final max = months.map((m) => math.max(m.income, m.expenses)).reduce(math.max);
    final scale = max <= 0 ? 1.0 : max;
    return SizedBox(
      height: 165,
      child: LayoutBuilder(builder: (context, c) {
        final step = c.maxWidth / months.length;
        return Stack(children: [
          for (var i = 0; i < months.length; i++) ...[
            Positioned(
              left: i * step + step * 0.12,
              bottom: 22,
              child: Container(
                width: (step - 10) / 2,
                height: (months[i].income / scale) * 115,
                decoration: BoxDecoration(color: GlassTokens.finance, borderRadius: const BorderRadius.vertical(top: Radius.circular(3))),
              ),
            ),
            Positioned(
              left: i * step + step * 0.52,
              bottom: 22,
              child: Container(
                width: (step - 10) / 2,
                height: (months[i].expenses / scale) * 115,
                decoration: BoxDecoration(color: GlassTokens.bad, borderRadius: const BorderRadius.vertical(top: Radius.circular(3))),
              ),
            ),
            Positioned(left: i * step, bottom: 0, child: SizedBox(width: step, child: Center(child: Text(months[i].label, style: const TextStyle(fontSize: 10, color: GlassTokens.text3))))),
          ],
        ]);
      }),
    );
  }
}

class _DonutChart extends CustomPainter {
  _DonutChart({required this.entries});
  final List<MapEntry<String, double>> entries;

  @override
  void paint(Canvas canvas, Size size) {
    final total = entries.map((e) => e.value).reduce((a, b) => a + b);
    final center = Offset(size.width / 2, size.height / 2);
    final rect = Rect.fromCircle(center: center, radius: size.width * 0.38);
    var start = -math.pi / 2;
    for (var i = 0; i < entries.length; i++) {
      final sweep = entries[i].value / total * math.pi * 2;
      canvas.drawArc(rect, start, sweep - 0.02, false, Paint()..color = _donutColors[i % _donutColors.length]..strokeWidth = 14..style = PaintingStyle.stroke..strokeCap = StrokeCap.butt);
      start += sweep;
    }
  }

  @override
  bool shouldRepaint(_DonutChart old) => old.entries != entries;
}

class _Pair extends StatelessWidget {
  const _Pair({required this.left, required this.right, this.leftFlex = 17, this.rightFlex = 10});
  final Widget left;
  final Widget right;
  final int leftFlex;
  final int rightFlex;
  @override
  Widget build(BuildContext context) {
    if (MediaQuery.sizeOf(context).width < 900) {
      return Column(children: [left, const SizedBox(height: 14), right]);
    }
    return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Expanded(flex: leftFlex, child: left),
      const SizedBox(width: 14),
      Expanded(flex: rightFlex, child: right),
    ]);
  }
}

void _showAddTransaction(BuildContext context, WidgetRef ref, DashboardData d) {
  final label = TextEditingController();
  final cat = TextEditingController(text: 'Alimentation');
  final amt = TextEditingController(text: '-12.50');
  String? accountId = d.accounts.isEmpty ? null : d.accounts.first.id;
  showGlassSheet(
    context,
    title: 'Nouvelle Transaction',
    child: StatefulBuilder(builder: (ctx, setState) => Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: label, autofocus: true, decoration: const InputDecoration(labelText: 'Description', hintText: 'Ex: Déjeuner boulangerie')),
            const SizedBox(height: 12),
            Row(children: [
              Expanded(child: TextField(controller: cat, decoration: const InputDecoration(labelText: 'Catégorie'))),
              const SizedBox(width: 10),
              Expanded(child: TextField(controller: amt, keyboardType: const TextInputType.numberWithOptions(decimal: true, signed: true), decoration: const InputDecoration(labelText: 'Montant EUR'))),
            ]),
            const SizedBox(height: 12),
            if (d.accounts.isNotEmpty)
              DropdownButtonFormField<String>(
                initialValue: accountId,
                decoration: const InputDecoration(labelText: 'Compte'),
                items: [for (final a in d.accounts) DropdownMenuItem(value: a.id, child: Text(a.name))],
                onChanged: (v) => setState(() => accountId = v),
              ),
            const SizedBox(height: 18),
            Row(mainAxisAlignment: MainAxisAlignment.end, children: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: () async {
                  final amount = double.tryParse(amt.text.replaceAll(',', '.')) ?? 0;
                  if (label.text.trim().isEmpty || amount == 0) return;
                  await ref.read(dashboardProvider.notifier).addTransaction(label: label.text, amount: amount, category: cat.text, accountId: accountId);
                  if (ctx.mounted) {
                    Navigator.pop(ctx);
                    showToast(ctx, 'Transaction ajoutée');
                  }
                },
                child: const Text('Enregistrer'),
              ),
            ]),
          ],
        )),
  );
}

void _showAddGoal(BuildContext context, WidgetRef ref) {
  final name = TextEditingController();
  final cur = TextEditingController(text: '200');
  final tgt = TextEditingController(text: '1500');
  showGlassSheet(
    context,
    title: "Nouvel Objectif d'épargne",
    child: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        TextField(controller: name, autofocus: true, decoration: const InputDecoration(labelText: "Nom de l'objectif", hintText: 'Ex: Permis de conduire')),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: TextField(controller: cur, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Actuel (€)'))),
          const SizedBox(width: 10),
          Expanded(child: TextField(controller: tgt, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Cible (€)'))),
        ]),
        const SizedBox(height: 18),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Annuler')),
          const SizedBox(width: 8),
          FilledButton(
            onPressed: () async {
              final target = double.tryParse(tgt.text) ?? 0;
              if (name.text.trim().isEmpty || target <= 0) return;
              await ref.read(dashboardProvider.notifier).addSavingsGoal(name: name.text, current: double.tryParse(cur.text) ?? 0, target: target);
              if (context.mounted) {
                Navigator.pop(context);
                showToast(context, 'Objectif créé');
              }
            },
            child: const Text('Créer'),
          ),
        ]),
      ],
    ),
  );
}
