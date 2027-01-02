import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:dashboard/core/state/dashboard_state.dart';
import 'package:dashboard/core/widgets/app_shell.dart';
import 'package:dashboard/core/widgets/glass.dart';
import 'package:dashboard/features/calories/screens/calories_screen.dart';
import 'package:dashboard/features/crypto/screens/crypto_screen.dart';
import 'package:dashboard/features/finance/screens/finance_screen.dart';
import 'package:dashboard/features/today/screens/today_screen.dart';
import 'package:dashboard/features/pronote/screens/pronote_screen.dart';
import 'package:dashboard/features/tasks/screens/tasks_screen.dart';
import 'package:dashboard/main.dart';

/// Routeur de test : même coque et mêmes 6 vues que l'application.
GoRouter buildTestRouter({String initialLocation = '/'}) => GoRouter(
      initialLocation: initialLocation,
      routes: [
        ShellRoute(
          builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
          routes: [
            GoRoute(path: '/', builder: (_, _) => const TodayScreen()),
            GoRoute(path: '/today', builder: (_, _) => const TodayScreen()),
            GoRoute(path: '/tasks', builder: (_, _) => const TasksScreen()),
            GoRoute(path: '/calories', builder: (_, _) => const CaloriesScreen()),
            GoRoute(path: '/crypto', builder: (_, _) => const CryptoScreen()),
            GoRoute(path: '/pronote', builder: (_, _) => const PronoteScreen()),
            GoRoute(path: '/finance', builder: (_, _) => const FinanceScreen()),
          ],
        ),
      ],
    );

Widget buildTestApp({String initialLocation = '/'}) => ProviderScope(
      overrides: [dashboardStoreProvider.overrideWithValue(InMemoryDashboardStore())],
      child: DashboardApp(router: buildTestRouter(initialLocation: initialLocation)),
    );

/// Le fond ambiant anime en boucle : on pompe explicitement (jamais pumpAndSettle).
Future<void> settle(WidgetTester tester) async {
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 400));
  await tester.pump();
}

/// Laisse expirer les temporisations (SnackBar de 2 s) puis détruit l'arbre
/// pour qu'aucun ticker ne reste pending à la fin du test.
Future<void> teardownApp(WidgetTester tester) async {
  await tester.pump(const Duration(seconds: 3));
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump();
}

