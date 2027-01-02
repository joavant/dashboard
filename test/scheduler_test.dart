import 'package:flutter_test/flutter_test.dart';

import 'package:dashboard/core/scheduling/scheduler.dart';
import 'package:dashboard/core/state/item.dart';

/// Lundi 2 mars 2026, 8 h.
final DateTime _now = DateTime(2026, 3, 2, 8, 0);

Item _item(
  String id, {
  ItemPriority priority = ItemPriority.medium,
  int duration = 30,
  int? preferred,
  DateTime? created,
  DateTime? due,
  ItemKind kind = ItemKind.task,
}) =>
    Item(
      id: id,
      title: id,
      priority: priority,
      durationMin: duration,
      preferredStartMin: preferred,
      createdAt: created ?? DateTime(2026, 1, 1),
      due: due,
      kind: kind,
    );

/// Fenêtre de 9 h à 12 h, trois jours planifiés.
const PlanConfig _config = PlanConfig(startMin: 540, endMin: 720, horizonDays: 3);

void main() {
  group('Planification — événements flexibles', () {
    test('un élément sans heure préférée occupe le premier créneau libre', () {
      final plan = buildSchedule(
        items: [_item('a', duration: 60)],
        config: _config,
        now: _now,
      );
      expect(plan.today, hasLength(1));
      expect(plan.today.first.startMin, 540);
      expect(plan.today.first.endMin, 600);
    });

    test('l’heure préférée est respectée quand elle est libre', () {
      final plan = buildSchedule(
        items: [_item('a', duration: 60, preferred: 600)],
        config: _config,
        now: _now,
      );
      expect(plan.today.first.startMin, 600);
      expect(plan.today.first.endMin, 660);
    });

    test('l’heure préférée n’est jamais imposée : l’événement se réorganise', () {
      // 9 h – 10 h est occupé par un cours : l'événement à 9 h part ailleurs.
      final plan = buildSchedule(
        items: [_item('a', duration: 60, preferred: 540)],
        config: _config,
        fixedBlocks: const [FixedBlock(dayOffset: 0, startMin: 540, durationMin: 60)],
        now: _now,
      );
      expect(plan.today.first.startMin, 600);
    });
  });

  group('Planification — priorité', () {
    test('l’élément le plus prioritaire est placé en premier', () {
      final plan = buildSchedule(
        items: [
          _item('medium', priority: ItemPriority.medium, duration: 30),
          _item('critical', priority: ItemPriority.critical, duration: 30),
        ],
        config: _config,
        now: _now,
      );
      expect(plan.today.first.item.id, 'critical');
      expect(plan.today.first.startMin, 540);
      expect(plan.today[1].item.id, 'medium');
    });

    test('un élément critique prend la place d’un élément de priorité inférieure', () {
      final plan = buildSchedule(
        items: [
          _item('low', priority: ItemPriority.low, duration: 60, preferred: 600),
          _item('critical', priority: ItemPriority.critical, duration: 120),
        ],
        config: _config,
        now: _now,
      );
      // Le critique occupe la matinée, l'élément faible est réintégré plus
      // tard dans la même journée (réorganisation avant report).
      expect(plan.today, hasLength(2));
      final critical = plan.today.firstWhere((p) => p.item.id == 'critical');
      final low = plan.today.firstWhere((p) => p.item.id == 'low');
      expect(critical.startMin, 540);
      expect(critical.endMin, 660);
      expect(low.startMin, 660);
      expect(low.endMin, 720);
      expect(low.displaced, isTrue);
      expect(plan.deferred, isEmpty);
    });
  });

  group('Planification — report automatique', () {
    test('un élément qui ne tient pas est reporté au jour suivant', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.high, duration: 90),
          _item('b', priority: ItemPriority.medium, duration: 90),
        ],
        config: const PlanConfig(startMin: 540, endMin: 660, horizonDays: 2),
        now: _now,
      );
      final b = plan.placements.firstWhere((p) => p.item.id == 'b');
      expect(b.dayOffset, 1);
      expect(b.startMin, 540);
      expect(plan.deferred, isEmpty);
    });

    test('un élément reporté conserve sa priorité', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.high, duration: 90),
          _item('b', priority: ItemPriority.medium, duration: 90),
        ],
        config: const PlanConfig(startMin: 540, endMin: 660, horizonDays: 2),
        now: _now,
      );
      // Le medium est passé après le high : sa priorité n'a pas été perdue.
      expect(plan.placementsOn(0).first.item.id, 'a');
      expect(plan.placementsOn(1).first.item.id, 'b');
    });

    test('un élément délogé sans place disponible est reporté au lendemain', () {
      final plan = buildSchedule(
        items: [
          _item('v1', priority: ItemPriority.low, duration: 60, preferred: 540),
          _item('v2', priority: ItemPriority.low, duration: 60, preferred: 660),
          _item('crit', priority: ItemPriority.critical, duration: 60),
        ],
        config: _config,
        fixedBlocks: const [FixedBlock(dayOffset: 0, startMin: 600, durationMin: 60)],
        now: _now,
      );
      // La place de 16 h à 17 h est prise par l'élément critique.
      final crit = plan.placementsOn(0).firstWhere((p) => p.item.id == 'crit');
      expect(crit.startMin, 660);
      // L'élément délogé est reporté, il n'est pas perdu.
      final v2 = plan.placements.firstWhere((p) => p.item.id == 'v2');
      expect(v2.dayOffset, 1);
    });
  });

  group('Planification — préemption', () {
    test('le déplacement vise d’abord l’élément le plus récemment créé', () {
      final plan = buildSchedule(
        items: [
          _item('v1', priority: ItemPriority.low, duration: 60, preferred: 540, created: DateTime(2026, 1, 1)),
          _item('v2', priority: ItemPriority.low, duration: 60, preferred: 660, created: DateTime(2026, 2, 1)),
          _item('crit', priority: ItemPriority.critical, duration: 60),
        ],
        config: _config,
        fixedBlocks: const [FixedBlock(dayOffset: 0, startMin: 600, durationMin: 60)],
        now: _now,
      );
      // v1 (le plus ancien) garde sa place, v2 (le plus récent) est délogé.
      expect(plan.placementsOn(0).any((p) => p.item.id == 'v1' && p.startMin == 540), isTrue);
      final v2 = plan.placements.firstWhere((p) => p.item.id == 'v2');
      expect(v2.dayOffset, 1);
    });

    test('à création égale, c’est l’élément qui a le plus de marge qui bouge', () {
      final plan = buildSchedule(
        items: [
          _item('v1', priority: ItemPriority.low, duration: 60, preferred: 540, due: DateTime(2026, 3, 3)),
          _item('v2', priority: ItemPriority.low, duration: 60, preferred: 660),
          _item('crit', priority: ItemPriority.critical, duration: 60),
        ],
        config: _config,
        fixedBlocks: const [FixedBlock(dayOffset: 0, startMin: 600, durationMin: 60)],
        now: _now,
      );
      // v2 n'a pas d'échéance : il a le plus de marge de report, il bouge.
      expect(plan.placementsOn(0).any((p) => p.item.id == 'v1' && p.startMin == 540), isTrue);
      final v2 = plan.placements.firstWhere((p) => p.item.id == 'v2');
      expect(v2.dayOffset, 1);
    });
  });

  group('Planification — protection', () {
    test('deux éléments de priorité équivalente ne se déplacent pas', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.medium, duration: 90, preferred: 540),
          _item('b', priority: ItemPriority.medium, duration: 90),
        ],
        config: const PlanConfig(startMin: 540, endMin: 660, horizonDays: 2),
        now: _now,
      );
      expect(plan.conflicts, hasLength(1));
      expect(plan.conflicts.first.item.id, 'b');
      expect(plan.conflicts.first.blocking.id, 'a');
      // Sans arbitrage, l'élément attend : il est placé le lendemain.
      final b = plan.placements.firstWhere((p) => p.item.id == 'b');
      expect(b.dayOffset, 1);
    });

    test('un arbitrage validé autorise le déplacement', () {
      final items = [
        _item('a', priority: ItemPriority.medium, duration: 90, preferred: 540),
        _item('b', priority: ItemPriority.medium, duration: 90),
      ];
      final plan = buildSchedule(
        items: items,
        config: const PlanConfig(startMin: 540, endMin: 660, horizonDays: 2),
        now: _now,
        approvedPreemptions: const {'b>a'},
      );
      expect(plan.conflicts, isEmpty);
      // b prend la place de a, a est reporté.
      final b = plan.placements.firstWhere((p) => p.item.id == 'b');
      final a = plan.placements.firstWhere((p) => p.item.id == 'a');
      expect(b.dayOffset, 0);
      expect(a.dayOffset, 1);
    });
  });

  group('Planification — échéances', () {
    test('un élément n’est jamais planifié après son échéance', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.high, duration: 90, due: DateTime(2026, 3, 2, 18)),
        ],
        config: const PlanConfig(startMin: 540, endMin: 600, horizonDays: 3),
        now: _now,
      );
      // Dû aujourd'hui mais impossible à placer : il est reporté (il reste
      // prioritaire) plutôt que planifié après son échéance.
      expect(plan.placements, isEmpty);
      expect(plan.deferred.map((i) => i.id), contains('a'));
    });

    test('un élément dû demain peut être fait aujourd’hui', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.high, duration: 30, due: DateTime(2026, 3, 3, 18)),
        ],
        config: _config,
        now: _now,
      );
      expect(plan.today.first.item.id, 'a');
    });

    test('les éléments en retard sont signalés dans la journée', () {
      final plan = buildSchedule(
        items: [
          _item('a', priority: ItemPriority.high, duration: 30, due: DateTime(2026, 3, 1, 18)),
        ],
        config: _config,
        now: _now,
      );
      expect(plan.today.first.item.id, 'a');
      expect(plan.today.first.item.isOverdue(_now), isTrue);
    });
  });

  group('Planification — diverse', () {
    test('les éléments terminés ne sont pas planifiés', () {
      final done = _item('done', duration: 30).copyWith(status: ItemStatus.done);
      final plan = buildSchedule(items: [done], config: _config, now: _now);
      expect(plan.placements, isEmpty);
      expect(plan.deferred, isEmpty);
    });

    test('la prochaine action est le premier élément du jour', () {
      final plan = buildSchedule(
        items: [
          _item('a', duration: 30),
          _item('b', duration: 30, preferred: 600),
        ],
        config: _config,
        now: _now,
      );
      expect(plan.nextAction?.item.id, 'a');
    });

    test('sans rien à faire aujourd’hui, la prochaine action est le premier du plan', () {
      final plan = buildSchedule(
        items: [_item('a', duration: 30)],
        config: const PlanConfig(startMin: 540, endMin: 660, horizonDays: 2),
        now: DateTime(2026, 3, 2, 23, 0),
      );
      // 23 h : la journée est terminée, l'élément est planifié le lendemain.
      expect(plan.today, isEmpty);
      expect(plan.nextAction?.dayOffset, 1);
    });
  });
}
