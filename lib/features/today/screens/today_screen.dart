import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/scheduling/scheduler.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/item.dart';
import '../../../core/state/models.dart';
import '../../../core/state/unified_items.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';

/// Vue « Aujourd'hui » : la vue d'exécution du tableau de bord tout-en-un.
///
/// Elle regroupe tout ce que l'utilisateur doit faire — tâches, devoirs
/// Pronote, captures rapides — autour d'un seul objectif : avancer sur la
/// **prochaine action**. Le plan est flexible : les éléments se réorganisent
/// dans la plage horaire, sont reportés quand il n'y a pas de place, et les
/// conflits entre éléments de priorité équivalente sont soumis à
/// l'utilisateur.
class TodayScreen extends ConsumerWidget {
  const TodayScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final now = DateTime.now();
        final plan = d.dayPlan;
        final next = plan.nextActionAt(now);
        final lateItems = plan.lateOn(0, now);
        final today = plan.today;
        final placementsById = {for (final p in today) p.item.id: p};
        final groups = groupByContext(today.map((p) => p.item));
        final empty = d.tasks.isEmpty &&
            d.homework.isEmpty &&
            d.items.isEmpty &&
            d.meals.isEmpty &&
            d.accounts.isEmpty &&
            d.cryptoPositions.isEmpty &&
            d.transactions.isEmpty;

        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            _DayHeader(d: d),
            const SizedBox(height: 12),
            const _CaptureBar(),
            const SizedBox(height: 12),
            if (empty) const _SetupCard(),
            _NextActionCard(next: next, lateItems: lateItems, ref: ref),
            if (plan.conflicts.isNotEmpty) ...[
              const SizedBox(height: 12),
              _ConflictsCard(conflicts: plan.conflicts, ref: ref),
            ],
            const SizedBox(height: 12),
            _ContextSection(groups: groups, placementsById: placementsById, ref: ref),
            if (plan.deferred.isNotEmpty || plan.later.isNotEmpty) ...[
              const SizedBox(height: 12),
              _LaterCard(plan: plan, ref: ref),
            ],
            const SizedBox(height: 12),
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
          ],
        );
      },
    );
  }
}

/// Bandeau du jour : date, plage horaire de travail et accès au réglage.
class _DayHeader extends ConsumerWidget {
  const _DayHeader({required this.d});
  final DashboardData d;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return GlassCard(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Aujourd’hui', style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 2),
                Text(
                  '${Formatters.today()} · ${d.unifiedItems.where((i) => i.isOpen).length} actions ouvertes',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ],
            ),
          ),
          const SizedBox(width: 10),
          GlassButton(
            label: '${formatMinutes(d.planStartMin)} – ${formatMinutes(d.planEndMin)}',
            icon: Icons.schedule_rounded,
            compact: true,
            onPressed: () => _showPlanRangeSheet(context, ref, d),
          ),
        ],
      ),
    );
  }
}

/// Capture rapide en langage naturel : une seule phrase suffit.
class _CaptureBar extends ConsumerStatefulWidget {
  const _CaptureBar();

  @override
  ConsumerState<_CaptureBar> createState() => _CaptureBarState();
}

class _CaptureBarState extends ConsumerState<_CaptureBar> {
  final TextEditingController _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final text = _controller.text.trim();
    if (text.isEmpty) return;
    _controller.clear();
    final item = await ref.read(dashboardProvider.notifier).captureQuick(text);
    if (!mounted) return;
    showToast(context, 'Capturé : ${item.title}');
  }

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _controller,
              textInputAction: TextInputAction.done,
              onSubmitted: (_) => _submit(),
              style: const TextStyle(fontSize: 13.5),
              decoration: const InputDecoration(
                isDense: true,
                prefixIcon: Icon(Icons.bolt_rounded, size: 18),
                hintText: 'Appeler le plombier demain 10h !!',
              ),
            ),
          ),
          const SizedBox(width: 8),
          GlassButton(label: 'Ajouter', icon: Icons.add_rounded, compact: true, primary: true, onPressed: _submit),
        ],
      ),
    );
  }
}

/// La prochaine action : le point de départ de la journée.
class _NextActionCard extends StatelessWidget {
  const _NextActionCard({required this.next, required this.lateItems, required this.ref});

