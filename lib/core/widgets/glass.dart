import 'dart:ui' show FontFeature, ImageFilter;

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

/// Icônes vectorielles distinctives par module (cohérentes avec la démo web).
abstract final class ModuleIcon {
  static IconData data(String view) => switch (view) {
        'today' => Icons.today_outlined,
        'overview' => Icons.dashboard_outlined,
        'tasks' => Icons.checklist_outlined,
        'calories' => Icons.local_fire_department_outlined,
        'crypto' => Icons.currency_bitcoin_outlined,
        'pronote' => Icons.menu_book_outlined,
        'finance' => Icons.credit_card_outlined,
        _ => Icons.dashboard_outlined,
      };

  static Color accent(String view) => switch (view) {
        'today' => GlassTokens.accent,
        'overview' => GlassTokens.overview,
        'tasks' => GlassTokens.tasks,
        'calories' => GlassTokens.calories,
        'crypto' => GlassTokens.crypto,
        'pronote' => GlassTokens.pronote,
        'finance' => GlassTokens.finance,
        _ => GlassTokens.overview,
      };

  static String label(String view) => switch (view) {
        'today' => 'Aujourd’hui',
        'overview' => 'Accueil',
        'tasks' => 'Tâches',
        'calories' => 'Calories',
        'crypto' => 'Crypto',
        'pronote' => 'Pronote',
        'finance' => 'Finances',
        _ => 'Accueil',
      };
}

/// Surface en verre liquide : vraie translucidité, flou 24px, bordure 1px 9%, reflet supérieur 14%.
class GlassCard extends StatelessWidget {
  const GlassCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(18),
    this.margin = EdgeInsets.zero,
    this.radius = GlassTokens.radiusLg,
    this.onTap,
    this.fillColor,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry margin;
  final double radius;
  final VoidCallback? onTap;
  final Color? fillColor;

  @override
  Widget build(BuildContext context) {
    final content = Container(
      decoration: GlassTokens.cardDecoration(radius: radius, fillColor: fillColor),
      padding: padding,
      child: child,
    );
    if (onTap == null) {
      return Container(margin: margin, child: ClipRRect(borderRadius: BorderRadius.circular(radius), child: BackdropFilter(filter: ImageFilter.blur(sigmaX: GlassTokens.blurSigma, sigmaY: GlassTokens.blurSigma), child: content)));
    }
    return Container(
      margin: margin,
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(radius),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(radius),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(radius),
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: GlassTokens.blurSigma, sigmaY: GlassTokens.blurSigma),
              child: content,
            ),
          ),
        ),
      ),
    );
  }
}

/// En-tête homogène pour toutes les cartes et toutes les vues.
class CardHeader extends StatelessWidget {
  const CardHeader({super.key, required this.title, this.subtitle, this.trailing});

  final String title;
  final String? subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleMedium),
                if (subtitle != null) ...[
                  const SizedBox(height: 2),
                  Text(subtitle!, style: Theme.of(context).textTheme.labelSmall),
                ],
              ],
            ),
          ),
          if (trailing != null) ...[const SizedBox(width: 10), Flexible(child: trailing!)],
        ],
      ),
    );
  }
}

/// Bouton compact tactile (zone >= 44dp) avec retour visuel net.
class GlassButton extends StatelessWidget {
  const GlassButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.primary = false,
    this.compact = false,
    this.color,
  });

  final String label;
  final VoidCallback onPressed;
  final IconData? icon;
  final bool primary;
  final bool compact;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final fg = color ?? GlassTokens.text1;
    final height = compact ? 40.0 : GlassTokens.touchTarget;
    return Material(
      color: Colors.transparent,
      borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
        child: Container(
          height: height,
          padding: EdgeInsets.symmetric(horizontal: compact ? 11 : 14),
          decoration: BoxDecoration(
            color: primary ? const Color(0x47A78BFA) : GlassTokens.fillSubtle,
            borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
            border: Border.all(color: primary ? const Color(0x66A78BFA) : GlassTokens.border),
            boxShadow: const [GlassTokens.insetHighlight],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon ?? Icons.add, size: compact ? 15 : 17, color: fg),
              const SizedBox(width: 7),
              Flexible(
                child: Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: compact ? 12.5 : 13.5, fontWeight: FontWeight.w600, color: fg),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Puce de filtre / statut, tactile et non tronquée.
class GlassChip extends StatelessWidget {
  const GlassChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
    this.color,
  });

  final String label;
  final bool selected;
  final VoidCallback? onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      borderRadius: BorderRadius.circular(999),
      child: InkWell(
        onTap: onTap ?? () {},
        borderRadius: BorderRadius.circular(999),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 160),
          curve: Curves.easeOut,
          constraints: const BoxConstraints(minHeight: 40),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            color: selected ? const Color(0x24A78BFA) : GlassTokens.fillSubtle,
            borderRadius: BorderRadius.circular(999),
            border: Border.all(color: selected ? const Color(0x80A78BFA) : GlassTokens.border),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w600,
              color: selected ? GlassTokens.text1 : (color ?? GlassTokens.text2),
            ),
          ),
        ),
      ),
    );
  }
}

/// Segmented control tactile (Liste / Kanban, périodes, etc.).
class GlassSegmented<T> extends StatelessWidget {
  const GlassSegmented({super.key, required this.items, required this.value, required this.onChanged});

