import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/state/dashboard_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/ambient_background.dart';
import '../../../core/widgets/glass.dart';
import 'onboarding_pages.dart';

/// Assistant de première utilisation.
///
/// Il s'affiche à l'installation de l'application (rien n'est pré-rempli :
/// aucune donnée de démonstration) et reste accessible depuis la vue
/// d'ensemble pour reconfigurer l'application.
class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  final PageController _controller = PageController();
  int _index = 0;
  bool _finishing = false;

  /// Nombre de pages de l'assistant.
  static const int _pageCount = 6;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _goTo(int index) {
    setState(() => _index = index);
    _controller.animateToPage(index, duration: const Duration(milliseconds: 260), curve: Curves.easeOutCubic);
  }

  void _next() {
    if (_index >= _pageCount - 1) {
      _finish();
      return;
    }
    _goTo(_index + 1);
  }

  void _previous() {
    if (_index == 0) return;
    _goTo(_index - 1);
  }

  /// Valide la configuration : l'application passe en mode normal.
  Future<void> _finish() async {
    if (_finishing) return;
    setState(() => _finishing = true);
    try {
      await ref.read(dashboardStoreProvider).completeOnboarding();
    } catch (_) {
      // Le marquage peut échouer (base indisponible) : l'assistant se ferme
      // quand même, l'application reste utilisable.
    }
    if (!mounted) return;
    ref.read(firstRunProvider.notifier).complete();
    context.go('/');
  }

  /// Charge le jeu de démonstration (choix explicite) puis termine.
  Future<void> _loadDemo() async {
    await ref.read(dashboardProvider.notifier).loadDemoData();
    if (!mounted) return;
    await _finish();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: AmbientBackground(
        child: SafeArea(
          child: Column(
            children: [
              _OnboardingHeader(index: _index, count: _pageCount),
              Expanded(
                child: PageView(
                  controller: _controller,
                  physics: const NeverScrollableScrollPhysics(),
                  onPageChanged: (i) => setState(() => _index = i),
                  children: [
                    const OnboardingWelcomePage(),
                    const OnboardingProfilePage(),
                    const OnboardingAccountsPage(),
                    const OnboardingCryptoPage(),
                    const OnboardingPronotePage(),
                    OnboardingSummaryPage(onFinish: _finish, onLoadDemo: _loadDemo),
                  ],
                ),
              ),
              _OnboardingActions(
                index: _index,
                last: _pageCount - 1,
                busy: _finishing,
                onPrevious: _previous,
                onNext: _next,
                onSkipAll: _finish,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// En-tête de l'assistant : identité de l'application et progression.
class _OnboardingHeader extends StatelessWidget {
  const _OnboardingHeader({required this.index, required this.count});

  final int index;
  final int count;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 26,
                height: 26,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(8),
                  gradient: const LinearGradient(colors: [Color(0x59A78BFA), Color(0x3060A5FA)]),
                  border: Border.all(color: GlassTokens.border),
                ),
                child: const Icon(Icons.blur_on_outlined, size: 15, color: GlassTokens.text1),
              ),
              const SizedBox(width: 9),
              Expanded(
                child: Text(
                  'Dashboard Personnel',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              Text('Étape ${index + 1} / $count', style: Theme.of(context).textTheme.labelSmall),
            ],
          ),
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(
              value: (index + 1) / count,
              minHeight: 4,
              backgroundColor: GlassTokens.fillSubtle,
              valueColor: const AlwaysStoppedAnimation(GlassTokens.accent),
            ),
          ),
        ],
      ),
    );
  }
}

/// Barre d'actions : navigation entre les pages et validation.
class _OnboardingActions extends StatelessWidget {
  const _OnboardingActions({
    required this.index,
    required this.last,
    required this.busy,
    required this.onPrevious,
    required this.onNext,
    required this.onSkipAll,
  });

  final int index;
  final int last;
  final bool busy;
  final VoidCallback onPrevious;
  final VoidCallback onNext;
  final VoidCallback onSkipAll;

  @override
  Widget build(BuildContext context) {
    final isLast = index >= last;
    // Les libellés sont élastiques : sur un écran étroit (ou une police de
    // test large), le texte est tronqué au lieu de déborder.
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 6, 20, 18),
      child: Row(
        children: [
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: TextButton(
                onPressed: busy ? null : (index == 0 ? onSkipAll : onPrevious),
                child: Text(
                  index == 0 ? 'Configurer plus tard' : 'Précédent',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: GlassButton(
              label: isLast ? 'Terminer' : 'Suivant',
              icon: isLast ? Icons.check_rounded : Icons.arrow_forward_rounded,
              primary: true,
              onPressed: busy ? () {} : onNext,
            ),
          ),
        ],
      ),
    );
  }
}
