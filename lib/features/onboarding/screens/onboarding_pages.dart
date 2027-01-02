import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/state/dashboard_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../../pronote/data/pronote_connection.dart';

/// Ossature commune des pages de l'assistant : icône, titre, sous-titre et
/// carte de contenu.
class OnboardingPage extends StatelessWidget {
  const OnboardingPage({
    super.key,
    required this.icon,
    required this.accent,
    required this.title,
    required this.subtitle,
    required this.children,
  });

  final IconData icon;
  final Color accent;
  final String title;
  final String subtitle;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        Container(
          width: 54,
          height: 54,
          decoration: BoxDecoration(
            color: GlassTokens.tint(accent, 36),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: GlassTokens.border),
          ),
          child: Icon(icon, size: 26, color: accent),
        ),
        const SizedBox(height: 18),
        Text(title, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 6),
        Text(subtitle, style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: GlassTokens.text2)),
        const SizedBox(height: 20),
        GlassCard(
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
        ),
      ],
    );
  }
}

/// Ligne « icône / titre / détail » de la page d'accueil.
class OnboardingFeature extends StatelessWidget {
  const OnboardingFeature({super.key, required this.icon, required this.title, required this.detail});

  final IconData icon;
  final String title;
  final String detail;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 7),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 19, color: GlassTokens.accent),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleSmall),
                const SizedBox(height: 2),
                Text(detail, style: Theme.of(context).textTheme.labelSmall),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Page 1 : bienvenue et présentation de l'application.
class OnboardingWelcomePage extends StatelessWidget {
  const OnboardingWelcomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return const OnboardingPage(
      icon: Icons.auto_awesome_outlined,
      accent: GlassTokens.accent,
      title: 'Bienvenue',
      subtitle: 'Votre tableau de bord personnel, configuré en quelques étapes. '
          'Aucune donnée de démonstration : tout ce que vous saisirez vous appartient.',
      children: [
        OnboardingFeature(
          icon: Icons.checklist_outlined,
          title: 'Tâches & routines',
          detail: 'Listes, priorités et répétitions quotidiennes ou hebdomadaires.',
        ),
        OnboardingFeature(
          icon: Icons.local_fire_department_outlined,
          title: 'Calories & hydratation',
          detail: 'Repas, macros et verres d’eau avec des objectifs réglables.',
        ),
        OnboardingFeature(
          icon: Icons.credit_card_outlined,
          title: 'Finances & crypto',
          detail: 'Comptes, transactions, épargne et valorisation de portefeuille.',
        ),
        OnboardingFeature(
          icon: Icons.menu_book_outlined,
          title: 'Pronote',
          detail: 'Devoirs, emploi du temps et moyennes synchronisés depuis votre établissement.',
        ),
        SizedBox(height: 6),
        Text(
          'Tout reste sur l’appareil : les identifiants Pronote sont chiffrés dans le coffre Android.',
          style: TextStyle(fontSize: 11.5, color: GlassTokens.text3),
        ),
      ],
    );
  }
}

/// Page 2 : prénom et objectifs personnels.
class OnboardingProfilePage extends ConsumerStatefulWidget {
  const OnboardingProfilePage({super.key});

  @override
  ConsumerState<OnboardingProfilePage> createState() => _OnboardingProfilePageState();
}

