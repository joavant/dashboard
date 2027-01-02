import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'core/state/dashboard_state.dart';
import 'core/storage/database.dart';
import 'core/theme/app_theme.dart';
import 'core/widgets/app_shell.dart';
import 'features/onboarding/screens/onboarding_screen.dart';
import 'features/today/screens/today_screen.dart';
import 'features/tasks/screens/tasks_screen.dart';
import 'features/calories/screens/calories_screen.dart';
import 'features/crypto/screens/crypto_screen.dart';
import 'features/pronote/screens/pronote_screen.dart';
import 'features/finance/screens/finance_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Données de localisation fr_FR (dates & symboles) avant le premier rendu.
  initializeFormatters();
  final store = SqliteDashboardStore();
  // Une installation neuve démarre en mode première utilisation : l'assistant
  // de configuration remplace le tableau de bord, sans aucune donnée de
  // démonstration pré-remplie.
  final firstRun = await store.isFirstRun();
  runApp(ProviderScope(
    overrides: [
      dashboardStoreProvider.overrideWithValue(store),
      firstRunProvider.overrideWith((ref) => FirstRunController(firstRun)),
    ],
    child: const DashboardApp(),
  ));
}

class DashboardApp extends ConsumerWidget {
  const DashboardApp({super.key, GoRouter? router}) : _routerOverride = router;
  final GoRouter? _routerOverride;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'Dashboard Personnel',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.dark(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.dark,
      routerConfig: _routerOverride ?? ref.watch(routerProvider),
    );
  }
}

/// Routeur de l'application : la coque Liquid Glass (header + dock) reste
/// persistante pendant les transitions entre la vue « Aujourd'hui » et les
/// 5 modules.
///
/// Tant que l'assistant de première utilisation n'est pas terminé, toutes les
/// routes redirigent vers `/onboarding` : le tableau de bord n'est accessible
/// qu'une fois la configuration faite.
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      // Tant que l'assistant n'est pas terminé, toutes les routes mènent à
      // l'assistant. Une fois celui-ci terminé (ou si l'utilisateur l'ouvre
      // volontairement depuis la vue « Aujourd'hui »), la navigation est libre.
      final firstRun = ref.read(firstRunProvider);
      if (firstRun && state.matchedLocation != '/onboarding') return '/onboarding';
      return null;
    },
    routes: [
      GoRoute(
        path: '/onboarding',
        builder: (_, _) => const OnboardingScreen(),
      ),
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
});

/// Override pratique pour les tests widgets (stockage en mémoire).
ProviderScope appWithStore(DashboardStore store, {GoRouter? router}) => ProviderScope(
      overrides: [dashboardStoreProvider.overrideWithValue(store)],
      child: DashboardApp(router: router),
    );
