import '../state/item.dart';

/// Capture rapide en langage naturel.
///
/// L'utilisateur écrit une phrase — « Appeler le plombier demain 10h !! » —
/// et l'application en déduit un élément unifié : titre, priorité, durée,
/// échéance, heure préférée et contexte.
///
/// L'analyse est volontairement tolérante : un mot inconnu reste dans le
/// titre, et rien n'est inventé (pas d'échéance si l'utilisateur n'en donne
/// pas).
///
/// Règles de lecture des durées et des heures (déterministes) :
/// - « 45min », « 30 m » → durée en minutes ;
/// - « 1h30 », « 2h » → durée en heures, quand l'heure est trop basse pour
///   être une heure d'horloge plausible (< 5h) ;
/// - « 10h », « 14h30 », « 10:30 » → heure d'horloge (à partir de 5h) ;
/// - « à 10h » est toujours une heure d'horloge.
class ParsedCapture {
  const ParsedCapture({
    required this.title,
    this.priority = ItemPriority.medium,
    this.durationMin = 30,
    this.due,
    this.preferredStartMin,
    this.context = '',
    this.kind = ItemKind.task,
    this.domain = ItemDomain.work,
    this.matched = const <String>[],
  });

  /// Titre nettoyé (sans les indications de priorité, de durée, de date…).
  final String title;

  /// Priorité déduite des marqueurs (« !! », « urgent »…).
  final ItemPriority priority;

  /// Durée estimée en minutes.
  final int durationMin;

  /// Échéance (date), si l'utilisateur en a donné une.
  final DateTime? due;

  /// Heure préférée (minutes depuis minuit), si l'utilisateur en a donné une.
  final int? preferredStartMin;

  /// Contexte d'exécution (« #bureau », « @courses »).
  final String context;

  final ItemKind kind;
  final ItemDomain domain;

  /// Fragments de texte reconnus (utile pour l'aperçu et les tests).
  final List<String> matched;

  /// L'élément unifié correspondant.
  Item toItem({String id = '', DateTime? createdAt}) => Item(
        id: id,
        title: title,
        priority: priority,
        durationMin: durationMin,
        due: due,
        preferredStartMin: preferredStartMin,
        context: context,
        kind: kind,
        domain: domain,
        createdAt: createdAt ?? DateTime.now(),
        source: kSourceCapture,
      );
}