class _OnboardingProfilePageState extends ConsumerState<OnboardingProfilePage> {
  late final TextEditingController _name;
  late final DashboardController _notifier;
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    // Le contrôleur est capturé ici : il reste vivant après la fermeture de
    // la page (le `ref` ne peut plus être utilisé une fois la page détruite).
    _notifier = ref.read(dashboardProvider.notifier);
    final current = ref.read(dashboardProvider).asData?.value;
    _name = TextEditingController(text: current?.displayName ?? '');
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _name.dispose();
    super.dispose();
  }

  void _persistName() {
    _notifier.setDisplayName(_name.text);
  }

  void _onNameChanged(String value) {
    // Écriture différée : une seule écriture en base au lieu d'une par frappe.
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), _persistName);
  }

  @override
  Widget build(BuildContext context) {
    final data = ref.watch(dashboardProvider).asData?.value ?? emptyDashboardData();
    final notifier = _notifier;
    return OnboardingPage(
      icon: Icons.person_outline_rounded,
      accent: GlassTokens.tasks,
      title: 'Profil & objectifs',
      subtitle: 'Ces réglages personnalisent l’accueil et les objectifs de suivi. '
          'Vous pourrez les modifier à tout moment.',
      children: [
        TextField(
          key: const Key('onboarding-name'),
          controller: _name,
          textCapitalization: TextCapitalization.words,
          autocorrect: false,
          onChanged: _onNameChanged,
          onSubmitted: (_) => _persistName(),
          decoration: const InputDecoration(
            labelText: 'Prénom (facultatif)',
            hintText: 'Camille',
            prefixIcon: Icon(Icons.badge_outlined, size: 19),
          ),
        ),
        const SizedBox(height: 18),
        Text('Objectif calorique quotidien', style: Theme.of(context).textTheme.labelMedium),
        const SizedBox(height: 8),
        _Stepper(
          value: '${Formatters.number(data.calorieTarget)} kcal',
          onMinus: () => notifier.setCalorieTarget(data.calorieTarget - 100),
          onPlus: () => notifier.setCalorieTarget(data.calorieTarget + 100),
          minusTooltip: 'Réduire de 100 kcal',
          plusTooltip: 'Augmenter de 100 kcal',
        ),
        const SizedBox(height: 18),
        Text('Objectif d’hydratation', style: Theme.of(context).textTheme.labelMedium),
        const SizedBox(height: 8),
        _Stepper(
          value: '${data.waterGoal} verres · ${data.waterGoal * 250} ml',
          onMinus: () => notifier.setWaterGoal(data.waterGoal - 1),
          onPlus: () => notifier.setWaterGoal(data.waterGoal + 1),
          minusTooltip: 'Réduire d’un verre',
          plusTooltip: 'Ajouter un verre',
        ),
      ],
    );
  }
}

/// Compteur +/- tactile (objectifs, quantités).
class _Stepper extends StatelessWidget {
  const _Stepper({
    required this.value,
    required this.onMinus,
    required this.onPlus,
    required this.minusTooltip,
    required this.plusTooltip,
  });

  final String value;
  final VoidCallback onMinus;
  final VoidCallback onPlus;
  final String minusTooltip;
  final String plusTooltip;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        _StepButton(icon: Icons.remove_rounded, tooltip: minusTooltip, onPressed: onMinus),
        const SizedBox(width: 12),
        Expanded(
          child: Text(
            value,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600, fontFeatures: [FontFeature.tabularFigures()]),
          ),
        ),
        const SizedBox(width: 12),
        _StepButton(icon: Icons.add_rounded, tooltip: plusTooltip, onPressed: onPlus),
      ],
    );
  }
}

class _StepButton extends StatelessWidget {
  const _StepButton({required this.icon, required this.tooltip, required this.onPressed});

  final IconData icon;
  final String tooltip;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: tooltip,
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
        child: InkWell(
          onTap: onPressed,
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          child: Container(
            width: GlassTokens.touchTarget,
            height: GlassTokens.touchTarget,
            decoration: BoxDecoration(
              color: GlassTokens.fillSubtle,
              borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
              border: Border.all(color: GlassTokens.border),
            ),
            child: Icon(icon, size: 20, color: GlassTokens.text1),
          ),
        ),
      ),
    );
  }
}

/// Page 3 : comptes bancaires.
class OnboardingAccountsPage extends ConsumerStatefulWidget {
  const OnboardingAccountsPage({super.key});

