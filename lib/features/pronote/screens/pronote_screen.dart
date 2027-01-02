import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../../core/widgets/state_view.dart';
import '../data/pronote_connection.dart';
import '../models/pronote_homework.dart';
import 'pronote_connect_sheet.dart';

/// Pronote : connexion au service, emploi du temps du jour, devoirs
/// cochables, moyennes (noms complets) et vie scolaire.
///
/// Sans identifiants, le module reste vide (aucune donnée de démonstration) :
/// les contenus affichés proviennent uniquement de l'établissement, une fois
/// la connexion établie.
class PronoteScreen extends ConsumerWidget {
  const PronoteScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DashboardView(
      builder: (context, ref, d) {
        final connection = ref.watch(pronoteConnectionProvider);
        final homework = connection.isConnected && connection.homework.isNotEmpty
            ? connection.homework
            : d.homework;
        final schedule = connection.isConnected && connection.schedule.isNotEmpty
            ? connection.schedule
            : d.schedule;
        final grades = connection.isConnected && connection.grades.isNotEmpty
            ? connection.grades
            : d.grades;
        final next = _nextClass(schedule);
        final avg = grades.isEmpty ? 0.0 : grades.map((g) => g.average).reduce((a, b) => a + b) / grades.length;
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 120),
          children: [
            _ConnectionCard(connection: connection),
            const SizedBox(height: 14),
            _Pair(
              left: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(title: 'Emploi du temps du jour', trailing: GlassChip(label: Formatters.today(), selected: true, onTap: null)),
                    for (final s in schedule) _SlotTile(slot: s, isNext: next?.time == s.time),
                    if (schedule.isEmpty)
                      Text('Aucun cours aujourd\'hui.', style: Theme.of(context).textTheme.labelSmall),
                  ],
                ),
              ),
              right: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(
                      title: 'Devoirs à rendre',
                      trailing: GlassButton(label: 'Devoir', compact: true, onPressed: () => _showAddHomework(context, ref)),
                    ),
                    for (final h in homework) _HomeworkTile(homework: h, ref: ref, connection: connection),
                    if (homework.isEmpty)
                      Text('Aucun devoir à rendre.', style: Theme.of(context).textTheme.labelSmall),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            _Pair(
              left: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(title: 'Moyennes par matière', subtitle: 'Moyenne ${avg.toStringAsFixed(1)} / 20'),
                    for (final g in grades) _GradeBar(grade: g),
                  ],
                ),
              ),
              right: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CardHeader(
                      title: 'Vie scolaire',
                      trailing: GlassBadge(
                        label: connection.isConnected ? 'Synchronisé' : 'Non connecté',
                        up: connection.isConnected,
                        color: connection.isConnected ? GlassTokens.ok : GlassTokens.text2,
                      ),
                    ),
                    if (connection.isConnected) ...[
                      _Stat(
                        title: 'Établissement',
                        value: connection.establishment.isEmpty ? '—' : connection.establishment,
                        color: GlassTokens.text1,
                      ),
                      const SizedBox(height: 10),
                      _Stat(
                        title: 'Classe',
                        value: connection.className.isEmpty ? '—' : connection.className,
                        color: GlassTokens.text1,
                      ),
                      const SizedBox(height: 10),
                      _Stat(
                        title: 'Élève',
                        value: connection.studentName.isEmpty ? '—' : connection.studentName,
                        color: GlassTokens.text1,
                      ),
                    ] else ...[
                      // Sans connexion, aucune donnée d'exemple n'est
                      // affichée : la vie scolaire est publiée par
                      // l'établissement et nécessite une authentification.
                      Text(
                        'La vie scolaire (absences, retards, dernières notes) est publiée par votre établissement. '
                        'Connectez-vous pour la consulter.',
                        style: Theme.of(context).textTheme.labelSmall,
                      ),
                      const SizedBox(height: 14),
                      GlassButton(
                        label: 'Se connecter à Pronote',
                        icon: Icons.lock_open_rounded,
                        onPressed: () => PronoteConnectSheet.show(context),
                      ),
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

  static ScheduleSlot? _nextClass(List<ScheduleSlot> schedule) {
    if (schedule.isEmpty) return null;
    final now = DateTime.now();
    final mins = now.hour * 60 + now.minute;
    for (final s in schedule) {
      final m = RegExp(r'^(\d{1,2})h(\d{2})').firstMatch(s.time);
      if (m == null) continue;
      final slotMins = int.parse(m.group(1)!) * 60 + int.parse(m.group(2)!);
      if (slotMins > mins) return s;
    }
    return schedule.first;
  }
}

