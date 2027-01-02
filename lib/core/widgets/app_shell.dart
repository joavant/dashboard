import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../capture/quick_capture.dart';
import '../state/dashboard_state.dart';
import '../state/item.dart';
import '../theme/app_theme.dart';
import 'ambient_background.dart';
import 'glass.dart';

/// Destinations de l'application : la vue d'exécution « Aujourd'hui » d'abord,
/// puis les modules qui portent les données.
const _destinations = ['today', 'tasks', 'calories', 'crypto', 'pronote', 'finance'];

/// Coque commune aux 6 vues : header homogène, navigation tactile, transitions douces.
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.child, required this.location});

  final Widget child;
  final String location;

  String get _current {
    final segments = location.split('/').where((s) => s.isNotEmpty);
    if (segments.isEmpty) return 'today';
    final seg = segments.first;
    return _destinations.contains(seg) ? seg : 'today';
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 840;
    return AmbientBackground(
      child: Scaffold(
        extendBody: true,
        backgroundColor: Colors.transparent,
        body: SafeArea(
          bottom: false,
          child: Row(
            children: [
              if (wide) _Rail(current: _current),
              Expanded(
                child: Column(
                  children: [
                    _Header(current: _current),
                    // La transition entre modules est assurée par le routeur
                    // (MaterialPage + FadeForwardsPageTransitionsBuilder) :
                    // superposer l'ancien et le nouveau sous-tree ici créait
                    // deux Navigators simultanés (GlobalKey dupliqué).
                    Expanded(child: child),
                  ],
                ),
              ),
            ],
          ),
        ),
        bottomNavigationBar: wide ? null : _Dock(current: _current),
      ),
    );
  }
}

class _Header extends ConsumerWidget {
  const _Header({required this.current});
  final String current;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final h = DateTime.now().hour;
    final greeting = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    // Le prénom saisi pendant l'assistant de première utilisation
    // personalize l'accueil (vide si l'utilisateur ne l'a pas renseigné).
    final data = ref.watch(dashboardProvider).asData?.value;
    final name = data?.displayName ?? '';
    final hello = name.isEmpty ? greeting : '$greeting, $name';
    // Tant que l'application n'a aucune donnée, l'en-tête ne prétend pas que
    // tout est synchronisé.
    final configured = data != null &&
        (data.tasks.isNotEmpty ||
            data.meals.isNotEmpty ||
            data.accounts.isNotEmpty ||
            data.cryptoPositions.isNotEmpty ||
            data.transactions.isNotEmpty);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
      child: GlassCard(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        child: LayoutBuilder(
          builder: (context, constraints) {
            // Sur écran étroit, la recherche passe sous le titre : cible tactile
            // plus confortable et aucun débordement.
            final narrow = constraints.maxWidth < 380;
            final title = Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  Container(
                    width: 26, height: 26,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(8),
                      gradient: const LinearGradient(colors: [Color(0x59A78BFA), Color(0x3060A5FA)]),
                      border: Border.all(color: GlassTokens.border),
                    ),
                    child: const Icon(Icons.blur_on_outlined, size: 15, color: GlassTokens.text1),
                  ),
                  const SizedBox(width: 9),
                  Flexible(
                    child: Text(
                      hello,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                ]),
                const SizedBox(height: 2),
                Text(
                  '${Formatters.today()} · ${configured ? 'Tout est synchronisé' : 'Aucune donnée configurée'}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ],
            );
            final search = SizedBox(
              height: GlassTokens.touchTarget,
              child: Material(
                color: Colors.transparent,
                borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                child: InkWell(
                  key: const Key('header-search'),
                  borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                  onTap: () => _openCommandSheet(context),
                  child: Container(
                    padding: EdgeInsets.symmetric(horizontal: narrow ? 10 : 12),
                    decoration: BoxDecoration(
                      color: GlassTokens.fillSubtle,
                      borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                      border: Border.all(color: GlassTokens.border),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.search_rounded, size: 18, color: GlassTokens.text2),
                        if (!narrow) ...[
                          const SizedBox(width: 8),
                          const Text('Rechercher', style: TextStyle(fontSize: 13, color: GlassTokens.text2)),
                        ],
                      ],
                    ),
                  ),
                ),
              ),
            );
            if (narrow) {
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [title, const SizedBox(height: 10), SizedBox(width: double.infinity, child: search)],
              );
            }
            return Row(
              children: [
                Expanded(child: title),
                const SizedBox(width: 12),
                search,
              ],
            );
          },
        ),
      ),
    );
  }
}