  @override
  ConsumerState<OnboardingAccountsPage> createState() => _OnboardingAccountsPageState();
}

class _OnboardingAccountsPageState extends ConsumerState<OnboardingAccountsPage> {
  final _name = TextEditingController();
  final _balance = TextEditingController();
  String _type = 'Banque';

  @override
  void dispose() {
    _name.dispose();
    _balance.dispose();
    super.dispose();
  }

  void _add() {
    final name = _name.text.trim();
    final balance = double.tryParse(_balance.text.trim().replaceAll(',', '.')) ?? 0;
    if (name.isEmpty) return;
    ref.read(dashboardProvider.notifier).addAccount(name: name, balance: balance, type: _type);
    _name.clear();
    _balance.clear();
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final data = ref.watch(dashboardProvider).asData?.value ?? emptyDashboardData();
    return OnboardingPage(
      icon: Icons.account_balance_outlined,
      accent: GlassTokens.finance,
      title: 'Comptes bancaires',
      subtitle: 'Le solde de chaque compte alimente la vue Finances. '
          'Cette étape est facultative : vous pouvez l’ignorer et ajouter vos comptes plus tard.',
      children: [
        TextField(
          key: const Key('onboarding-account-name'),
          controller: _name,
          textCapitalization: TextCapitalization.words,
          decoration: const InputDecoration(
            labelText: 'Nom du compte',
            hintText: 'Compte courant',
            prefixIcon: Icon(Icons.account_balance_wallet_outlined, size: 19),
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          key: const Key('onboarding-account-balance'),
          controller: _balance,
          keyboardType: const TextInputType.numberWithOptions(decimal: true),
          decoration: const InputDecoration(
            labelText: 'Solde (€)',
            hintText: '0',
            prefixIcon: Icon(Icons.euro_rounded, size: 19),
          ),
        ),
        const SizedBox(height: 14),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final type in const ['Banque', 'Épargne', 'PayPal', 'Autre'])
              GlassChip(
                label: type,
                selected: _type == type,
                onTap: () => setState(() => _type = type),
              ),
          ],
        ),
        const SizedBox(height: 16),
        GlassButton(label: 'Ajouter le compte', icon: Icons.add_rounded, primary: true, onPressed: _add),
        if (data.accounts.isNotEmpty) ...[
          const SizedBox(height: 18),
          Text('Comptes enregistrés', style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: 8),
          for (final account in data.accounts)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  const Icon(Icons.check_circle_outline, size: 17, color: GlassTokens.ok),
                  const SizedBox(width: 9),
                  Expanded(child: Text(account.name, style: Theme.of(context).textTheme.bodyMedium)),
                  Text('${Formatters.eur(account.balance)}', style: Theme.of(context).textTheme.labelMedium),
                ],
              ),
            ),
        ],
      ],
    );
  }
}

/// Page 4 : positions crypto suivies.
class OnboardingCryptoPage extends ConsumerStatefulWidget {
  const OnboardingCryptoPage({super.key});

  @override
  ConsumerState<OnboardingCryptoPage> createState() => _OnboardingCryptoPageState();
}

class _OnboardingCryptoPageState extends ConsumerState<OnboardingCryptoPage> {
  static const _assets = <String, String>{
    'BTC': 'Bitcoin',
    'ETH': 'Ethereum',
    'SOL': 'Solana',
    'USDC': 'USD Coin',
  };

  final Map<String, TextEditingController> _quantities = {};

  @override
  void initState() {
    super.initState();
    for (final symbol in _assets.keys) {
      _quantities[symbol] = TextEditingController();
    }
  }

  @override
  void dispose() {
    for (final controller in _quantities.values) {
      controller.dispose();
    }
    super.dispose();
  }