/// Bandeau de connexion : état du service, identité de l'élève, synchronisation.
class _ConnectionCard extends ConsumerWidget {
  const _ConnectionCard({required this.connection});

  final PronoteConnection connection;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final controller = ref.read(pronoteConnectionProvider.notifier);
    final connected = connection.isConnected;
    return GlassCard(
      padding: const EdgeInsets.all(16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 42,
            height: 42,
            decoration: GlassTokens.cardDecoration(
              radius: GlassTokens.radiusMd,
              fillColor: connected ? GlassTokens.tint(GlassTokens.ok, 22) : GlassTokens.fillSubtle,
            ),
            child: Icon(
              connected ? Icons.cloud_done_outlined : Icons.cloud_off_outlined,
              size: 21,
              color: connected ? GlassTokens.ok : GlassTokens.text2,
            ),
          ),
          const SizedBox(width: 13),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  connected ? connection.establishment : 'Pronote · non connecté',
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 3),
                Text(
                  connected
                      ? '${connection.studentName} · ${connection.className} · ${formatPronoteSync(connection.lastSync)}'
                      : 'Connectez votre espace élève pour afficher vos devoirs, votre emploi du temps et vos moyennes réels.',
                  style: Theme.of(context).textTheme.labelSmall,
                ),
                if (connection.status == PronoteStatus.error && connection.error != null) ...[
                  const SizedBox(height: 7),
                  Text(connection.error!, style: Theme.of(context).textTheme.labelSmall?.copyWith(color: GlassTokens.bad)),
                ],
                const SizedBox(height: 11),
                Wrap(spacing: 8, runSpacing: 8, children: [
                  if (connected) ...[
                    GlassButton(
                      label: 'Synchroniser',
                      icon: Icons.sync_rounded,
                      compact: true,
                      onPressed: () => controller.refresh(),
                    ),
                    GlassButton(
                      label: 'Déconnexion',
                      icon: Icons.logout_rounded,
                      compact: true,
                      onPressed: () => controller.disconnect(),
                    ),
                  ] else
                    GlassButton(
                      label: 'Se connecter',
                      icon: Icons.lock_open_rounded,
                      compact: true,
                      onPressed: () => PronoteConnectSheet.show(context),
                    ),
                ]),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SlotTile extends StatelessWidget {
  const _SlotTile({required this.slot, required this.isNext});
  final ScheduleSlot slot;
  final bool isNext;

  @override
  Widget build(BuildContext context) {
    final accent = Color(slot.accent);
    return Container(
      margin: const EdgeInsets.only(bottom: 9),
      decoration: GlassTokens.cardDecoration(
        radius: GlassTokens.radiusMd,
        fillColor: isNext ? GlassTokens.tint(GlassTokens.pronote, 22) : GlassTokens.fillSubtle,
      ),
      clipBehavior: Clip.antiAlias,
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Bandeau d'accent (la bordure du verre reste uniforme).
            Container(width: 3, color: accent),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(
                      width: 96,
                      child: Text(slot.time, style: TextStyle(fontSize: 12, fontFeatures: const [FontFeature.tabularFigures()], color: isNext ? GlassTokens.pronote : GlassTokens.text3, fontWeight: isNext ? FontWeight.w600 : FontWeight.w400)),
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Wrap(spacing: 6, runSpacing: 4, children: [
                            Text(slot.subject, style: Theme.of(context).textTheme.titleSmall),
                            if (isNext) const GlassBadge(label: 'Prochain cours', color: GlassTokens.pronote),
                          ]),
                          const SizedBox(height: 3),
                          Wrap(spacing: 10, runSpacing: 2, children: [
                            Text(slot.room, style: Theme.of(context).textTheme.labelSmall),
                            Text(slot.professor, style: Theme.of(context).textTheme.labelSmall),
                          ]),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _HomeworkTile extends StatelessWidget {
  const _HomeworkTile({required this.homework, required this.ref, required this.connection});

  final PronoteHomework homework;
  final WidgetRef ref;
  final PronoteConnection connection;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 5),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            GlassCheckbox(
              checked: homework.done,
              label: homework.title,
              onChanged: (_) {
                final next = !homework.done;
                if (connection.isConnected) {
                  ref.read(pronoteConnectionProvider.notifier).toggleHomework(homework.id, next);
                } else {
                  ref.read(dashboardProvider.notifier).toggleHomework(homework.id);
                }
              },
            ),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(homework.title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w500, color: homework.done ? GlassTokens.text3 : GlassTokens.text1), overflow: TextOverflow.visible),
                  const SizedBox(height: 4),
                  Wrap(spacing: 8, children: [
                    GlassBadge(label: homework.subject, color: GlassTokens.pronote),
                    Text(homework.dueDate, style: Theme.of(context).textTheme.labelSmall),
                  ]),
                ],
              ),
            ),
          ],
        ),
      );
}

