import '../state/item.dart';

/// Début de la plage horaire de travail par défaut (8 h).
const int kDefaultPlanStartMin = 8 * 60;

/// Fin de la plage horaire de travail par défaut (20 h).
const int kDefaultPlanEndMin = 20 * 60;

/// Moteur de planification du tableau de bord.
///
/// Règles implémentées (validées par l'utilisateur) :
/// 1. **Événements flexibles** : rien n'est verrouillé à une heure stricte. Un
///    élément occupe le premier créneau libre qui l'accueille ; son heure
///    préférée n'est respectée que si elle est libre — sinon il se réorganise.
/// 2. **Report automatique** : si un élément ne tient pas dans la journée, il
///    est d'abord replacé dans un autre créneau libre de la **même** journée ;
///    s'il n'y a pas de place, il est reporté au jour suivant, en conservant
///    sa priorité (il est donc réintégré dès que possible, sans doubler un
///    travail plus prioritaire).
/// 3. **Priorité à la création** : `ItemPriority` arbitre les conflits
///    (Critique > Élevé > Moyen > Faible).
/// 4. **Préemption** : un élément plus prioritaire peut déloger un élément de
///    priorité inférieure. Ordre de déplacement : priorité la plus faible
///    d'abord ; à égalité, l'élément le plus récemment créé ; puis celui qui
///    a le plus de marge de report.
/// 5. **Protection** : deux éléments de priorité équivalente ne peuvent pas
///    se déplacer l'un l'autre sans accord explicite de l'utilisateur : le
///    conflit est signalé (`ScheduleConflict`) et l'élément attend.
///
/// Ordre de traitement dans une journée :
/// - d'abord les éléments qui ont une **heure préférée** (ils réservent leur
///   créneau ; c'est ce qui rend la préemption observable : un élément plus
///   prioritaire sans heure fixe peut les déloger) ;
/// - puis les éléments **sans heure préférée**, par priorité décroissante.
///
/// Le moteur est pur (aucune dépendance Flutter) : il est donc testable seul.

/// Bloc immuable de la journée (cours, rendez-vous à heure fixe) : il occupe
/// le temps et n'est jamais déplacé.
class FixedBlock {
  const FixedBlock({
    required this.dayOffset,
    required this.startMin,
    required this.durationMin,
    this.label = '',
  });

  /// 0 = aujourd'hui.
  final int dayOffset;
  final int startMin;
  final int durationMin;
  final String label;
}

/// Créneau obtenu pour un élément.
class Placement {
  const Placement({
    required this.item,
    required this.dayOffset,
    required this.startMin,
    required this.endMin,
    this.displaced = false,
  });

  final Item item;
  final int dayOffset;
  final int startMin;
  final int endMin;

  /// L'élément a été déplacé (réorganisé ou délogé) pour laisser la place à
  /// un élément plus prioritaire.
  final bool displaced;

  /// Durée en minutes.
  int get durationMin => endMin - startMin;

  /// Libellé de l'heure de début (format « 09:30 »).
  String get timeLabel => formatMinutes(startMin);

  /// Libellé de l'heure de fin (format « 10:30 »).
  String get endLabel => formatMinutes(endMin);
}

/// Formate des minutes depuis minuit en « HH:MM ».
String formatMinutes(int minutes) {
  final m = minutes.clamp(0, 24 * 60);
  return '${(m ~/ 60).toString().padLeft(2, '0')}:${(m % 60).toString().padLeft(2, '0')}';
}

/// Conflit de priorité équivalente : l'utilisateur doit trancher.
class ScheduleConflict {
  const ScheduleConflict({
    required this.item,
    required this.blocking,
    required this.dayOffset,
    required this.startMin,
  });

  /// L'élément qui n'a pas pu être placé.
  final Item item;

  /// L'élément protégé, de priorité équivalente.
  final Item blocking;
  final int dayOffset;
  final int startMin;

