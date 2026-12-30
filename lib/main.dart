import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'core/theme/app_theme.dart';
import 'features/tasks/screens/tasks_screen.dart';
import 'features/calories/screens/calories_screen.dart';
import 'features/crypto/screens/crypto_screen.dart';
import 'features/pronote/screens/pronote_screen.dart';
import 'features/finance/screens/finance_screen.dart';

void main() {
  runApp(const ProviderScope(child: DashboardApp()));
}

class DashboardApp extends StatelessWidget {
  const DashboardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Dashboard personnel',
      theme: AppTheme.dark(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.dark,
      routerConfig: _router,
    );
  }
}

final _router = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (_, __) => const HomeScreen()),
    GoRoute(path: '/tasks', builder: (_, __) => const TasksScreen()),
    GoRoute(path: '/calories', builder: (_, __) => const CaloriesScreen()),
    GoRoute(path: '/crypto', builder: (_, __) => const CryptoScreen()),
    GoRoute(path: '/pronote', builder: (_, __) => const PronoteScreen()),
    GoRoute(path: '/finance', builder: (_, __) => const FinanceScreen()),
  ],
);

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final tiles = [
      ('Tâches & Routines', Icons.checklist, '/tasks'),
      ('Calories', Icons.restaurant, '/calories'),
      ('Crypto & Bourse', Icons.currency_bitcoin, '/crypto'),
      ('Devoirs Pronote', Icons.school, '/pronote'),
      ('Finances', Icons.account_balance, '/finance'),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Dashboard personnel')),
      body: GridView.count(
        crossAxisCount: 2,
        padding: const EdgeInsets.all(16),
        children: [
          for (final t in tiles)
            Card(
              child: InkWell(
                onTap: () => context.go(t.$3),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(t.$2, size: 48),
                    const SizedBox(height: 8),
                    Text(t.$1, textAlign: TextAlign.center),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