class _GradeBar extends StatelessWidget {
  const _GradeBar({required this.grade});
  final PronoteGrade grade;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 7),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(grade.subject, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w500, color: GlassTokens.text1), overflow: TextOverflow.visible),
                  Text('Dernière note : ${grade.lastGrade} · Coeff. ${grade.coefficient}', style: Theme.of(context).textTheme.labelSmall),
                ]),
              ),
              const SizedBox(width: 8),
              Text('${grade.average.toStringAsFixed(1)} / 20', style: Theme.of(context).textTheme.labelMedium?.copyWith(color: GlassTokens.text1, fontFeatures: const [FontFeature.tabularFigures()])),
            ]),
            const SizedBox(height: 6),
            GlassMeter(value: grade.average / 20, color: GlassTokens.pronote),
          ],
        ),
      );
}

class _Stat extends StatelessWidget {
  const _Stat({required this.title, required this.value, required this.color});
  final String title;
  final String value;
  final Color color;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(14),
        decoration: GlassTokens.cardDecoration(radius: GlassTokens.radiusMd, fillColor: GlassTokens.fillSubtle),
        child: Column(children: [
          Text(value, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: color, fontFeatures: const [FontFeature.tabularFigures()])),
          const SizedBox(height: 2),
          Text(title, textAlign: TextAlign.center, style: Theme.of(context).textTheme.labelSmall),
        ]),
      );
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

void _showAddHomework(BuildContext context, WidgetRef ref) {
  final sub = TextEditingController(text: 'Mathématiques');
  final title = TextEditingController();
  final due = TextEditingController(text: 'Lundi 6 Janvier');
  showGlassSheet(
    context,
    title: 'Nouveau Devoir Pronote',
    child: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        TextField(controller: sub, decoration: const InputDecoration(labelText: 'Matière')),
        const SizedBox(height: 12),
        TextField(controller: title, autofocus: true, decoration: const InputDecoration(labelText: 'Intitulé du devoir', hintText: 'Ex: DM N°4 exercices 1 à 3')),
        const SizedBox(height: 12),
        TextField(controller: due, decoration: const InputDecoration(labelText: "Date d'échéance")),
        const SizedBox(height: 18),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Annuler')),
          const SizedBox(width: 8),
          FilledButton(
            onPressed: () async {
              if (sub.text.trim().isEmpty || title.text.trim().isEmpty) return;
              await ref.read(dashboardProvider.notifier).addHomework(subject: sub.text, title: title.text, due: due.text);
              if (context.mounted) {
                Navigator.pop(context);
                showToast(context, 'Devoir ajouté');
              }
            },
            child: const Text('Ajouter'),
          ),
        ]),
      ],
    ),
  );
}