  /// Identifiant du conflit : sert à autoriser un déplacement précis.
  String get key => '${item.id}>${blocking.id}';
}

/// Configuration du plan : plage horaire et horizon de planification.
class PlanConfig {
  const PlanConfig({
    this.activeWeekdays = const {1, 2, 3, 4, 5, 6, 7},
    this.startMin = 8 * 60,
    this.endMin = 20 * 60,
    this.horizonDays = 7,
  });

  /// Jours actifs de la semaine (1 = lundi … 7 = dimanche).
  final Set<int> activeWeekdays;
  final int startMin;
  final int endMin;
  final int horizonDays;

  PlanConfig copyWith({Set<int>? activeWeekdays, int? startMin, int? endMin, int? horizonDays}) => PlanConfig(
        activeWeekdays: activeWeekdays ?? this.activeWeekdays,
        startMin: startMin ?? this.startMin,
        endMin: endMin ?? this.endMin,
        horizonDays: horizonDays ?? this.horizonDays,
      );
}

/// Résultat de la planification.
class SchedulePlan {
  const SchedulePlan({
    required this.placements,
    required this.conflicts,
    required this.deferred,
    required this.dates,
    required this.referenceNow,
  });

  /// Plan vide (aucun élément à planifier).
  static const SchedulePlan empty = SchedulePlan(
    placements: <Placement>[],
    conflicts: <ScheduleConflict>[],
    deferred: <Item>[],
    dates: <int, DateTime>{},
    referenceNow: null,
  );

  final List<Placement> placements;
  final List<ScheduleConflict> conflicts;

  /// Éléments non placés dans l'horizon (reportés).
  final List<Item> deferred;

  /// Date de chaque jour planifié, indexée par l'écart au jour courant
  /// (0 = aujourd'hui). Les jours non actifs sont absents de la map.
  final Map<int, DateTime> dates;

  /// Instant de référence du plan (utilisé par défaut par `nextAction`).
  final DateTime? referenceNow;

  /// Jours couverts par le plan, dans l'ordre.
  List<DateTime> get days => dates.values.toList();

  List<Placement> placementsOn(int dayOffset) =>
      placements.where((p) => p.dayOffset == dayOffset).toList()
        ..sort((a, b) => a.startMin.compareTo(b.startMin));

  /// Éléments placés aujourd'hui, dans l'ordre du plan.
  List<Placement> get today => placementsOn(0);

  /// Éléments planifiés plus tard (ils conservent leur priorité).
  List<Placement> get later {
    final out = placements.where((p) => p.dayOffset > 0).toList()
      ..sort((a, b) {
        final byDay = a.dayOffset.compareTo(b.dayOffset);
        if (byDay != 0) return byDay;
        return a.startMin.compareTo(b.startMin);
      });
    return out;
  }

  /// Date associée à un jour du plan (index 0 = aujourd'hui).
  DateTime? dateOf(int dayOffset) => dates[dayOffset];

  /// Début du créneau, en date et heure.
  DateTime? startAt(Placement placement) {
    final date = dateOf(placement.dayOffset);
    if (date == null) return null;
    return DateTime(date.year, date.month, date.day, placement.startMin ~/ 60, placement.startMin % 60);
  }

  /// Fin du créneau, en date et heure.
  DateTime? endAt(Placement placement) {
    final date = dateOf(placement.dayOffset);
    if (date == null) return null;
    return DateTime(date.year, date.month, date.day, placement.endMin ~/ 60, placement.endMin % 60);
  }

  /// Éléments « en retard » : leur créneau est dépassé mais ils restent à
  /// faire.
  List<Placement> lateOn(int dayOffset, DateTime now) {
    final out = <Placement>[];
    for (final p in placementsOn(dayOffset)) {
      final end = endAt(p);
      if (end != null && end.isBefore(now)) out.add(p);
    }
    return out;
  }