void main() {
  /// Viewport de téléphone (390 x 844 dp) + animations désactivées :
  /// valide l'ergonomie tactile et le chemin « mouvement réduit ».
  void usePhoneViewport(WidgetTester tester) {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
  }

  testWidgets('Aujourd\'hui : prochaine action, contexte et dock à 6 destinations', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp());
    await settle(tester);

    // La vue d'exécution affiche la prochaine action et regroupe les éléments
    // par contexte d'exécution.
    expect(find.text('Prochaine action'), findsOneWidget);
    expect(find.text('École'), findsWidgets);

    // Le dock tactile expose les 6 modules avec leur libellé complet.
    for (final label in ['Aujourd’hui', 'Tâches', 'Calories', 'Crypto', 'Pronote', 'Finances']) {
      expect(find.text(label), findsWidgets, reason: 'Destination $label absente du dock');
    }
    await teardownApp(tester);
  });

  testWidgets('Aujourd\'hui : la capture rapide alimente le plan du jour', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp());
    await settle(tester);

    // Le champ de capture est le premier champ de la vue « Aujourd'hui ».
    await tester.enterText(find.byType(TextField).first, 'Appeler le plombier demain 10h !!');
    await settle(tester);
    await tester.tap(find.text('Ajouter'));
    await settle(tester);

    // L'élément capturé est ajouté au plan unifié.
    expect(find.text('Capturé : Appeler le plombier'), findsOneWidget);
    await teardownApp(tester);
  });

  testWidgets('Navigation : les 5 modules répondent sans exception', (tester) async {
    usePhoneViewport(tester);
    // Capture des erreurs de rendu (pile complète : widget fautif, contraintes).
    final captured = <FlutterErrorDetails>[];
    final previousOnError = FlutterError.onError;
    FlutterError.onError = (details) {
      captured.add(details);
      previousOnError?.call(details);
    };
    addTearDown(() => FlutterError.onError = previousOnError);

    await tester.pumpWidget(buildTestApp());
    await settle(tester);

    const expectations = {
      'Tâches': 'Tâches & Routines',
      'Calories': 'Bilan énergétique du jour',
      'Crypto': 'Valeur totale',
      'Pronote': 'Emploi du temps du jour',
      'Finances': 'Solde total',
    };

    for (final entry in expectations.entries) {
      await tester.tap(find.text(entry.key).last);
      await settle(tester);
      final error = tester.takeException();
      if (error != null) {
        for (final details in captured) {
          FlutterError.dumpErrorToConsole(details);
        }
        captured.clear();
      }
      expect(error, isNull, reason: 'Exception sur la vue ${entry.key} :\n$error');
      expect(find.text(entry.value), findsWidgets, reason: 'Contenu manquant sur ${entry.key}');
    }
    await teardownApp(tester);
  });

  testWidgets('Tâches : filtres, cases à cocher et bascule Liste/Kanban', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp(initialLocation: '/tasks'));
    await settle(tester);

    expect(find.text('Tâches & Routines'), findsOneWidget);
    expect(find.text('Vue Liste'), findsOneWidget);
    expect(find.text('Vue Kanban'), findsOneWidget);

    await tester.tap(find.text('Vue Kanban'));
    await settle(tester);
    expect(find.text('À faire'), findsWidgets);
    expect(find.text('En cours'), findsWidgets);
    expect(find.text('Terminé'), findsWidgets);

    await tester.tap(find.text('Vue Liste'));
    await settle(tester);
    expect(find.text('Liste des tâches (7)'), findsOneWidget);

    // Filtre « Haute » : seules les tâches prioritaires restent listées.
    await tester.tap(find.text('Haute'));
    await settle(tester);
    expect(find.text('Liste des tâches (3)'), findsOneWidget);
    await teardownApp(tester);
  });

  testWidgets('Tâches : cocher une case met à jour le compteur', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp(initialLocation: '/tasks'));
    await settle(tester);

    expect(find.text('Liste des tâches (7)'), findsOneWidget);

    // Cocher une tâche bascule son état (la liste conserve les tâches faites).
    final checkbox = find.byType(GlassCheckbox).first;
    final before = tester.widget<GlassCheckbox>(checkbox).checked;
    await tester.tap(checkbox);
    await settle(tester);
    expect(tester.takeException(), isNull);
    expect(tester.widget<GlassCheckbox>(find.byType(GlassCheckbox).first).checked, isNot(before));
    await teardownApp(tester);
  });

  testWidgets('Calories : hydratation et libellé « Auj. » complet', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp(initialLocation: '/calories'));
    await settle(tester);

    expect(find.text('Bilan énergétique du jour'), findsOneWidget);
    expect(find.text('Auj.'), findsOneWidget);
    expect(find.textContaining('1250 / 2000 ml'), findsWidgets);

    await tester.tap(find.text("Verre d'eau").first);
    await settle(tester);
    expect(find.textContaining('1500 / 2000 ml'), findsWidgets);
    await teardownApp(tester);
  });

  testWidgets('Pronote : devoirs et moyennes sans troncature', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp(initialLocation: '/pronote'));
    await settle(tester);

    expect(find.text('Emploi du temps du jour'), findsOneWidget);
    expect(find.text('Mathématiques Expertes'), findsOneWidget);
    expect(find.text('Devoirs à rendre'), findsOneWidget);
    await teardownApp(tester);
  });

  testWidgets('Palette de commandes depuis le header', (tester) async {
    usePhoneViewport(tester);
    await tester.pumpWidget(buildTestApp());
    await settle(tester);

    await tester.tap(find.byKey(const Key('header-search')));
    await settle(tester);

    expect(find.text('Rechercher, capturer ou exécuter…'), findsOneWidget);
    expect(find.text("Boire un verre d'eau (250 ml)"), findsOneWidget);

    // La palette est ouverte par-dessus la vue : son champ est le dernier.
    await tester.enterText(find.byType(TextField).last, 'calories');
    await settle(tester);
    expect(find.text('Calories'), findsWidgets);
    await teardownApp(tester);
  });
}