class _Dock extends StatelessWidget {
  const _Dock({required this.current});
  final String current;

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Container(
      padding: EdgeInsets.fromLTRB(10, 6, 10, 8 + bottom),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(GlassTokens.radiusLg),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: GlassTokens.blurSigma, sigmaY: GlassTokens.blurSigma),
          child: Container(
            decoration: GlassTokens.cardDecoration(),
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(
              children: [
                for (final view in _destinations)
                  Expanded(
                    child: Semantics(
                      button: true,
                      selected: current == view,
                      label: ModuleIcon.label(view),
                      child: Material(
                        color: Colors.transparent,
                        child: InkWell(
                          onTap: () => context.go(view == 'today' ? '/' : '/$view'),
                          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                          child: Padding(
                            padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 2),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  ModuleIcon.data(view),
                                  size: 20,
                                  color: current == view ? ModuleIcon.accent(view) : GlassTokens.text2,
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  ModuleIcon.label(view),
                                  maxLines: 1,
                                  style: TextStyle(
                                    fontSize: 9.5,
                                    fontWeight: current == view ? FontWeight.w600 : FontWeight.w500,
                                    color: current == view ? GlassTokens.text1 : GlassTokens.text2,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Rail extends StatelessWidget {
  const _Rail({required this.current});
  final String current;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 12, 0, 12),
      child: GlassCard(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 10),
        child: Column(
          children: [
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 10),
              child: Icon(Icons.blur_on_outlined, size: 22, color: GlassTokens.accent),
            ),
            const SizedBox(height: 10),
            for (final view in _destinations) ...[
              SizedBox(
                width: 58,
                height: GlassTokens.touchTarget,
                child: Material(
                  color: Colors.transparent,
                  borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                  child: InkWell(
                    onTap: () => context.go(view == 'today' ? '/' : '/$view'),
                    borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                    child: Container(
                      decoration: BoxDecoration(
                        color: current == view ? GlassTokens.wash : Colors.transparent,
                        borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
                        border: Border.all(color: current == view ? GlassTokens.border : Colors.transparent),
                      ),
                      child: Icon(ModuleIcon.data(view), size: 20, color: current == view ? ModuleIcon.accent(view) : GlassTokens.text2),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 6),
            ],
          ],
        ),
      ),
    );
  }
}

/// Palette de commandes : capture rapide et navigation.
///
/// L'utilisateur écrit une phrase (« Appeler le plombier demain 10h !! ») :
/// l'application en déduit un élément unifié et l'ajoute au plan du jour.
/// Si la saisie correspond à un module ou à une action, la palette propose
/// aussi la navigation.
void _openCommandSheet(BuildContext context) {
  // Le routeur et le contexte hôte sont capturés avant l'ouverture de la feuille :
  // les actions peuvent ainsi être déclenchées après la fermeture du modale.
  final router = GoRouter.of(context);
  final host = context;
  showGlassSheet(
    context,
    title: 'Rechercher, capturer ou exécuter…',
    child: Consumer(
      builder: (context, ref, _) {
        final notifier = ref.read(dashboardProvider.notifier);
        final data = ref.watch(dashboardProvider).asData?.value;
        var query = '';
        return StatefulBuilder(
          builder: (ctx, setState) {
            void go(String view) => router.go(view == 'today' ? '/' : '/$view');
            final actions = <_Command>[
              for (final v in _destinations) _Command(ModuleIcon.label(v), ModuleIcon.data(v), () => go(v)),
              _Command('Nouvelle tâche', Icons.add_task_outlined, () => go('tasks')),
              _Command("Boire un verre d'eau (250 ml)", Icons.water_drop_outlined, () {
                notifier.drinkWater();
                showToast(host, 'Verre d’eau enregistré');
              }),
            ];
            final needle = query.trim().toLowerCase();
            final taskMatches = data == null
                ? <_Command>[]
                : data.tasks.where((t) => t.title.toLowerCase().contains(needle)).take(4).map(
                    (t) => _Command(t.title, Icons.checklist_outlined, () => go('tasks'))).toList();
            final results = [
              ...actions.where((a) => a.label.toLowerCase().contains(needle)),
              ...taskMatches,
            ].take(10).toList();

            // Capture rapide : la saisie est analysée en langage naturel.
            // Si elle correspond à un module ou à une action, c'est une
            // recherche — pas une capture.
            final isNavigation = actions.any((a) => a.label.toLowerCase() == needle);
            final parsed = needle.isEmpty || isNavigation ? null : parseCapture(query);

            Future<void> capture() async {
              // Le messager est capturé avant l'attente : le contexte ne doit
              // pas être utilisé après un gap asynchrone.
              final messenger = ScaffoldMessenger.maybeOf(host);
              final item = await notifier.captureQuick(query);
              if (!ctx.mounted) return;
              Navigator.pop(ctx);
              _showToast(messenger, 'Capturé : ${item.title}');
            }

            return Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextField(
                  autofocus: true,
                  textInputAction: TextInputAction.done,
                  onSubmitted: (_) {
                    if (parsed != null) {
                      capture();
                    } else if (results.isNotEmpty) {
                      Navigator.pop(ctx);
                      results.first.action();
                    }
                  },
                  onChanged: (v) {
                    query = v;
                    setState(() {});
                  },
                  decoration: const InputDecoration(prefixIcon: Icon(Icons.search_rounded, size: 18), hintText: 'Une vue, une action, une tâche…'),
                ),
                if (parsed != null) ...[
                  const SizedBox(height: 12),
                  _CapturePreview(parsed: parsed, onCapture: capture),
                ],
                const SizedBox(height: 12),
                if (results.isEmpty && parsed == null)
                  const Padding(padding: EdgeInsets.all(16), child: Text('Aucun résultat', style: TextStyle(color: GlassTokens.text3))),
                for (final c in results)
                  // `Material` transparent : le ListTile peint son fond et ses
                  // effets d'encre sur le Material le plus proche (sinon ils
                  // seraient masqués par le verre de la feuille).
                  Material(
                    type: MaterialType.transparency,
                    child: ListTile(
                      contentPadding: const EdgeInsets.symmetric(horizontal: 6),
                      leading: Icon(c.icon, size: 19, color: GlassTokens.accent),
                      title: Text(c.label, style: Theme.of(ctx).textTheme.bodyMedium),
                      onTap: () {
                        Navigator.pop(ctx);
                        c.action();
                      },
                    ),
                  ),
              ],
            );
          },
        );
      },
    ),
  );
}

/// Affiche un message temporaire (même rendu que `showToast`, mais sans
/// contexte : utilisé après la fermeture de la feuille de commande).
void _showToast(ScaffoldMessengerState? messenger, String message) {
  messenger?.hideCurrentSnackBar();
  messenger?.showSnackBar(
    SnackBar(
      content: Row(children: [
        const Icon(Icons.check_circle_outline, size: 17, color: GlassTokens.ok),
        const SizedBox(width: 9),
        Expanded(child: Text(message)),
      ]),
      duration: const Duration(seconds: 2),
    ),
  );
}

/// Aperçu de ce que la capture rapide a compris.
class _CapturePreview extends StatelessWidget {
  const _CapturePreview({required this.parsed, required this.onCapture});

  final ParsedCapture parsed;
  final Future<void> Function() onCapture;

  @override
  Widget build(BuildContext context) {
    final due = parsed.due;
    final dueLabel = due == null
        ? 'Sans échéance'
        : 'Pour le ${due.day.toString().padLeft(2, '0')}/${due.month.toString().padLeft(2, '0')}';
    return GlassCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.bolt_rounded, size: 16, color: GlassTokens.accent),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  'Ajouter « ${parsed.title} »',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleSmall,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 4,
            children: [
              GlassBadge(label: itemPriorityLabel(parsed.priority)),
              GlassBadge(label: dueLabel),
              if (parsed.preferredStartMin != null)
                GlassBadge(label: _minutesLabel(parsed.preferredStartMin!), color: GlassTokens.text2),
              GlassBadge(label: '${parsed.durationMin} min', color: GlassTokens.text2),
              if (parsed.context.isNotEmpty) GlassBadge(label: parsed.context, color: GlassTokens.text2),
            ],
          ),
          const SizedBox(height: 12),
          Align(
            alignment: Alignment.centerLeft,
            child: GlassButton(label: 'Ajouter au plan', icon: Icons.add_rounded, compact: true, primary: true, onPressed: () => onCapture()),
          ),
        ],
      ),
    );
  }

  static String _minutesLabel(int minutes) {
    final h = minutes ~/ 60;
    final m = minutes % 60;
    return m == 0 ? '$h h' : '${h}h$m';
  }
}

class _Command {
  const _Command(this.label, this.icon, this.action);
  final String label;
  final IconData icon;
  final VoidCallback action;
}