  /// La prochaine action à l'instant [now].
  ///
  /// Priorité aux éléments en retard (encore à faire), puis au premier créneau
  /// à venir, puis au premier créneau des jours suivants.
  Placement? nextActionAt(DateTime now) {
    final todayPlacements = today;
    for (final p in todayPlacements) {
      final end = endAt(p);
      if (end != null && end.isBefore(now)) return p;
    }
    for (final p in todayPlacements) {
      final start = startAt(p);
      if (start != null && !start.isBefore(now)) return p;
    }
    if (placements.isEmpty) return null;
    final sorted = List<Placement>.from(placements)
      ..sort((a, b) {
        final byDay = a.dayOffset.compareTo(b.dayOffset);
        if (byDay != 0) return byDay;
        return a.startMin.compareTo(b.startMin);
      });
    return sorted.first;
  }

  /// La prochaine action, à l'instant de référence du plan.
  Placement? get nextAction {
    final now = referenceNow;
    if (now == null) return null;
    return nextActionAt(now);
  }

  /// Éléments replacés par la préemption.
  List<Placement> get displaced => placements.where((p) => p.displaced).toList();

  bool get isEmpty => placements.isEmpty && deferred.isEmpty;
}

/// Intervalle libre (minutes depuis minuit).
class _Interval {
  _Interval(this.start, this.end);
  final int start;
  final int end;
  int get length => end - start;
}

/// Une journée de planification.
class _Day {
  _Day({required this.offset, required this.date, required this.intervals});
  final int offset;
  final DateTime date;

  /// Créneaux disponibles pour la journée.
  List<_Interval> intervals;

  final List<Placement> placements = [];

  /// Identifiants des éléments déjà délogés aujourd'hui : ils ne peuvent pas
  /// déloger quelqu'un d'autre dans la même journée (sinon deux éléments
  /// s'échangent leur place indéfiniment), ils sont simplement replacés ou
  /// reportés.
  final Set<String> displaced = <String>{};
}

