import '../../features/tasks/models/task.dart';
import '../../features/calories/models/meal.dart';
import '../../features/finance/models/bank_account.dart';
import '../../features/pronote/models/pronote_homework.dart';
import '../scheduling/scheduler.dart';
import 'item.dart';
import 'unified_items.dart';

class CryptoPosition {
  const CryptoPosition({
    required this.id,
    required this.symbol,
    required this.name,
    required this.price,
    required this.change24h,
    required this.quantity,
    required this.costBasis,
    this.history = const [0.95, 0.98, 1.0],
  });

  final String id;
  final String symbol;
  final String name;
  final double price;
  final double change24h;
  final double quantity;
  final double costBasis;
  final List<double> history;

  double get value => price * quantity;
  double get pnl24h => value * (change24h / 100);

  CryptoPosition copyWith({double? price, double? change24h, List<double>? history}) => CryptoPosition(
        id: id,
        symbol: symbol,
        name: name,
        price: price ?? this.price,
        change24h: change24h ?? this.change24h,
        quantity: quantity,
        costBasis: costBasis,
        history: history ?? this.history,
      );
}

class FinanceTransaction {
  const FinanceTransaction({
    required this.id,
    required this.label,
    required this.date,
    required this.category,
    required this.amount,
  });

  final String id;
  final String label;
  final String date;
  final String category;
  final double amount;
}

class SavingsGoal {
  const SavingsGoal({required this.name, required this.current, required this.target});

  final String name;
  final double current;
  final double target;
}

class ScheduleSlot {
  const ScheduleSlot({
    required this.time,
    required this.subject,
    required this.room,
    required this.professor,
    required this.accent,
  });

  final String time;
  final String subject;
  final String room;
  final String professor;
  final int accent;
}

class PronoteGrade {
  const PronoteGrade({
    required this.subject,
    required this.average,
    required this.lastGrade,
    required this.coefficient,
  });

  final String subject;
  final double average;
  final String lastGrade;
  final int coefficient;
}

/// Snapshot complet et immuable partagé entre la vue « Aujourd'hui » et les
/// 5 modules.
class DashboardData {
  const DashboardData({
    required this.tasks,
    required this.meals,
    required this.calorieTarget,
    required this.waterGlasses,
    required this.waterGoal,
    required this.cryptoPositions,
    required this.cryptoPeriod,
    required this.accounts,
    required this.transactions,
    required this.savingsGoals,
    required this.schedule,
    required this.homework,
    required this.grades,
    this.taskPriorityFilter,
    this.taskTagFilter,
    required this.tasksViewMode,
    this.displayName = '',
    this.items = const <Item>[],
    this.planStartMin = kDefaultPlanStartMin,
    this.planEndMin = kDefaultPlanEndMin,
    this.approvedPreemptions = const <String>{},
  });

  final List<Task> tasks;
  final List<MealEntry> meals;
  final int calorieTarget;
  final int waterGlasses;
  final int waterGoal;
  final List<CryptoPosition> cryptoPositions;
  final String cryptoPeriod;
  final List<BankAccount> accounts;
  final List<FinanceTransaction> transactions;
  final List<SavingsGoal> savingsGoals;
  final List<ScheduleSlot> schedule;
  final List<PronoteHomework> homework;
  final List<PronoteGrade> grades;
  final TaskPriority? taskPriorityFilter;
  final String? taskTagFilter;
  final String tasksViewMode; // 'list' | 'kanban'

  /// Prénom saisi pendant l'assistant de première utilisation (accueil
  /// personnalisé). Vide si l'utilisateur ne l'a pas renseigné.
  final String displayName;

  /// Éléments unifiés **stockés** (capturés rapidement dans l'application).
  ///
  /// Les tâches et les devoirs Pronote ne sont pas copiés ici : ils sont
  /// projetés à la volée par [unifiedItems]. Seuls les éléments capturés
  /// (qui n'existent dans aucun module) sont persistés.
  final List<Item> items;

  /// Plage horaire de travail (minutes depuis minuit) : c'est la fenêtre dans
  /// laquelle le planificateur réorganise les éléments flexibles.
  final int planStartMin;
  final int planEndMin;

  /// Conflits de priorité équivalente validés par l'utilisateur
  /// (clé `nouveau>bloqué`).
  final Set<String> approvedPreemptions;

  /// Tous les éléments à faire, quelle que soit leur provenance : tâches,
  /// devoirs Pronote et captures rapides sont réifiés sous la même forme.
  List<Item> get unifiedItems => buildUnifiedItems(
        tasks: tasks,
        homework: homework,
        items: items,
      );

  /// Configuration du plan du jour.
  PlanConfig get planConfig => PlanConfig(
        startMin: planStartMin,
        endMin: planEndMin,
        horizonDays: 7,
      );

  /// Blocs immuables de la journée : les cours de l'emploi du temps ne sont
  /// jamais déplacés.
  List<FixedBlock> get fixedBlocks => _fixedBlocksFromSchedule(schedule);

  /// Plan du jour : placements flexibles, reports et conflits à arbitrer.
  SchedulePlan get dayPlan => buildSchedule(
        items: unifiedItems,
        config: planConfig,
        fixedBlocks: fixedBlocks,
        approvedPreemptions: approvedPreemptions,
      );