  void _add() {
    final notifier = ref.read(dashboardProvider.notifier);
    for (final entry in _assets.entries) {
      final raw = _quantities[entry.key]!.text.trim().replaceAll(',', '.');
      final quantity = double.tryParse(raw) ?? 0;
      if (quantity <= 0) continue;
      notifier.addCryptoHolding(symbol: entry.key, name: entry.value, quantity: quantity);
      _quantities[entry.key]!.clear();
    }
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final data = ref.watch(dashboardProvider).asData?.value ?? emptyDashboardData();
    return OnboardingPage(
      icon: Icons.currency_bitcoin_outlined,
      accent: GlassTokens.crypto,
      title: 'Portefeuille crypto',
      subtitle: 'Indiquez les quantités que vous détenez : les prix sont lus en direct '
          '(CoinGecko), sans compte ni clé d’API. Étape facultative.',
      children: [
        for (final entry in _assets.entries) ...[
          TextField(
            key: Key('onboarding-quantity-${entry.key}'),
            controller: _quantities[entry.key],
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: InputDecoration(
              labelText: '${entry.value} (${entry.key})',
              hintText: 'Quantité',
              prefixIcon: const Icon(Icons.currency_bitcoin_outlined, size: 19),
            ),
          ),
          const SizedBox(height: 12),
        ],
        GlassButton(label: 'Ajouter les positions', icon: Icons.add_rounded, primary: true, onPressed: _add),
        if (data.cryptoPositions.isNotEmpty) ...[
          const SizedBox(height: 18),
          Text('Positions enregistrées', style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: 8),
          for (final position in data.cryptoPositions)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  const Icon(Icons.check_circle_outline, size: 17, color: GlassTokens.ok),
                  const SizedBox(width: 9),
                  Expanded(child: Text('${position.symbol} · ${position.name}', style: Theme.of(context).textTheme.bodyMedium)),
                  Text('${position.quantity} $${position.symbol}', style: Theme.of(context).textTheme.labelMedium),
                ],
              ),
            ),
        ],
      ],
    );
  }
}

/// Page 5 : connexion au service Pronote.
class OnboardingPronotePage extends ConsumerStatefulWidget {
  const OnboardingPronotePage({super.key});

  @override
  ConsumerState<OnboardingPronotePage> createState() => _OnboardingPronotePageState();
}

class _OnboardingPronotePageState extends ConsumerState<OnboardingPronotePage> {
  final _url = TextEditingController();
  final _login = TextEditingController();
  final _password = TextEditingController();
  bool _obscure = true;

