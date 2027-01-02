import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';
import '../../pronote/models/pronote_homework.dart';
import '../../tasks/models/task.dart';

/// Vue d'ensemble : 4 KPI partagés avec les modules, graphique patrimoine,
/// prochain cours & devoirs, nutrition, hydratation et tâches prioritaires.
class OverviewScreen extends ConsumerWidget {
  const OverviewScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
        children: [
          if (d.tasks.isEmpty && d.meals.isEmpty && d.accounts.isEmpty && d.cryptoPositions.isEmpty && d.transactions.isEmpty)
            const Padding(padding: EdgeInsets.only(bottom: 14), child: _SetupCard()),
          KpiGrid(children: [
            KpiCard(
              icon: ModuleIcon.data('calories'), accent: GlassTokens.calories,
              title: 'Calories restantes', value: '${Formatters.number(d.remainingKcal)} kcal',
              subtitle: '${Formatters.number(d.totalKcal)} / ${Formatters.number(d.calorieTarget)} consommées',
              onTap: () => context.go('/calories'),
            ),
            KpiCard(
              icon: ModuleIcon.data('crypto'), accent: GlassTokens.crypto,
              title: 'Portefeuille Crypto', value: Formatters.usd(d.cryptoTot),
              badge: GlassBadge(
                label: '${Formatters.pct(d.cryptoPnl24h / (d.cryptoTot == 0 ? 1 : d.cryptoTot))} 24h',
                up: d.cryptoPnl24h >= 0,
                color: d.cryptoPnl24h >= 0 ? GlassTokens.ok : GlassTokens.bad,
              ),
              onTap: () => context.go('/crypto'),
            ),
            KpiCard(
              icon: ModuleIcon.data('finance'), accent: GlassTokens.finance,
              title: 'Solde des comptes', value: Formatters.eur(d.balanceTotal),
              subtitle: '${d.accounts.length} comptes synchronisés',
              onTap: () => context.go('/finance'),
            ),
            KpiCard(
              icon: ModuleIcon.data('tasks'), accent: GlassTokens.tasks,
              title: 'Tâches du jour', value: '${d.tasksDone} / ${d.tasks.length}',
              subtitle: '${d.tasks.length - d.tasksDone} restantes à faire',
              onTap: () => context.go('/tasks'),
            ),
          ]),
          const SizedBox(height: 14),
          _Pair(
            left: _PatrimoineCard(d),
            right: _PronoteExpress(context, ref, d),
          ),
          const SizedBox(height: 14),
          _Pair(
            left: _NutritionCard(context, ref, d),
            right: _TopTasksCard(context, ref, d),
          ),
        ],
      ),
    );
  }
}

/// Carte d'invitation à la configuration : affichée tant que l'application
/// n'a aucune donnée (installation neuve ou assistant ignoré).
class _SetupCard extends StatelessWidget {
  const _SetupCard();

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Configuration initiale',
            subtitle: 'Aucune donnée pour le moment',
            trailing: const GlassBadge(label: 'À configurer', color: GlassTokens.accent),
          ),
          Text(
            'Ouvrez l’assistant pour renseigner vos objectifs, vos comptes et votre connexion Pronote.',
            style: Theme.of(context).textTheme.bodySmall,
          ),
          const SizedBox(height: 12),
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

/// Dispose deux cartes côte à côte sur grand écran, empilées sans débordement sur mobile.
class _Pair extends StatelessWidget {
  const _Pair({required this.left, required this.right});
  final Widget left;
  final Widget right;

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    if (!wide) {
      return Column(children: [left, SizedBox(height: 14, child: Container()), right]);
    }
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(flex: 17, child: left),
        const SizedBox(width: 14),
        Expanded(flex: 10, child: right),
      ],
    );
  }
}

class _PatrimoineCard extends StatelessWidget {
  const _PatrimoineCard(this.d);
  final DashboardData d;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Évolution du patrimoine & revenus',
            trailing: const GlassChip(label: '6 derniers mois', selected: true, onTap: null),
          ),
          SizedBox(
            height: 150,
            child: CustomPaint(painter: _WealthChartPainter(fin: d.balanceTotal, crypto: d.cryptoTot)),
          ),
          const SizedBox(height: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _LegendDot(color: GlassTokens.finance, label: 'Épargne & Banque · ${Formatters.eur(d.balanceTotal)}'),
              const SizedBox(height: 4),
              _LegendDot(color: GlassTokens.crypto, label: 'Portefeuille Crypto · ${Formatters.usd(d.cryptoTot)}'),
            ],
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
  Widget build(BuildContext context) => Row(children: [
        Container(width: 8, height: 8, decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2))),
        const SizedBox(width: 6),
        Expanded(
          child: Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 11.5, color: GlassTokens.text2),
          ),
        ),
      ]);
}