  final Placement? next;
  final List<Placement> lateItems;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Prochaine action',
            subtitle: next == null
                ? 'Rien de planifié pour le moment'
                : (lateItems.isEmpty ? 'Le plan s’organise dans la plage horaire' : '${lateItems.length} action(s) en retard'),
            trailing: const GlassBadge(label: 'Aujourd’hui', color: GlassTokens.accent),
          ),
          if (next == null)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Text(
                'Aucune action à faire aujourd’hui. Capturez une tâche ci-dessus, ou ouvrez le module Tâches.',
                style: Theme.of(context).textTheme.bodySmall,
              ),
            )
          else
            _ActionRow(placement: next!, ref: ref, highlight: true),
          if (lateItems.isNotEmpty) ...[
            const SizedBox(height: 12),
            const Divider(height: 1),
            const SizedBox(height: 10),
            Text('En retard', style: Theme.of(context).textTheme.labelMedium),
            const SizedBox(height: 4),
            for (final p in lateItems.where((p) => p.item.id != next?.item.id).take(3))
              _ActionRow(placement: p, ref: ref),
          ],
        ],
      ),
    );
  }
}

/// Conflits de priorité équivalente : l'utilisateur tranche.
class _ConflictsCard extends StatelessWidget {
  const _ConflictsCard({required this.conflicts, required this.ref});

  final List<ScheduleConflict> conflicts;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const CardHeader(
            title: 'Conflits à arbitrer',
            subtitle: 'Deux actions de même priorité se disputent la même place',
            trailing: GlassBadge(label: 'À décider', color: GlassTokens.warn),
          ),
          for (final c in conflicts) ...[
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Text(
                '« ${c.item.title} » et « ${c.blocking.title} » ont la même priorité.',
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ),
            Align(
              alignment: Alignment.centerLeft,
              child: GlassButton(
                label: 'Déplacer « ${c.item.title} »',
                icon: Icons.swap_horiz_rounded,
                compact: true,
                onPressed: () => ref.read(dashboardProvider.notifier).approvePreemption(c.key),
              ),
            ),
            const SizedBox(height: 6),
          ],
        ],
      ),
    );
  }
}

/// Blocs par contexte : ce qui se fait au même endroit est regroupé.
class _ContextSection extends StatelessWidget {
  const _ContextSection({required this.groups, required this.placementsById, required this.ref});

  final Map<String, List<Item>> groups;
  final Map<String, Placement> placementsById;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) {
    if (groups.isEmpty) {
      return GlassCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const CardHeader(title: 'Par contexte', subtitle: 'Aucun élément planifié aujourd’hui'),
            Text(
              'Les éléments sont regroupés par contexte d’exécution (Bureau, École, Courses…) dès qu’ils existent.',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      );
    }
    final ordered = groups.entries.toList()
      ..sort((a, b) => b.value.length.compareTo(a.value.length));
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final entry in ordered) ...[
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CardHeader(
                  title: entry.key,
                  subtitle: '${entry.value.length} action(s) · ${_durationLabel(entry.value)}',
                ),
                for (final item in entry.value)
                  _ActionRow(
                    placement: placementsById[item.id]!,
                    ref: ref,
                  ),
              ],
            ),
          ),
          const SizedBox(height: 12),
        ],
      ],
    );
  }

  static String _durationLabel(List<Item> items) {
    final minutes = items.fold<int>(0, (s, i) => s + i.durationMin);
    if (minutes < 60) return '$minutes min';
    final h = minutes ~/ 60;
    final m = minutes % 60;
    return m == 0 ? '$h h' : '$h h $m';
  }
}

/// Éléments reportés et à venir.
class _LaterCard extends StatelessWidget {
  const _LaterCard({required this.plan, required this.ref});

  final SchedulePlan plan;
  final WidgetRef ref;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeader(
            title: 'Reportés & à venir',
            subtitle: plan.deferred.isEmpty
                ? 'Les éléments non placés restent prioritaires'
                : '${plan.deferred.length} élément(s) sans place dans l’horizon',
            trailing: const GlassBadge(label: 'Priorité conservée', color: GlassTokens.text2),
          ),
          for (final item in plan.deferred.take(6))
            _SimpleItemRow(item: item, badge: 'Reporté', ref: ref),
          for (final p in plan.later.take(6))
            _SimpleItemRow(
              item: p.item,
              badge: p.dayOffset == 1 ? 'Demain' : 'J+${p.dayOffset - 1}',
              time: '${p.timeLabel} – ${p.endLabel}',
              ref: ref,
            ),
        ],
      ),
    );
  }
}

/// Ligne d'élément : titre, badges et action de complétion.
class _ActionRow extends StatelessWidget {
  const _ActionRow({required this.placement, required this.ref, this.highlight = false});

  final Placement placement;
  final WidgetRef ref;
  final bool highlight;