  // --- Sélecteurs partagés (garantissent la cohérence overview ↔ modules) ---
  int get totalKcal => meals.fold(0, (s, m) => s + m.calories);
  int get remainingKcal => (calorieTarget - totalKcal).clamp(0, calorieTarget).toInt();
  int get protein => meals.fold(0, (s, m) => s + m.protein);
  int get carbs => meals.fold(0, (s, m) => s + m.carbs);
  int get fat => meals.fold(0, (s, m) => s + m.fat);

  double get cryptoTot => cryptoPositions.fold(0.0, (s, p) => s + p.value);
  double get cryptoPnl24h => cryptoPositions.fold(0.0, (s, p) => s + p.pnl24h);
  double get cryptoPnlTotal => cryptoPositions.fold(0.0, (s, p) => s + (p.price - p.costBasis) * p.quantity);
  CryptoPosition? get bestCrypto {
    if (cryptoPositions.isEmpty) return null;
    return cryptoPositions.reduce((a, b) => a.change24h >= b.change24h ? a : b);
  }

  double get balanceTotal => accounts.fold(0.0, (s, a) => s + a.balance);
  double get savingsBalance => accounts.where((a) => a.type == 'Épargne').fold(0.0, (s, a) => s + a.balance);
  double get income => transactions.where((t) => t.amount > 0).fold(0.0, (s, t) => s + t.amount);
  double get expenses => transactions.where((t) => t.amount < 0).fold(0.0, (s, t) => s + t.amount.abs());

  int get tasksDone => tasks.where((t) => t.isDone).length;
  List<Task> get filteredTasks => tasks.where((t) {
        if (taskPriorityFilter != null && t.priority != taskPriorityFilter) return false;
        if (taskTagFilter != null && taskTagFilter != 'all' && t.tag != taskTagFilter) return false;
        return true;
      }).toList();
  List<String> get taskTags {
    final s = <String>{for (final t in tasks) t.tag};
    final l = s.toList()..sort();
    return l;
  }

  ScheduleSlot? get nextClass {
    final now = DateTime.now();
    final mins = now.hour * 60 + now.minute;
    for (final s in schedule) {
      final m = RegExp(r'^(\d{1,2})h(\d{2})').firstMatch(s.time);
      if (m == null) continue;
      final slotMins = int.parse(m.group(1)!) * 60 + int.parse(m.group(2)!);
      if (slotMins > mins) return s;
    }
    return schedule.isEmpty ? null : schedule.first;
  }

  DashboardData copyWith({
    List<Task>? tasks,
    List<MealEntry>? meals,
    int? calorieTarget,
    int? waterGlasses,
    int? waterGoal,
    List<CryptoPosition>? cryptoPositions,
    String? cryptoPeriod,
    List<BankAccount>? accounts,
    List<FinanceTransaction>? transactions,
    List<SavingsGoal>? savingsGoals,
    List<ScheduleSlot>? schedule,
    List<PronoteHomework>? homework,
    List<PronoteGrade>? grades,
    TaskPriority? taskPriorityFilter,
    String? taskTagFilter,
    String? tasksViewMode,
    String? displayName,
    List<Item>? items,
    int? planStartMin,
    int? planEndMin,
    Set<String>? approvedPreemptions,
    bool clearPriorityFilter = false,
    bool clearTagFilter = false,
  }) => DashboardData(
        tasks: tasks ?? this.tasks,
        meals: meals ?? this.meals,
        calorieTarget: calorieTarget ?? this.calorieTarget,
        waterGlasses: waterGlasses ?? this.waterGlasses,
        waterGoal: waterGoal ?? this.waterGoal,
        cryptoPositions: cryptoPositions ?? this.cryptoPositions,
        cryptoPeriod: cryptoPeriod ?? this.cryptoPeriod,
        accounts: accounts ?? this.accounts,
        transactions: transactions ?? this.transactions,
        savingsGoals: savingsGoals ?? this.savingsGoals,
        schedule: schedule ?? this.schedule,
        homework: homework ?? this.homework,
        grades: grades ?? this.grades,
        taskPriorityFilter: clearPriorityFilter ? null : (taskPriorityFilter ?? this.taskPriorityFilter),
        taskTagFilter: clearTagFilter ? null : (taskTagFilter ?? this.taskTagFilter),
        tasksViewMode: tasksViewMode ?? this.tasksViewMode,
        displayName: displayName ?? this.displayName,
        items: items ?? this.items,
        planStartMin: planStartMin ?? this.planStartMin,
        planEndMin: planEndMin ?? this.planEndMin,
        approvedPreemptions: approvedPreemptions ?? this.approvedPreemptions,
      );
}

/// Traduit l'emploi du temps du jour en blocs immuables.
///
/// Les cours ne peuvent pas être déplacés : ils occupent leur créneau et
/// tout le reste s'organise autour d'eux.
List<FixedBlock> _fixedBlocksFromSchedule(List<ScheduleSlot> schedule) {
  final blocks = <FixedBlock>[];
  for (final slot in schedule) {
    final times = RegExp(r'(\d{1,2})\s*h\s*(\d{2})').allMatches(slot.time).toList();
    if (times.length < 2) continue;
    final start = int.parse(times[0].group(1)!) * 60 + int.parse(times[0].group(2)!);
    final end = int.parse(times[1].group(1)!) * 60 + int.parse(times[1].group(2)!);
    if (end <= start) continue;
    blocks.add(FixedBlock(dayOffset: 0, startMin: start, durationMin: end - start, label: slot.subject));
  }
  return blocks;
}
