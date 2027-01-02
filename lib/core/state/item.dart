/// Élément unifié : tout ce que l'utilisateur doit faire, quelle que soit sa
/// provenance (tâche, rendez-vous, facture, document, habitude…).
///
/// C'est le socle du tableau de bord « tout-en-un » : les modules restent des
/// *sources*, plus des silos. Chaque élément porte de quoi le planificateur
/// peut le ranger (priorité, durée, énergie, contexte) et le replacer dans le
/// temps.
///
/// Les enums sont stockés en base par leur nom (`name`) : ajouter une valeur
/// ne casse pas les données existantes.

/// Nature de l'élément.
enum ItemKind {
  task,
  event,
  appointment,
  habit,
  document,
  invoice,
  reading,
}

const Map<ItemKind, String> _kindLabels = {
  ItemKind.task: 'Tâche',
  ItemKind.event: 'Événement',
  ItemKind.appointment: 'Rendez-vous',
  ItemKind.habit: 'Habitude',
  ItemKind.document: 'Document',
  ItemKind.invoice: 'Facture',
  ItemKind.reading: 'Lecture',
};

/// Domaine de vie : sert au regroupement thématique (les modules de
/// l'application restent alignés sur ces domaines).
enum ItemDomain {
  work,
  money,
  health,
  home,
  comms,
  time,
  admin,
  leisure,
}

const Map<ItemDomain, String> _domainLabels = {
  ItemDomain.work: 'Travail & études',
  ItemDomain.money: 'Argent',
  ItemDomain.health: 'Santé',
  ItemDomain.home: 'Maison',
  ItemDomain.comms: 'Communication',
  ItemDomain.time: 'Agenda',
  ItemDomain.admin: 'Administratif',
  ItemDomain.leisure: 'Loisirs',
};

/// Priorité : sert à arbitrer les conflits de placement.
enum ItemPriority {
  critical,
  high,
  medium,
  low,
}

const Map<ItemPriority, String> _priorityLabels = {
  ItemPriority.critical: 'Critique',
  ItemPriority.high: 'Élevé',
  ItemPriority.medium: 'Moyen',
  ItemPriority.low: 'Faible',
};

/// État d'avancement.
enum ItemStatus {
  todo,
  doing,
  done,
  dropped,
}

String itemKindLabel(ItemKind kind) => _kindLabels[kind] ?? kind.name;
String itemDomainLabel(ItemDomain domain) => _domainLabels[domain] ?? domain.name;
String itemPriorityLabel(ItemPriority priority) => _priorityLabels[priority] ?? priority.name;

ItemKind itemKindFromDb(String? value) =>
    ItemKind.values.firstWhere((k) => k.name == value, orElse: () => ItemKind.task);
ItemDomain itemDomainFromDb(String? value) =>
    ItemDomain.values.firstWhere((d) => d.name == value, orElse: () => ItemDomain.work);
ItemPriority itemPriorityFromDb(String? value) =>
    ItemPriority.values.firstWhere((p) => p.name == value, orElse: () => ItemPriority.medium);
ItemStatus itemStatusFromDb(String? value) =>
    ItemStatus.values.firstWhere((s) => s.name == value, orElse: () => ItemStatus.todo);

/// Source : module Tâches.
const String kSourceTasks = 'Tâches';

/// Source : module Pronote.
const String kSourcePronote = 'Pronote';

/// Source : capture rapide (palette de commandes).
const String kSourceCapture = 'Capture rapide';

/// Élément unifié du tableau de bord.
class Item {
  const Item({
    required this.id,
    required this.title,
    this.kind = ItemKind.task,
    this.domain = ItemDomain.work,
    this.priority = ItemPriority.medium,
    this.status = ItemStatus.todo,
    this.due,
    this.durationMin = 30,
    this.energy = 2,
    this.context = '',
    this.notes = '',
    this.preferredStartMin,
    this.createdAt,
    this.deferCount = 0,
    this.source = '',
    this.sourceId,
  });

  final String id;
  final String title;
  final ItemKind kind;
  final ItemDomain domain;
  final ItemPriority priority;
  final ItemStatus status;

  /// Échéance (date et heure), si l'élément en a une.
  final DateTime? due;