  @override
  Widget build(BuildContext context) {
    final item = placement.item;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GlassCheckbox(
            checked: item.isDone,
            label: item.title,
            onChanged: (_) => ref.read(dashboardProvider.notifier).toggleUnifiedItem(item),
          ),
          const SizedBox(width: 6),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.title,
                  style: TextStyle(
                    fontSize: highlight ? 16 : 13.5,
                    fontWeight: FontWeight.w600,
                    color: item.isDone ? GlassTokens.text3 : GlassTokens.text1,
                  ),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 4,
                  children: [
                    GlassBadge(label: itemPriorityLabel(item.priority), color: priorityColor(item.priority)),
                    if (item.source.isNotEmpty) GlassBadge(label: item.source),
                    if (item.context.isNotEmpty) GlassBadge(label: item.context),
                    GlassBadge(label: '${placement.timeLabel} – ${placement.endLabel}'),
                    if (placement.displaced) const GlassBadge(label: 'Déplacé', color: GlassTokens.warn),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Ligne d'élément sans créneau (reporté, à venir).
class _SimpleItemRow extends StatelessWidget {
  const _SimpleItemRow({required this.item, required this.badge, required this.ref, this.time});

  final Item item;
  final String badge;
  final WidgetRef ref;
  final String? time;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GlassCheckbox(
            checked: item.isDone,
            label: item.title,
            onChanged: (_) => ref.read(dashboardProvider.notifier).toggleUnifiedItem(item),
          ),
          const SizedBox(width: 6),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.title,
                  style: TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w500,
                    color: item.isDone ? GlassTokens.text3 : GlassTokens.text1,
                  ),
                ),
                const SizedBox(height: 5),
                Wrap(
                  spacing: 6,
                  runSpacing: 4,
                  children: [
                    GlassBadge(label: badge, color: GlassTokens.text2),
                    GlassBadge(label: itemPriorityLabel(item.priority), color: priorityColor(item.priority)),
                    if (time != null) GlassBadge(label: time!),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Carte d'invitation à la configuration : affichée tant que l'application
/// n'a aucune donnée.
class _SetupCard extends StatelessWidget {
  const _SetupCard();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const CardHeader(
              title: 'Configuration initiale',
              subtitle: 'Aucune donnée pour le moment',
              trailing: GlassBadge(label: 'À configurer', color: GlassTokens.accent),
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
      ),
    );
  }
}

/// Couleur d'un niveau de priorité.
Color priorityColor(ItemPriority priority) => switch (priority) {
      ItemPriority.critical => GlassTokens.bad,
      ItemPriority.high => GlassTokens.warn,
      ItemPriority.medium => GlassTokens.accent,
      ItemPriority.low => GlassTokens.text2,
    };

/// Réglage de la plage horaire de travail.
Future<void> _showPlanRangeSheet(BuildContext context, WidgetRef ref, DashboardData d) async {
  var start = d.planStartMin;
  var end = d.planEndMin;
  await showGlassSheet<void>(
    context,
    title: 'Plage horaire de travail',
    child: StatefulBuilder(
      builder: (ctx, setState) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            'Les événements flexibles s’organisent dans cette plage. En dehors, ils sont reportés au lendemain.',
            style: Theme.of(ctx).textTheme.bodySmall,
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(child: _HourStepper(label: 'Début', minutes: start, onChanged: (v) => setState(() => start = v))),
              const SizedBox(width: 12),
              Expanded(child: _HourStepper(label: 'Fin', minutes: end, onChanged: (v) => setState(() => end = v))),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: () async {
                  await ref.read(dashboardProvider.notifier).setPlanRange(start, end);
                  if (ctx.mounted) Navigator.pop(ctx);
                },
                child: const Text('Appliquer'),
              ),
            ],
          ),
        ],
      ),
    ),
  );
}

/// Sélecteur d'heure par pas de 30 minutes.
class _HourStepper extends StatelessWidget {
  const _HourStepper({required this.label, required this.minutes, required this.onChanged});

  final String label;
  final int minutes;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: Theme.of(context).textTheme.labelSmall),
        const SizedBox(height: 6),
        Row(
          children: [
            _StepButton(
              icon: Icons.remove_rounded,
              onTap: () => onChanged((minutes - 30).clamp(0, 23 * 60 + 30)),
            ),
            Expanded(
              child: Center(
                child: Text(
                  formatMinutes(minutes),
                  style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600, fontFeatures: [FontFeature.tabularFigures()]),
                ),
              ),
            ),
            _StepButton(
              icon: Icons.add_rounded,
              onTap: () => onChanged((minutes + 30).clamp(0, 24 * 60)),
            ),
          ],
        ),
      ],
    );
  }
}

class _StepButton extends StatelessWidget {
  const _StepButton({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
        child: Container(
          width: GlassTokens.touchTarget,
          height: GlassTokens.touchTarget,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: GlassTokens.fillSubtle,
            borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
            border: Border.all(color: GlassTokens.border),
          ),
          child: Icon(icon, size: 18, color: GlassTokens.text1),
        ),
      ),
    );
  }
}