  @override
  void dispose() {
    _url.dispose();
    _login.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _connect() async {
    if (_login.text.trim().isEmpty || _password.text.isEmpty) return;
    await ref.read(pronoteConnectionProvider.notifier).connect(
          url: _url.text.trim(),
          username: _login.text.trim(),
          password: _password.text,
        );
  }

  @override
  Widget build(BuildContext context) {
    final connection = ref.watch(pronoteConnectionProvider);
    final busy = connection.status == PronoteStatus.connecting;
    return OnboardingPage(
      icon: Icons.menu_book_outlined,
      accent: GlassTokens.pronote,
      title: 'Connexion Pronote',
      subtitle: 'Vos identifiants sont chiffrés dans le coffre de l’appareil et ne sont '
          'envoyés qu’à votre établissement. Étape facultative.',
      children: [
        TextField(
          controller: _url,
          keyboardType: TextInputType.url,
          autocorrect: false,
          decoration: const InputDecoration(
            labelText: 'Adresse de l’espace élève',
            hintText: 'https://mon-etablissement.index-education.net/pronote',
            prefixIcon: Icon(Icons.dns_outlined, size: 19),
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _login,
          autocorrect: false,
          decoration: const InputDecoration(
            labelText: 'Identifiant',
            hintText: 'prenom.nom',
            prefixIcon: Icon(Icons.person_outline_rounded, size: 19),
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _password,
          obscureText: _obscure,
          autocorrect: false,
          enableSuggestions: false,
          decoration: InputDecoration(
            labelText: 'Mot de passe',
            prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19),
            suffixIcon: IconButton(
              onPressed: () => setState(() => _obscure = !_obscure),
              icon: Icon(_obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined, size: 19),
              visualDensity: VisualDensity.compact,
            ),
          ),
        ),
        const SizedBox(height: 16),
        GlassButton(
          label: busy ? 'Connexion…' : 'Se connecter',
          icon: Icons.lock_open_rounded,
          primary: true,
          onPressed: busy ? () {} : _connect,
        ),
        if (connection.status == PronoteStatus.connected) ...[
          const SizedBox(height: 16),
          Row(
            children: [
              const Icon(Icons.check_circle_outline, size: 18, color: GlassTokens.ok),
              const SizedBox(width: 9),
              Expanded(
                child: Text(
                  connection.studentName.isEmpty ? 'Connecté à Pronote' : 'Connecté : ${connection.studentName}',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
            ],
          ),
        ],
        if (connection.status == PronoteStatus.error && connection.error != null) ...[
          const SizedBox(height: 16),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.error_outline_rounded, size: 18, color: GlassTokens.bad),
              const SizedBox(width: 9),
              Expanded(child: Text(connection.error!, style: Theme.of(context).textTheme.labelSmall)),
            ],
          ),
        ],
      ],
    );
  }
}

/// Page 6 : récapitulatif et validation.
class OnboardingSummaryPage extends ConsumerWidget {
  const OnboardingSummaryPage({super.key, required this.onFinish, required this.onLoadDemo});

  final VoidCallback onFinish;
  final VoidCallback onLoadDemo;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final data = ref.watch(dashboardProvider).asData?.value ?? emptyDashboardData();
    final connection = ref.watch(pronoteConnectionProvider);
    return OnboardingPage(
      icon: Icons.check_circle_outline_rounded,
      accent: GlassTokens.ok,
      title: 'Tout est prêt',
      subtitle: 'Vérifiez la configuration, puis lancez l’application. '
          'Vous pourrez tout ajuster ensuite.',
      children: [
        _SummaryRow(
          label: 'Prénom',
          value: data.displayName.isEmpty ? 'Non renseigné' : data.displayName,
        ),
        _SummaryRow(
          label: 'Objectif calorique',
          value: '${Formatters.number(data.calorieTarget)} kcal',
        ),
        _SummaryRow(
          label: 'Objectif d’hydratation',
          value: '${data.waterGoal} verres',
        ),
        _SummaryRow(
          label: 'Comptes bancaires',
          value: data.accounts.isEmpty ? 'Aucun' : '${data.accounts.length}',
        ),
        _SummaryRow(
          label: 'Positions crypto',
          value: data.cryptoPositions.isEmpty ? 'Aucune' : '${data.cryptoPositions.length}',
        ),
        _SummaryRow(
          label: 'Pronote',
          value: connection.isConnected ? 'Connecté' : 'Non configuré',
        ),
        const SizedBox(height: 18),
        GlassButton(label: 'Terminer l’installation', icon: Icons.arrow_forward_rounded, primary: true, onPressed: onFinish),
        const SizedBox(height: 10),
        GlassButton(
          label: 'Charger des données d’exemple',
          icon: Icons.auto_awesome_outlined,
          onPressed: onLoadDemo,
        ),
        const SizedBox(height: 8),
        Text(
          'Les données d’exemple sont un jeu de démonstration : vous pouvez l’effacer '
          'ensuite en supprimant les éléments concernés.',
          style: Theme.of(context).textTheme.labelSmall,
        ),
      ],
    );
  }
}

class _SummaryRow extends StatelessWidget {
  const _SummaryRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        children: [
          Expanded(child: Text(label, style: Theme.of(context).textTheme.labelMedium)),
          Text(value, style: Theme.of(context).textTheme.titleSmall),
        ],
      ),
    );
  }
}