/// Planifie les éléments ouverts.
///
/// [approvedPreemptions] contient les conflits que l'utilisateur a
/// explicitement validés (clé `nouveau>bloqué`) : ces déplacements sont
/// alors autorisés, y compris entre éléments de priorité équivalente.
SchedulePlan buildSchedule({
  required List<Item> items,
  required PlanConfig config,
  List<FixedBlock> fixedBlocks = const [],
  DateTime? now,
  Set<String> approvedPreemptions = const {},
}) {
  final reference = now ?? DateTime.now();
  final today = DateTime(reference.year, reference.month, reference.day);

  // Jours planifiés : les jours calendaires où l'utilisateur est disponible.
  final days = <_Day>[];
  for (var offset = 0; offset < config.horizonDays; offset++) {
    final date = today.add(Duration(days: offset));
    if (!config.activeWeekdays.contains(date.weekday)) continue;
    days.add(_Day(
      offset: offset,
      date: date,
      intervals: _freeIntervals(config, fixedBlocks, offset, offset == 0 ? reference : null),
    ));
  }

  // Tri global : les éléments ayant une heure préférée d'abord (ils réservent
  // leur créneau), puis par priorité, échéance, ancienneté.
  final pending = List<Item>.from(items.where((i) => i.isOpen))..sort(_compare);

  // Date limite de placement : un élément n'est jamais planifié **après** son
  // échéance. Un élément déjà en retard doit être traité aujourd'hui.
  final deadlines = <String, int>{};
  for (final item in pending) {
    final due = item.due;
    if (due == null) continue;
    final dueDate = DateTime(due.year, due.month, due.day);
    final diff = dueDate.difference(today).inDays;
    deadlines[item.id] = diff <= 0 ? 0 : (diff >= config.horizonDays ? config.horizonDays - 1 : diff);
  }

  final conflicts = <ScheduleConflict>[];
  final conflictKeys = <String>{};

  for (final day in days) {
    var progress = true;
    while (progress) {
      progress = false;
      // Les éléments en attente sont toujours traités dans l'ordre canonique
      // (heure préférée, puis priorité, puis échéance) : un élément reporté
      // conserve sa priorité et ne double pas un travail plus prioritaire.
      pending.sort(_compare);
      for (final item in List<Item>.from(pending)) {
        if (item.isDone) {
          pending.remove(item);
          continue;
        }
        // L'échéance est dépassée pour ce jour : l'élément attend un jour
        // antérieur (il reste en attente, avec sa priorité).
        final deadline = deadlines[item.id];
        if (deadline != null && day.offset > deadline) continue;

        final slot = _findSlot(day.intervals, item);
        if (slot != null) {
          _place(day, item, slot);
          pending.remove(item);
          progress = true;
          continue;
        }

        // Aucune place : on cherche un élément de priorité inférieure à
        // déloger (ou un déplacement explicitement validé par l'utilisateur).
        if (day.displaced.contains(item.id)) continue;
        final victim = _selectVictim(day, item, approvedPreemptions);
        if (victim != null) {
          final freed = _removePlacement(day, victim);
          final slot2 = _findSlot(day.intervals, item);
          if (slot2 != null) {
            _place(day, item, slot2);
            pending.remove(item);
            progress = true;
            // Réorganisation avant report : on réintègre la victime dans un
            // autre créneau libre de la *même* journée.
            final slot3 = _findSlot(day.intervals, victim);
            if (slot3 != null) {
              _place(day, victim, slot3);
            } else {
              // Reportée : elle conserve sa priorité et sera réintégrée dès
              // qu'une place se libère.
              pending.add(victim);
            }
          } else {
            // La place libérée ne suffit pas : on restaure la victime.
            _restorePlacement(day, victim, freed);
          }
          continue;
        }

        // Pas de victime de priorité inférieure : conflit de priorité
        // équivalente (arbitrage utilisateur) ou report simple.
        final blocker = _equalPriorityBlocker(day, item);
        if (blocker != null &&
            !_alreadyResolved(item, blocker, approvedPreemptions, conflictKeys)) {
          final key = '${item.id}>${blocker.id}';
          if (conflictKeys.add(key)) {
            conflicts.add(ScheduleConflict(
              item: item,
              blocking: blocker,
              dayOffset: day.offset,
              startMin: _earliestStart(day),
            ));
          }
        }
      }
    }
  }

  final placements = <Placement>[];
  final dates = <int, DateTime>{};
  for (final day in days) {
    placements.addAll(day.placements);
    dates[day.offset] = day.date;
  }
  placements.sort((a, b) {
    final byDay = a.dayOffset.compareTo(b.dayOffset);
    if (byDay != 0) return byDay;
    return a.startMin.compareTo(b.startMin);
  });

  return SchedulePlan(
    placements: placements,
    conflicts: conflicts,
    deferred: pending.where((i) => i.isOpen).toList(),
    dates: dates,
    referenceNow: reference,
  );
}

/// Comparaison globale des éléments : heure préférée d'abord, puis priorité,
/// échéance, ancienneté.
int _compare(Item a, Item b) {
  // Les éléments ayant une heure réservée passent d'abord.
  final aPreferred = _hasPreferred(a);
  final bPreferred = _hasPreferred(b);
  if (aPreferred != bPreferred) return aPreferred ? -1 : 1;
  final byRank = a.priorityRank.compareTo(b.priorityRank);
  if (byRank != 0) return byRank;
  // Échéance la plus proche d'abord : ce qui doit être fait aujourd'hui
  // passe avant ce qui peut attendre.
  final byDue = _dueValue(a).compareTo(_dueValue(b));
  if (byDue != 0) return byDue;
  return (a.createdAt ?? DateTime(2000)).compareTo(b.createdAt ?? DateTime(2000));
}

/// Échéance d'un élément, Bornée par une date très lointaine pour les
/// éléments sans échéance (les plus flexibles).
int _dueValue(Item item) => item.due?.millisecondsSinceEpoch ?? _farFutureMs;

