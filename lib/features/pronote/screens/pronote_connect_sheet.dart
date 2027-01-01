import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/glass.dart';
import '../data/pronote_connection.dart';
import '../data/pronote_protocol.dart';

/// Feuille de connexion au service Pronote.
///
/// Le formulaire ne fait rien d'autre que transmettre les identifiants au
/// client local : le mot de passe est chiffré par le coffre Android
/// (EncryptedSharedPreferences) et n'est jamais journalisé ni transmis à un
/// service tiers.
class PronoteConnectSheet extends ConsumerStatefulWidget {
  const PronoteConnectSheet({super.key});

  static Future<void> show(BuildContext context) async {
    await showGlassSheet<void>(
      context,
      title: 'Connexion Pronote',
      child: const PronoteConnectSheet(),
    );
  }

  @override
  ConsumerState<PronoteConnectSheet> createState() => _PronoteConnectSheetState();
}

class _PronoteConnectSheetState extends ConsumerState<PronoteConnectSheet> {
  final _url = TextEditingController();
  final _login = TextEditingController();
  final _password = TextEditingController();
  bool _obscure = true;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _url.text = 'https://demo.index-education.net/pronote';
  }

  @override
  void dispose() {
    _url.dispose();
    _login.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _connect() async {
    if (_login.text.trim().isEmpty || _password.text.isEmpty) {
      setState(() {});
      return;
    }
    setState(() => _busy = true);
    final ok = await ref.read(pronoteConnectionProvider.notifier).connect(
          url: _url.text.trim(),
          username: _login.text.trim(),
          password: _password.text,
        );
    if (!mounted) return;
    setState(() => _busy = false);
    if (ok) {
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    final connection = ref.watch(pronoteConnectionProvider);
    final busy = _busy || connection.status == PronoteStatus.connecting;

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Field(
          controller: _url,
          label: 'Adresse de l\'espace élève',
          hint: 'https://mon-etablissement.index-education.net/pronote',
          icon: Icons.dns_outlined,
          keyboardType: TextInputType.url,
          enabled: !busy,
        ),
        const SizedBox(height: 12),
        _Field(
          controller: _login,
          label: 'Identifiant',
          hint: 'prenom.nom',
          icon: Icons.person_outline_rounded,
          enabled: !busy,
        ),
        const SizedBox(height: 12),
        _Field(
          controller: _password,
          label: 'Mot de passe',
          hint: '••••••••',
          icon: Icons.lock_outline_rounded,
          obscure: _obscure,
          enabled: !busy,
          onSuffix: () => setState(() => _obscure = !_obscure),
        ),
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: GlassTokens.cardDecoration(radius: GlassTokens.radiusMd, fillColor: GlassTokens.fillSubtle),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.shield_outlined, size: 17, color: GlassTokens.ok),
              const SizedBox(width: 9),
              Expanded(
                child: Text(
                  'Les identifiants sont chiffrés dans le coffre de l\'appareil (Keystore Android) et ne sont jamais envoyés ailleurs que vers votre établissement.',
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ),
            ],
          ),
        ),
        if (busy && connection.step.isNotEmpty) ...[
          const SizedBox(height: 14),
          Row(children: [
            const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2)),
            const SizedBox(width: 10),
            Expanded(child: Text(connection.step, style: Theme.of(context).textTheme.labelSmall)),
          ]),
        ],
        if (connection.status == PronoteStatus.error && connection.error != null) ...[
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: GlassTokens.cardDecoration(radius: GlassTokens.radiusMd, fillColor: GlassTokens.tint(GlassTokens.bad, 20)),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Icon(Icons.error_outline_rounded, size: 17, color: GlassTokens.bad),
              const SizedBox(width: 9),
              Expanded(child: Text(connection.error!, style: Theme.of(context).textTheme.labelSmall)),
            ]),
          ),
        ],
        const SizedBox(height: 18),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(onPressed: busy ? null : () => Navigator.pop(context), child: const Text('Annuler')),
          const SizedBox(width: 8),
          FilledButton.icon(
            onPressed: busy ? null : _connect,
            icon: const Icon(Icons.lock_open_rounded, size: 18),
            label: Text(busy ? 'Connexion…' : 'Se connecter'),
          ),
        ]),
      ],
    );
  }
}

class _Field extends StatelessWidget {
  const _Field({
    required this.controller,
    required this.label,
    required this.icon,
    this.hint,
    this.obscure = false,
    this.enabled = true,
    this.keyboardType,
    this.onSuffix,
  });

  final TextEditingController controller;
  final String label;
  final String? hint;
  final IconData icon;
  final bool obscure;
  final bool enabled;
  final TextInputType? keyboardType;
  final VoidCallback? onSuffix;

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      obscureText: obscure,
      enabled: enabled,
      keyboardType: keyboardType,
      autocorrect: false,
      enableSuggestions: false,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        prefixIcon: Icon(icon, size: 19),
        suffixIcon: onSuffix == null
            ? null
            : IconButton(
                onPressed: onSuffix,
                icon: Icon(obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined, size: 19),
                visualDensity: VisualDensity.compact,
              ),
      ),
    );
  }
}