/// Analyse une saisie libre.
ParsedCapture parseCapture(String input, {DateTime? now}) {
  final reference = now ?? DateTime.now();
  final today = DateTime(reference.year, reference.month, reference.day);

  var text = ' ${input.trim().replaceAll(RegExp(r'\s+'), ' ')} ';
  final matched = <String>[];

  /// Retire la première occurrence du motif de [text] et renvoie le fragment
  /// reconnu.
  String take(RegExp pattern) {
    final m = pattern.firstMatch(text);
    if (m == null) return '';
    final value = m.group(0) ?? '';
    matched.add(value.trim());
    text = '${text.substring(0, m.start)} ${text.substring(m.end)}';
    return value.trim();
  }

  // --- Contexte : #bureau, @courses -----------------------------------------
  final contextRaw = take(RegExp(r'[#@][\p{L}\p{N}_-]{1,24}', unicode: true));
  final context = contextRaw.isEmpty ? '' : contextRaw.substring(1).trim();

  // --- Priorité : marqueurs et mots-clés ------------------------------------
  var priority = ItemPriority.medium;
  var priorityFound = false;

  void setPriority(ItemPriority p) {
    if (!priorityFound) {
      priority = p;
      priorityFound = true;
    }
  }

  final exclamations = RegExp(r'!{1,3}').firstMatch(text)?.group(0);
  if (exclamations != null) {
    text = text.replaceFirst(exclamations, ' ');
    matched.add(exclamations);
    if (exclamations.length >= 3) {
      setPriority(ItemPriority.critical);
    } else if (exclamations.length == 2) {
      setPriority(ItemPriority.high);
    } else {
      setPriority(ItemPriority.medium);
    }
  }

  const priorityWords = <String, ItemPriority>{
    'critique': ItemPriority.critical,
    'urgent': ItemPriority.critical,
    'important': ItemPriority.high,
    'élevé': ItemPriority.high,
    'eleve': ItemPriority.high,
    'haute': ItemPriority.high,
    'moyen': ItemPriority.medium,
    'moyenne': ItemPriority.medium,
    'faible': ItemPriority.low,
    'optionnel': ItemPriority.low,
  };
  for (final entry in priorityWords.entries) {
    final pattern = _wordPattern(entry.key);
    if (pattern.hasMatch(text)) {
      take(pattern);
      setPriority(entry.value);
      break;
    }
  }

  // --- Durées et heures -----------------------------------------------------
  var durationMin = 30;
  var durationSet = false;
  int? preferred;

  // Durées explicites en minutes : « 45min », « 30 m ».
  final minutesMatch = RegExp(r'(\d{1,3})\s*(?:min|m\b)', caseSensitive: false).firstMatch(text);
  if (minutesMatch != null) {
    text = text.replaceFirst(minutesMatch.group(0)!, ' ');
    matched.add(minutesMatch.group(0)!.trim());
    final minutes = int.tryParse(minutesMatch.group(1) ?? '');
    if (minutes != null) {
      durationMin = minutes.clamp(5, 12 * 60);
      durationSet = true;
    }
  }

  // Heures : « 1h30 », « 2h », « 10h », « à 14h », « 10:30 ».
  final hourPattern = RegExp(
    r'(à\s*)?(\d{1,2})\s*(?:h|heures?)(?:\s*(\d{2}))?|\b(\d{1,2})\s*:\s*(\d{2})\b',
    caseSensitive: false,
  );
  final hourMatches = hourPattern.allMatches(text).toList();
  for (final m in hourMatches) {
    final raw = m.group(0)!.trim();
    final withAt = (m.group(1) ?? '').trim().isNotEmpty;
    final h = int.tryParse(m.group(2) ?? m.group(4) ?? '');
    final min = int.tryParse(m.group(3) ?? m.group(5) ?? '0');
    if (h == null) continue;

    final looksLikeClock = withAt || h >= 5;
    if (looksLikeClock) {
      if (h >= 24) continue;
      if (preferred == null) {
        preferred = h * 60 + (min ?? 0);
        text = text.replaceFirst(raw, ' ');
        matched.add(raw);
      }
    } else if (!durationSet) {
      // Heure trop basse pour être une horloge plausible : c'est une durée.
      durationMin = (h * 60 + (min ?? 0)).clamp(5, 12 * 60);
      durationSet = true;
      text = text.replaceFirst(raw, ' ');
      matched.add(raw);
    }
  }

  // --- Échéance : aujourd'hui, demain, ce soir, lundi, 12/03 ----------------
  DateTime? due;
  final dayWords = <String, int>{
    "aujourd'hui": 0,
    'aujourdhui': 0,
    'ce soir': 0,
    'demain': 1,
    'après-demain': 2,
    'apres-demain': 2,
  };
  for (final entry in dayWords.entries) {
    final pattern = _wordPattern(entry.key);
    if (pattern.hasMatch(text)) {
      take(pattern);
      final date = today.add(Duration(days: entry.value));
      due = entry.key == 'ce soir'
          ? DateTime(date.year, date.month, date.day, 20)
          : DateTime(date.year, date.month, date.day, 18);
      break;
    }
  }

  if (due == null) {
    const weekdays = <String, int>{
      'lundi': 1,
      'mardi': 2,
      'mercredi': 3,
      'jeudi': 4,
      'vendredi': 5,
      'samedi': 6,
      'dimanche': 7,
    };
    for (final entry in weekdays.entries) {
      final pattern = _wordPattern(entry.key);
      if (pattern.hasMatch(text)) {
        take(pattern);
        var delta = entry.value - today.weekday;
        if (delta <= 0) delta += 7;
        final date = today.add(Duration(days: delta));
        due = DateTime(date.year, date.month, date.day, 18);
        break;
      }
    }
  }

  if (due == null) {
    final numeric = RegExp(r'\b(\d{1,2})/(\d{1,2})(?:/(\d{2,4}))?\b').firstMatch(text);
    if (numeric != null) {
      text = text.replaceFirst(numeric.group(0)!, ' ');
      matched.add(numeric.group(0)!.trim());
      final day = int.parse(numeric.group(1)!);
      final month = int.parse(numeric.group(2)!);
      var year = today.year;
      final rawYear = numeric.group(3);
      if (rawYear != null) {
        final y = int.parse(rawYear);
        year = y < 100 ? 2000 + y : y;
      }
      due = DateTime(year, month, day, 18);
    }
  }

  // --- Nature et domaine ----------------------------------------------------
  // Les mots qui qualifient l'action (« facture », « réunion ») sont
  // *reconnus* mais laissés dans le titre : « Payer la facture EDF » doit
  // rester une action lisible.
  var kind = ItemKind.task;
  var domain = ItemDomain.work;
  const kindWords = <String, ItemKind>{
    'rendez-vous': ItemKind.appointment,
    'rdv': ItemKind.appointment,
    'réunion': ItemKind.event,
    'reunion': ItemKind.event,
    'événement': ItemKind.event,
    'evenement': ItemKind.event,
    'habitude': ItemKind.habit,
    'facture': ItemKind.invoice,
    'document': ItemKind.document,
    'lecture': ItemKind.reading,
  };
  for (final entry in kindWords.entries) {
    if (_wordPattern(entry.key).hasMatch(text)) {
      kind = entry.value;
      break;
    }
  }

  const domainWords = <String, ItemDomain>{
    'cours': ItemDomain.work,
    'devoir': ItemDomain.work,
    'examen': ItemDomain.work,
    'réviser': ItemDomain.work,
    'reviser': ItemDomain.work,
    'sport': ItemDomain.health,
    'salle de sport': ItemDomain.health,
    'dentiste': ItemDomain.health,
    'médecin': ItemDomain.health,
    'courses': ItemDomain.home,
    'ménage': ItemDomain.home,
    'nettoyer': ItemDomain.home,
    'appeler': ItemDomain.comms,
    'répondre': ItemDomain.comms,
    'message': ItemDomain.comms,
    'facture': ItemDomain.money,
    'impôt': ItemDomain.money,
    'budget': ItemDomain.money,
    'papiers': ItemDomain.admin,
    'dossier': ItemDomain.admin,
  };
  for (final entry in domainWords.entries) {
    if (_wordPattern(entry.key).hasMatch(text)) {
      domain = entry.value;
      break;
    }
  }

  final title = _cleanTitle(text);
  return ParsedCapture(
    title: title,
    priority: priority,
    durationMin: durationMin,
    due: due,
    preferredStartMin: preferred,
    context: context,
    kind: kind,
    domain: domain,
    matched: matched,
  );
}

/// Motif de mot entier : les accents sont traités comme des lettres, pour que
/// « l'événement » soit reconnu comme « événement ».
RegExp _wordPattern(String word) => RegExp(
      '(?<![\\p{L}\\p{N}])' + RegExp.escape(word) + '(?![\\p{L}\\p{N}])',
      caseSensitive: false,
      unicode: true,
    );

/// Nettoie le titre : espaces superflus, ponctuation de fin, capitale
/// initiale.
String _cleanTitle(String raw) {
  var title = raw
      .replaceAll(RegExp(r'[,;.]+(?=\s|$)'), ' ')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
  // Un mot de liaison isolé (« à », « de ») au début n'apporte rien.
  title = title.replaceFirst(RegExp(r'^(à|de|le|la|les|du|des|pour|avec)\s+', caseSensitive: false), '');
  if (title.isEmpty) return 'Nouvelle tâche';
  return '${title[0].toUpperCase()}${title.substring(1)}';
}