  /// Durée estimée en minutes.
  final int durationMin;

  /// Énergie requise : 1 (faible), 2 (moyenne), 3 (élevée).
  final int energy;

  /// Contexte d'exécution (« Bureau », « Téléphone », « Courses »…) : c'est le
  /// critère de regroupement dans la vue « Aujourd'hui ».
  final String context;

  final String notes;

  /// Heure préférée (minutes depuis minuit) : respectée si possible, jamais
  /// imposée — les événements restent flexibles.
  final int? preferredStartMin;

  /// Ordre de création : départage les éléments de priorité égale (le plus
  /// récent est déplacé en premier).
  final DateTime? createdAt;

  /// Nombre de reports automatiques.
  final int deferCount;

  /// Provenance (« Tâches », « Pronote », capture manuelle »…).
  final String source;

  /// Identifiant de l'élément dans son module d'origine : il permet de
  /// modifier la source (cocher une tâche, un devoir) au lieu d'une copie.
  final String? sourceId;

  bool get isOpen => status == ItemStatus.todo || status == ItemStatus.doing;
  bool get isDone => status == ItemStatus.done;

  /// Rang de priorité (0 = la plus forte) : utilisé pour arbitrer.
  int get priorityRank => ItemPriority.values.indexOf(priority);

  /// L'échéance est dépassée et l'élément n'est pas terminé.
  bool isOverdue(DateTime now) {
    final d = due;
    if (d == null || isDone) return false;
    return d.isBefore(now);
  }

  Item copyWith({
    String? id,
    String? title,
    ItemKind? kind,
    ItemDomain? domain,
    ItemPriority? priority,
    ItemStatus? status,
    DateTime? due,
    bool clearDue = false,
    int? durationMin,
    int? energy,
    String? context,
    String? notes,
    int? preferredStartMin,
    bool clearPreferredStart = false,
    DateTime? createdAt,
    int? deferCount,
    String? source,
    String? sourceId,
  }) =>
      Item(
        id: id ?? this.id,
        title: title ?? this.title,
        kind: kind ?? this.kind,
        domain: domain ?? this.domain,
        priority: priority ?? this.priority,
        status: status ?? this.status,
        due: clearDue ? null : (due ?? this.due),
        durationMin: durationMin ?? this.durationMin,
        energy: energy ?? this.energy,
        context: context ?? this.context,
        notes: notes ?? this.notes,
        preferredStartMin: clearPreferredStart ? null : (preferredStartMin ?? this.preferredStartMin),
        createdAt: createdAt ?? this.createdAt,
        deferCount: deferCount ?? this.deferCount,
        source: source ?? this.source,
        sourceId: sourceId ?? this.sourceId,
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'title': title,
        'kind': kind.name,
        'domain': domain.name,
        'priority': priority.name,
        'status': status.name,
        'due': due?.toIso8601String(),
        'duration_min': durationMin,
        'energy': energy,
        'context': context,
        'notes': notes,
        'preferred_start_min': preferredStartMin,
        'created_at': createdAt?.toIso8601String(),
        'defer_count': deferCount,
        'source': source,
        'source_id': sourceId,
      };

  static Item fromMap(Map<String, dynamic> m) => Item(
        id: m['id'] as String,
        title: (m['title'] as String?) ?? '',
        kind: itemKindFromDb(m['kind'] as String?),
        domain: itemDomainFromDb(m['domain'] as String?),
        priority: itemPriorityFromDb(m['priority'] as String?),
        status: itemStatusFromDb(m['status'] as String?),
        due: DateTime.tryParse((m['due'] as String?) ?? ''),
        durationMin: (m['duration_min'] as num?)?.toInt() ?? 30,
        energy: (m['energy'] as num?)?.toInt() ?? 2,
        context: (m['context'] as String?) ?? '',
        notes: (m['notes'] as String?) ?? '',
        preferredStartMin: (m['preferred_start_min'] as num?)?.toInt(),
        createdAt: DateTime.tryParse((m['created_at'] as String?) ?? ''),
        deferCount: (m['defer_count'] as num?)?.toInt() ?? 0,
        source: (m['source'] as String?) ?? '',
        sourceId: m['source_id'] as String?,
      );
}
