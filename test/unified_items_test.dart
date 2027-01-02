import 'package:flutter_test/flutter_test.dart';

import 'package:dashboard/core/capture/quick_capture.dart';
import 'package:dashboard/core/state/item.dart';
import 'package:dashboard/core/state/unified_items.dart';
import 'package:dashboard/features/pronote/models/pronote_homework.dart';
import 'package:dashboard/features/tasks/models/task.dart';

/// Lundi 2 mars 2026, 8 h.
final DateTime _now = DateTime(2026, 3, 2, 8, 0);

void main() {
  group('Capture rapide — lecture du langage naturel', () {
    test('le titre est nettoyé des indications de temps et de priorité', () {
      final parsed = parseCapture('Appeler le plombier demain 10h !!', now: _now);
      expect(parsed.title, 'Appeler le plombier');
      expect(parsed.preferredStartMin, 600);
      expect(parsed.due, DateTime(2026, 3, 3, 18));
      expect(parsed.priority, ItemPriority.high);
    });

    test('« 45min » est une durée', () {
      final parsed = parseCapture('Réviser les matrices 45min', now: _now);
      expect(parsed.durationMin, 45);
      expect(parsed.preferredStartMin, isNull);
      expect(parsed.title, 'Réviser les matrices');
    });

    test('« 30 m » est une durée', () {
      final parsed = parseCapture('Nettoyer la cuisine 30 m', now: _now);
      expect(parsed.durationMin, 30);
    });

    test('« 2h » est une durée (heure trop basse pour une horloge)', () {
      final parsed = parseCapture('Spréparer le batch cooking 2h', now: _now);
      expect(parsed.durationMin, 120);
      expect(parsed.preferredStartMin, isNull);
    });

    test('« 1h30 » est une durée', () {
      final parsed = parseCapture('Spréparer le batch cooking 1h30', now: _now);
      expect(parsed.durationMin, 90);
    });

    test('« 10h » est une heure d\'horloge', () {
      final parsed = parseCapture('Réviser les matrices 10h', now: _now);
      expect(parsed.preferredStartMin, 600);
      expect(parsed.durationMin, 30);
    });

    test('« 10:30 » est une heure d\'horloge', () {
      final parsed = parseCapture('Réviser les matrices 10:30', now: _now);
      expect(parsed.preferredStartMin, 630);
    });

    test('« à 10h » est toujours une heure d\'horloge', () {
      final parsed = parseCapture('Réviser les matrices à 2h', now: _now);
      expect(parsed.preferredStartMin, 120);
    });

    test('les marqueurs de priorité sont compris', () {
      expect(parseCapture('Facture EDF urgent', now: _now).priority, ItemPriority.critical);
      expect(parseCapture('Facture EDF important', now: _now).priority, ItemPriority.high);
      expect(parseCapture('Facture EDF !!!', now: _now).priority, ItemPriority.critical);
      expect(parseCapture('Facture EDF', now: _now).priority, ItemPriority.medium);
    });

    test('le contexte est lu dans un tag', () {
      final parsed = parseCapture('Rappeler le syndic #bureau', now: _now);
      expect(parsed.context, 'bureau');
      expect(parsed.title, 'Rappeler le syndic');
    });

    test('la nature et le domaine sont déduits sans voler le titre', () {
      final parsed = parseCapture('Payer la facture EDF', now: _now);
      expect(parsed.kind, ItemKind.invoice);
      expect(parsed.domain, ItemDomain.money);
      expect(parsed.title, 'Payer la facture EDF');
    });

    test('une saisie vide donne un titre par défaut', () {
      expect(parseCapture('   ', now: _now).title, 'Nouvelle tâche');
    });
  });

  group('Projection unifiée', () {
    test('tâches, devoirs et captures partagent le même modèle', () {
      final captured = Item(id: 'cap-1', title: 'Appeler le plombier', source: kSourceCapture);
      final items = buildUnifiedItems(
        tasks: [
          Task(id: 't1', title: 'Rendre le projet', tag: 'Cours', priority: TaskPriority.high),
          Task(id: 't2', title: 'Tâche terminée', tag: 'Cours', status: TaskStatus.done),
        ],
        homework: [
          const PronoteHomework(id: 'h1', subject: 'Maths', title: 'Exercices 42', dueDate: 'Demain'),
          const PronoteHomework(id: 'h2', subject: 'Physique', title: 'TP', dueDate: 'Demain', done: true),
        ],
        items: [captured],
        now: _now,
      );

      expect(items.length, 5);
      expect(
          items.map((i) => i.id),
          containsAll(['task:t1', 'task:t2', 'pronote:h1', 'pronote:h2', 'cap-1']));
      // Les éléments terminés sont projetés, mais marqués comme tels.
      expect(items.firstWhere((i) => i.id == 'task:t2').status, ItemStatus.done);
      expect(items.firstWhere((i) => i.id == 'pronote:h2').status, ItemStatus.done);
      expect(items.firstWhere((i) => i.id == 'task:t1').status, ItemStatus.todo);
      // La provenance est conservée.
      final task = items.firstWhere((i) => i.id == 'task:t1');
      expect(task.source, kSourceTasks);
      expect(task.sourceId, 't1');
      expect(task.context, 'École');
      expect(task.priority, ItemPriority.high);
    });

    test('les échéances libres sont converties en dates', () {
      expect(parseFlexibleDue('Aujourd\'hui', now: _now), DateTime(2026, 3, 2));
      expect(parseFlexibleDue('Demain', now: _now), DateTime(2026, 3, 3));
      expect(parseFlexibleDue('Hier', now: _now), DateTime(2026, 3, 1));
      expect(parseFlexibleDue('Terminé', now: _now), isNull);
      expect(parseFlexibleDue(null, now: _now), isNull);
    });

    test('le regroupement par contexte range les actions ensemble', () {
      final groups = groupByContext(const [
        Item(id: 'a', title: 'A', context: 'Bureau'),
        Item(id: 'b', title: 'B', context: 'Bureau'),
        Item(id: 'c', title: 'C', context: ''),
      ]);
      expect(groups['Bureau']?.length, 2);
      expect(groups['Général']?.length, 1);
    });
  });
}
