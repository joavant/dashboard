import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'core/state/dashboard_state.dart';
import 'core/storage/database.dart';
import 'core/theme/app_theme.dart';
import 'core/widgets/app_shell.dart';
import 'features/overview/screens/overview_screen.dart';
import 'features/tasks/screens/tasks_screen.dart';
import 'features/calories/screens/calories_screen.dart';
import 'features/crypto/screens/crypto_screen.dart';
import 'features/pronote/screens/pronote_screen.dart';
import 'features/finance/screens/finance_screen.dart';

void main() {
  runApp(ProviderScope(
    overrides: [dashboardStoreProvider.overrideWithValue(SqliteDashboardStore())],
    child: const DashboardApp(),
  ));
}

class DashboardApp extends StatelessWidget {
  const DashboardApp({super.key, GoRouter? router}) : _routerOverride = router;
  final GoRouter? _routerOverride;

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Dashboard Personnel',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.dark(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.dark,
      routerConfig: _routerOverride ?? _router,
    );
  }
}

/// Routeur partagé : la coque Liquid Glass (header + dock) reste persistante
/// pendant les transitions entre la vue d'ensemble et les 5 modules.
final GoRouter _router = GoRouter(
  initialLocation: '/',
  routes: [
    ShellRoute(
      builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
      routes: [
        GoRoute(path: '/', builder: (_, __) => const OverviewScreen()),
        GoRoute(path: '/tasks', builder: (_, __) => const TasksScreen()),
        GoRoute(path: '/calories', builder: (_, __) => const CaloriesScreen()),
        GoRoute(path: '/crypto', builder: (_, __) => const CryptoScreen()),
        GoRoute(path: '/pronote', builder: (_, __) => const PronoteScreen()),
        GoRoute(path: '/finance', builder: (_, __) => const FinanceScreen()),
      ],
    ),
  ],
);

/// Override pratique pour les tests widgets (stockage en mémoire).
ProviderScope appWithStore(DashboardStore store, {GoRouter? router}) => ProviderScope(
      overrides: [dashboardStoreProvider.overrideWithValue(store)],
      child: DashboardApp(router: router),
    );