/// Marge de report d'un élément : plus elle est grande, plus l'élément peut
/// être déplacé facilement.
int _flexibility(Item item) => item.due?.millisecondsSinceEpoch ?? _farFutureMs;

bool _hasPreferred(Item item) => item.preferredStartMin != null;

/// Créneaux libres d'une journée : la plage horaire moins les blocs fixes.
///
/// Pour la journée en cours, les créneaux déjà écoulés sont retirés : on ne
/// planifie pas dans le passé. Un élément qui n'a plus de place aujourd'hui
/// est donc reporté au lendemain (règle de report automatique).
List<_Interval> _freeIntervals(PlanConfig config, List<FixedBlock> blocks, int dayOffset, DateTime? now) {
  var start = config.startMin;
  final end = config.endMin;
  if (now != null) {
    final minutes = now.hour * 60 + now.minute;
    // Arrondi à la minute supérieure pour ne pas couper une action en cours.
    final rounded = (minutes / 5).ceil() * 5;
    if (rounded > start) start = rounded;
  }
  if (end <= start) return <_Interval>[];
  var intervals = <_Interval>[_Interval(start, end)];
  for (final block in blocks.where((b) => b.dayOffset == dayOffset)) {
    final blockEnd = block.startMin + block.durationMin;
    intervals = _occupy(intervals, block.startMin, blockEnd);
  }
  return intervals;
}

/// Retire une plage des intervalles libres.
List<_Interval> _occupy(List<_Interval> intervals, int start, int end) {
  final out = <_Interval>[];
  for (final iv in intervals) {
    if (end <= iv.start || start >= iv.end) {
      out.add(iv);
      continue;
    }
    if (iv.start < start) out.add(_Interval(iv.start, start));
    if (iv.end > end) out.add(_Interval(end, iv.end));
  }
  out.sort((a, b) => a.start.compareTo(b.start));
  return out;
}

/// Premier créneau libre accueillant l'élément (heure préférée respectée si
/// elle est libre).
_Interval? _findSlot(List<_Interval> intervals, Item item) {
  final duration = item.durationMin.clamp(5, 12 * 60);
  final preferred = item.preferredStartMin;
  if (preferred != null) {
    for (final iv in intervals) {
      if (preferred >= iv.start && preferred + duration <= iv.end) {
        return _Interval(preferred, preferred + duration);
      }
    }
  }
  for (final iv in intervals) {
    if (iv.length >= duration) return _Interval(iv.start, iv.start + duration);
  }
  return null;
}

void _place(_Day day, Item item, _Interval slot) {
  day.intervals = _occupy(day.intervals, slot.start, slot.end);
  day.placements.add(Placement(
    item: item,
    dayOffset: day.offset,
    startMin: slot.start,
    endMin: slot.end,
    displaced: day.displaced.contains(item.id),
  ));
}

/// Retrait d'un placement (préemption) : rend le créneau au jour.
///
/// L'élément est marqué comme déplacé : il ne peut pas déloger quelqu'un
/// d'autre dans la même journée (sinon deux éléments s'échangent leur place
/// indéfiniment) et son placement est signalé comme déplacé.
({int start, int end}) _removePlacement(_Day day, Item item) {
  Placement? target;
  for (final p in day.placements) {
    if (p.item.id == item.id) {
      target = p;
      break;
    }
  }
  if (target == null) return (start: 0, end: 0);
  day.placements.remove(target);
  day.displaced.add(item.id);
  day.intervals = _intervalsWith(day.intervals, target.startMin, target.endMin);
  return (start: target.startMin, end: target.endMin);
}