class _WealthChartPainter extends CustomPainter {
  _WealthChartPainter({required this.fin, required this.crypto});
  final double fin;
  final double crypto;

  @override
  void paint(Canvas canvas, Size size) {
    final grid = Paint()..color = const Color(0x0DFFFFFF)..strokeWidth = 1;
    for (var i = 0; i < 4; i++) {
      final y = size.height * (0.12 + i * 0.27);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), grid);
    }
    void curve(List<Offset> pts, Color color) {
      final path = Path()..moveTo(pts.first.dx, pts.first.dy);
      for (var i = 1; i < pts.length; i++) {
        final p = pts[i - 1], n = pts[i];
        path.cubicTo((p.dx + n.dx) / 2, p.dy, (p.dx + n.dx) / 2, n.dy, n.dx, n.dy);
      }
      canvas.drawPath(path, Paint()..color = color..strokeWidth = 2..style = PaintingStyle.stroke..strokeCap = StrokeCap.round);
      final fill = Path.from(path)..lineTo(pts.last.dx, size.height)..lineTo(pts.first.dx, size.height)..close();
      canvas.drawPath(fill, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [GlassTokens.tint(color, 56), Colors.transparent]).createShader(Rect.fromLTWH(0, 0, size.width, size.height)));
    }
    final w = size.width, h = size.height;
    if (fin <= 0 && crypto <= 0) {
      // Aucun compte, aucune position : aucune courbe n'est inventée.
      final flat = Paint()
        ..color = GlassTokens.border
        ..strokeWidth = 2
        ..style = PaintingStyle.stroke;
      canvas.drawLine(Offset(w * 0.02, h * 0.7), Offset(w * 0.97, h * 0.7), flat);
      return;
    }
    curve([
      Offset(w * 0.02, h * 0.68), Offset(w * 0.20, h * 0.60), Offset(w * 0.38, h * 0.50),
      Offset(w * 0.56, h * 0.42), Offset(w * 0.75, h * 0.32), Offset(w * 0.97, h * 0.22),
    ], GlassTokens.finance);
    final endY = (h * 0.78 - (crypto / 42000).clamp(0.2, 1.5).toDouble() * h * 0.48).clamp(h * 0.15, h * 0.75).toDouble();
    curve([
      Offset(w * 0.02, h * 0.72), Offset(w * 0.20, h * 0.64), Offset(w * 0.38, h * 0.56),
      Offset(w * 0.56, h * 0.58), Offset(w * 0.75, h * 0.42), Offset(w * 0.97, endY),
    ], GlassTokens.crypto);
  }

  @override
  bool shouldRepaint(_WealthChartPainter old) => old.fin != fin || old.crypto != crypto;
}

class _PronoteExpress extends StatelessWidget {
  const _PronoteExpress(this.context, this.ref, this.d);
  final BuildContext context;
  final WidgetRef ref;
  final DashboardData d;

  @override
  Widget build(BuildContext context) {
    final next = d.nextClass;
    final hw = d.homework.where((h) => !h.done).take(3).toList();
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Pronote · Prochain cours & devoirs',
            trailing: TextButton(
              onPressed: () => context.go('/pronote'),
              style: TextButton.styleFrom(minimumSize: const Size(0, 36), padding: const EdgeInsets.symmetric(horizontal: 8)),
              child: const Text('Voir tout'),
            ),
          ),
          if (next != null)
            Container(
              width: double.infinity,
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: GlassTokens.tint(GlassTokens.pronote, 20),
                borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                border: Border.all(color: GlassTokens.tint(GlassTokens.pronote, 56)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('PROCHAIN COURS · ${next.time}', style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600, color: GlassTokens.pronote, letterSpacing: 0.04)),
                  const SizedBox(height: 3),
                  Text(next.subject, style: Theme.of(context).textTheme.titleSmall?.copyWith(fontSize: 14.5)),
                  const SizedBox(height: 2),
                  Text('${next.room} · ${next.professor}', style: Theme.of(context).textTheme.labelSmall),
                ],
              ),
            ),
          Text('Prochains devoirs', style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: 6),
          if (hw.isEmpty) const Padding(padding: EdgeInsets.all(16), child: Text('Aucun devoir en attente', style: TextStyle(color: GlassTokens.text3, fontSize: 13))),
          for (final h in hw) _HomeworkRow(h: h, ref: ref),
        ],
      ),
    );
  }
}