  final Map<T, String> items;
  final T value;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(
        color: const Color(0x33000000),
        borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
        border: Border.all(color: GlassTokens.border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: items.entries.map((e) {
          final on = e.key == value;
          return SizedBox(
            height: 38,
            child: Material(
              color: Colors.transparent,
              borderRadius: BorderRadius.circular(11),
              child: InkWell(
                onTap: () => onChanged(e.key),
                borderRadius: BorderRadius.circular(11),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 13),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: on ? GlassTokens.wash : Colors.transparent,
                    borderRadius: BorderRadius.circular(11),
                    boxShadow: on ? const [GlassTokens.insetHighlight] : null,
                  ),
                  child: Text(e.value, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: on ? GlassTokens.text1 : GlassTokens.text2)),
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}

/// Case à cocher tactile 48dp avec animation nette.
class GlassCheckbox extends StatelessWidget {
  const GlassCheckbox({super.key, required this.checked, required this.onChanged, this.label});

  final bool checked;
  final ValueChanged<bool> onChanged;
  final String? label;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      checked: checked,
      label: label,
      child: SizedBox(
        width: GlassTokens.touchTarget,
        height: GlassTokens.touchTarget,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: () => onChanged(!checked),
          child: Center(
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 160),
              width: 24,
              height: 24,
              decoration: BoxDecoration(
                color: checked ? GlassTokens.accent : Colors.transparent,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: checked ? GlassTokens.accent : GlassTokens.edge, width: 1.5),
              ),
              child: Icon(Icons.check_rounded, size: 16, color: checked ? GlassTokens.bg0 : Colors.transparent),
            ),
          ),
        ),
      ),
    );
  }
}

/// Barre de progression calibrée (chiffres tabulaires).
class GlassMeter extends StatelessWidget {
  const GlassMeter({super.key, required this.value, this.color = GlassTokens.accent, this.height = 6});

  /// value entre 0 et 1
  final double value;
  final Color color;
  final double height;

  @override
  Widget build(BuildContext context) {
    final clamped = value.clamp(0.0, 1.0).toDouble();
    return ClipRRect(
      borderRadius: BorderRadius.circular(999),
      child: SizedBox(
        height: height,
        child: Stack(children: [
          Container(color: const Color(0x0FFFFFFF)),
          Align(
            alignment: Alignment.centerLeft,
            child: AnimatedFractionallySizedBox(
              duration: const Duration(milliseconds: 260),
              curve: Curves.easeOut,
              widthFactor: clamped,
              child: Container(decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(999))),
            ),
          ),
        ]),
      ),
    );
  }
}

/// Badge de variation / statut.
class GlassBadge extends StatelessWidget {
  const GlassBadge({super.key, required this.label, this.color = GlassTokens.text2, this.up});

  final String label;
  final Color color;
  final bool? up;

  @override
  Widget build(BuildContext context) {
    final bg = up == null
        ? const Color(0x0FFFFFFF)
        : up!
            ? const Color(0x1A34D399)
            : const Color(0x1AF87171);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: up == null ? GlassTokens.border : (up! ? const Color(0x3834D399) : const Color(0x38F87171))),
      ),
      child: Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: color, fontFeatures: const [FontFeature.tabularFigures()])),
    );
  }
}

/// Carte KPI réutilisable (overview + modules).
class KpiCard extends StatelessWidget {
  const KpiCard({
    super.key,
    required this.icon,
    required this.accent,
    required this.title,
    required this.value,
    this.subtitle,
    this.badge,
    this.onTap,
  });

  final IconData icon;
  final Color accent;
  final String title;
  final String value;
  final String? subtitle;
  final Widget? badge;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      onTap: onTap,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: GlassTokens.tint(accent, 36),
                borderRadius: BorderRadius.circular(9),
                border: Border.all(color: GlassTokens.border),
              ),
              child: Icon(icon, size: 17, color: accent),
            ),
            const SizedBox(width: 9),
            Expanded(child: Text(title, style: Theme.of(context).textTheme.labelMedium, overflow: TextOverflow.visible)),
          ]),
          const SizedBox(height: 12),
          Text(value, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontSize: 23, fontFeatures: const [FontFeature.tabularFigures()]), overflow: TextOverflow.visible),
          if (subtitle != null || badge != null) ...[
            const SizedBox(height: 6),
            if (badge != null) badge! else Text(subtitle!, style: Theme.of(context).textTheme.labelSmall),
          ],
        ],
      ),
    );
  }
}

/// Feuille modale en verre liquide, confortable au toucher et sans débordement clavier.
Future<T?> showGlassSheet<T>(BuildContext context, {required String title, required Widget child}) {
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: Colors.transparent,
    builder: (ctx) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(ctx).bottom),
      child: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 12, 12, 20),
          child: GlassCard(
            padding: const EdgeInsets.all(20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(children: [
                  Expanded(child: Text(title, style: Theme.of(ctx).textTheme.titleLarge)),
                  IconButton(
                    onPressed: () => Navigator.pop(ctx),
                    icon: const Icon(Icons.close_rounded, size: 20),
                    color: GlassTokens.text2,
                    visualDensity: VisualDensity.compact,
                  ),
                ]),
                const SizedBox(height: 16),
                child,
              ],
            ),
          ),
        ),
      ),
    ),
  );
}