/// Réintroduction d'un créneau libéré (fusion des intervalles contigus).
List<_Interval> _intervalsWith(List<_Interval> intervals, int start, int end) {
  final out = <_Interval>[...intervals, _Interval(start, end)];
  out.sort((a, b) => a.start.compareTo(b.start));
  final merged = <_Interval>[];
  for (final iv in out) {
    if (merged.isNotEmpty && merged.last.end >= iv.start) {
      final last = merged.removeLast();
      merged.add(_Interval(last.start, last.end > iv.end ? last.end : iv.end));
    } else {
      merged.add(iv);
    }
  }
  return merged;
}

void _restorePlacement(_Day day, Item item, ({int start, int end}) freed) {
  if (freed.end <= freed.start) return;
  day.intervals = _intervalsWith(day.intervals, freed.start, freed.end);
  day.placements.add(Placement(
    item: item,
    dayOffset: day.offset,
    startMin: freed.start,
    endMin: freed.end,
  ));
}

/// Choisit l'élément à déloger pour en placer un plus prioritaire.
///
/// Ordre : priorité la plus faible d'abord ; à égalité, l'élément le plus
/// récemment créé ; puis celui qui a le plus de marge de report.
Item? _selectVictim(_Day day, Item item, Set<String> approved) {
  // Un déplacement validé par l'utilisateur est prioritaire : il autorise
  // aussi un déplacement entre éléments de priorité équivalente.
  for (final p in day.placements) {
    if (p.item.id == item.id) continue;
    if (approved.contains('${item.id}>${p.item.id}')) return p.item;
  }

  final candidates = day.placements
      .where((p) => p.item.id != item.id && p.item.priorityRank > item.priorityRank)
      .toList();
  if (candidates.isEmpty) return null;

  candidates.sort((a, b) {
    // Priorité la plus faible d'abord.
    final byRank = b.item.priorityRank.compareTo(a.item.priorityRank);
    if (byRank != 0) return byRank;
    // Puis celui qui a le plus de marge de report : ce qui peut attendre est
    // déplacé avant ce qui est dû aujourd'hui.
    final byFlex = _flexibility(b.item).compareTo(_flexibility(a.item));
    if (byFlex != 0) return byFlex;
    // Puis le plus récemment créé.
    final byCreated =
        (b.item.createdAt ?? DateTime(2000)).compareTo(a.item.createdAt ?? DateTime(2000));
    if (byCreated != 0) return byCreated;
    return b.startMin.compareTo(a.startMin);
  });
  return candidates.first.item;
}

/// Élément de priorité équivalente qui bloque le placement.
///
/// Seuls les éléments dont la place suffirait à accueillir l'élément bloqué
/// sont retenus : déplacer un bloc plus court que l'élément ne le
/// libérerait pas.
Item? _equalPriorityBlocker(_Day day, Item item) {
  Item? blocker;
  int bestDuration = -1;
  for (final p in day.placements) {
    if (p.item.id == item.id) continue;
    if (p.item.priorityRank != item.priorityRank) continue;
    final duration = p.endMin - p.startMin;
    if (duration < item.durationMin) continue;
    if (duration > bestDuration) {
      blocker = p.item;
      bestDuration = duration;
    }
  }
  return blocker;
}

/// Le conflit entre ces deux éléments a-t-il déjà été arbitré ?
///
/// Un arbitrage validé par l'utilisateur (« element>bloqué ») vaut dans les
/// deux sens : le conflit ne doit plus être signalé.
bool _alreadyResolved(Item item, Item blocker, Set<String> approved, Set<String> reported) {
  final forward = '${item.id}>${blocker.id}';
  final backward = '${blocker.id}>${item.id}';
  return approved.contains(forward) ||
      approved.contains(backward) ||
      reported.contains(forward) ||
      reported.contains(backward);
}

int _earliestStart(_Day day) {
  if (day.intervals.isEmpty) return 0;
  return day.intervals.first.start;
}

/// Borne haute des échéances : un élément sans échéance est le plus
/// flexible (il peut être reporté sans limite).
const int _farFutureMs = 253402214400000; // 9999-12-31T00:00:00Z