class _HomeworkRow extends StatelessWidget {
  const _HomeworkRow({required this.h, required this.ref});
  final PronoteHomework h;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            GlassCheckbox(checked: h.done, label: h.title, onChanged: (_) => ref.read(dashboardProvider.notifier).toggleHomework(h.id)),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(h.title, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: h.done ? GlassTokens.text3 : GlassTokens.text1), overflow: TextOverflow.visible),
                  const SizedBox(height: 2),
                  Wrap(spacing: 8, children: [
                    Text(h.subject, style: Theme.of(context).textTheme.labelSmall),
                    Text('· ${h.dueDate}', style: Theme.of(context).textTheme.labelSmall),
                  ]),
                ],
              ),
            ),
          ],
        ),
      );
}

class _NutritionCard extends StatelessWidget {
  const _NutritionCard(this.context, this.ref, this.d);
  final BuildContext context;
  final WidgetRef ref;
  final DashboardData d;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Nutrition · Répartition du jour',
            trailing: TextButton(
              onPressed: () => context.go('/calories'),
              style: TextButton.styleFrom(minimumSize: const Size(0, 36), padding: const EdgeInsets.symmetric(horizontal: 8)),
              child: const Text('Détail'),
            ),
          ),
          Text('${Formatters.number(d.totalKcal)} / ${Formatters.number(d.calorieTarget)} kcal',
              style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, fontFeatures: [FontFeature.tabularFigures()])),
          const SizedBox(height: 12),
          MacroRow(label: 'Protéines', value: '${d.protein} / 150g', progress: d.protein / 150, color: GlassTokens.finance),
          MacroRow(label: 'Glucides', value: '${d.carbs} / 220g', progress: d.carbs / 220, color: GlassTokens.calories),
          MacroRow(label: 'Lipides', value: '${d.fat} / 70g', progress: d.fat / 70, color: GlassTokens.pronote),
          const SizedBox(height: 12),
          const Divider(height: 1),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(child: Text('Hydratation : ${d.waterGlasses * 250} / ${d.waterGoal * 250} ml', style: Theme.of(context).textTheme.labelSmall)),
              GlassButton(label: "Verre d'eau", icon: Icons.water_drop_outlined, compact: true, onPressed: () {
                ref.read(dashboardProvider.notifier).drinkWater();
                showToast(context, 'Hydratation : ${(d.waterGlasses + 1).clamp(0, d.waterGoal).toInt() * 250} ml');
              }),
            ],
          ),
        ],
      ),
    );
  }
}

class _TopTasksCard extends StatelessWidget {
  const _TopTasksCard(this.context, this.ref, this.d);
  final BuildContext context;
  final WidgetRef ref;
  final DashboardData d;

  @override
  Widget build(BuildContext context) {
    final top = d.tasks.where((t) => !t.isDone).take(4).toList();
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Tâches prioritaires',
            trailing: TextButton(
              onPressed: () => context.go('/tasks'),
              style: TextButton.styleFrom(minimumSize: const Size(0, 36), padding: const EdgeInsets.symmetric(horizontal: 8)),
              child: const Text('Gérer'),
            ),
          ),
          if (top.isEmpty)
            Padding(
              padding: const EdgeInsets.all(16),
              child: Text(
                d.tasks.isEmpty ? 'Aucune tâche · ajoutez-en depuis le module Tâches' : 'Toutes les tâches sont terminées',
                style: const TextStyle(color: GlassTokens.text3, fontSize: 13),
              ),
            ),
          for (final t in top) _TaskRow(task: t, ref: ref),
        ],
      ),
    );
  }
}

class _TaskRow extends StatelessWidget {
  const _TaskRow({required this.task, required this.ref});
  final Task task;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          children: [
            GlassCheckbox(checked: task.isDone, label: task.title, onChanged: (_) => ref.read(dashboardProvider.notifier).toggleTask(task.id)),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(task.title, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: task.isDone ? GlassTokens.text3 : GlassTokens.text1), overflow: TextOverflow.visible),
                  const SizedBox(height: 3),
                  Wrap(spacing: 6, runSpacing: 4, children: [
                    GlassBadge(
                      label: task.priority.name.toUpperCase(),
                      color: task.priority == TaskPriority.high ? GlassTokens.bad : task.priority == TaskPriority.medium ? GlassTokens.warn : GlassTokens.text2,
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                      decoration: BoxDecoration(color: GlassTokens.fillSubtle, borderRadius: BorderRadius.circular(999), border: Border.all(color: GlassTokens.border)),
                      child: Text(task.tag, style: Theme.of(context).textTheme.labelSmall),
                    ),
                    Text(task.due ?? '', style: Theme.of(context).textTheme.labelSmall),
                  ]),
                ],
              ),
            ),
          ],
        ),
      );
}
