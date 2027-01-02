import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:dashboard/core/state/dashboard_state.dart';
import 'package:dashboard/core/widgets/app_shell.dart';
import 'package:dashboard/features/onboarding/screens/onboarding_screen.dart';
import 'package:dashboard/features/overview/screens/overview_screen.dart';
import 'package:dashboard/main.dart';

/// Routeur de test : l'assistant de première utilisation puis l'accueil.
GoRouter buildOnboardingRouter() => GoRouter(
      initialLocation: '/onboarding',
      routes: [
        GoRoute(
          path: '/onboarding',
          builder: (_, _) => const OnboardingScreen(),
        ),
        ShellRoute(
          builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
          routes: [
            GoRoute(path: '/', builder: (_, _) => const OverviewScreen()),
          ],
        ),
      ],
    );

/// Application de test : installation neuve (aucune donnée de démonstration).
Widget buildOnboardingApp(DashboardStore store) => ProviderScope(
      overrides: [dashboardStoreProvider.overrideWithValue(store)],
      child: DashboardApp(router: buildOnboardingRouter()),
    );

/// Viewport de téléphone (390 x 844 dp) + animations désactivées.
void usePhoneViewport(WidgetTester tester) {
  tester.view.physicalSize = const Size(390, 844);
  tester.view.devicePixelRatio = 1.0;
  tester.platformDispatcher.accessibilityFeaturesTestValue =
      const FakeAccessibilityFeatures(disableAnimations: true);
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
}

/// Le fond ambiant anime en boucle : on pompe explicitement (jamais pumpAndSettle).
Future<void> settle(WidgetTester tester) async {
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 400));
  await tester.pump();
}

/// Laisse expirer les temporisations puis détruit l'arbre (aucun ticker pending).
Future<void> teardownApp(WidgetTester tester) async {
  await tester.pump(const Duration(seconds: 3));
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump();
}

void main() {
  testWidgets('Première utilisation : l\'assistant s\'affiche, sans donnée de démonstration', (tester) async {
    usePhoneViewport(tester);
    final store = InMemoryDashboardStore(initial: emptyDashboardData(), firstRun: true);
    await tester.pumpWidget(buildOnboardingApp(store));
    await settle(tester);

    expect(find.text('Bienvenue'), findsOneWidget);
    expect(find.text('Étape 1 / 6'), findsOneWidget);
    expect(find.text('Tâches & routines'), findsOneWidget);
    // Aucune donnée de démonstration n'est injectée au démarrage.
    expect(await store.isFirstRun(), isTrue);
    final data = await store.load();
    expect(data.tasks, isEmpty);
    expect(data.accounts, isEmpty);
    expect(data.cryptoPositions, isEmpty);
    expect(data.transactions, isEmpty);
    await teardownApp(tester);
  });

  testWidgets('Assistant : les pages de configuration s\'enchaînent et l\'application démarre vide', (tester) async {
    usePhoneViewport(tester);
    final store = InMemoryDashboardStore(initial: emptyDashboardData(), firstRun: true);
    await tester.pumpWidget(buildOnboardingApp(store));
    await settle(tester);

    // Page 2 : profil & objectifs.
    await tester.tap(find.text('Suivant'));
    await settle(tester);
    expect(find.text('Étape 2 / 6'), findsOneWidget);
    await tester.enterText(find.byKey(const Key('onboarding-name')), 'Camille');
    await tester.pump(const Duration(milliseconds: 400));
    await tester.pump();

    // Page 3 : comptes bancaires.
    await tester.tap(find.text('Suivant'));
    await settle(tester);
    expect(find.text('Étape 3 / 6'), findsOneWidget);
    await tester.enterText(find.byKey(const Key('onboarding-account-name')), 'Compte courant');
    await tester.enterText(find.byKey(const Key('onboarding-account-balance')), '1200');
    await tester.tap(find.text('Ajouter le compte'));
    await settle(tester);
    expect(find.text('Compte courant'), findsOneWidget);

    // Page 4 : portefeuille crypto.
    await tester.tap(find.text('Suivant'));
    await settle(tester);
    expect(find.text('Étape 4 / 6'), findsOneWidget);

    // Page 5 : connexion Pronote (facultative).
    await tester.tap(find.text('Suivant'));
    await settle(tester);
    expect(find.text('Étape 5 / 6'), findsOneWidget);

    // Page 6 : récapitulatif.
    await tester.tap(find.text('Suivant'));
    await settle(tester);
    expect(find.text('Étape 6 / 6'), findsOneWidget);
    expect(find.text('Tout est prêt'), findsOneWidget);

    // Le prénom et le compte saisis sont repris dans le récapitulatif.
    final data = await store.load();
    expect(data.displayName, 'Camille');
    expect(data.accounts.length, 1);
    expect(data.accounts.first.name, 'Compte courant');
    expect(data.accounts.first.balance, 1200);

    // Validation : l'assistant se ferme et le tableau de bord s'affiche.
    await tester.tap(find.text('Terminer'));
    await settle(tester);
    expect(find.text('Calories restantes'), findsOneWidget);
    expect(await store.isFirstRun(), isFalse);
    await teardownApp(tester);
  });

  testWidgets('Assistant : la configuration peut être reportée', (tester) async {
    usePhoneViewport(tester);
    final store = InMemoryDashboardStore(initial: emptyDashboardData(), firstRun: true);
    await tester.pumpWidget(buildOnboardingApp(store));
    await settle(tester);

    await tester.tap(find.text('Configurer plus tard'));
    await settle(tester);

    expect(find.text('Calories restantes'), findsOneWidget);
    // Le tableau de bord vide invite à rouvrir l'assistant.
    expect(find.text('Configuration initiale'), findsOneWidget);
    expect(await store.isFirstRun(), isFalse);
    await teardownApp(tester);
  });

  testWidgets('Vue d\'ensemble : l\'accueil salue l\'utilisateur par son prénom', (tester) async {
    usePhoneViewport(tester);
    final store = InMemoryDashboardStore(
      initial: emptyDashboardData().copyWith(displayName: 'Camille'),
      firstRun: true,
    );
    await tester.pumpWidget(buildOnboardingApp(store));
    await settle(tester);

    await tester.tap(find.text('Configurer plus tard'));
    await settle(tester);

    expect(find.textContaining('Camille'), findsWidgets);
    await teardownApp(tester);
  });
}
