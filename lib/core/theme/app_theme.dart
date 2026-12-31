import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

/// Direction artistique Liquid Glass partagée avec la démo web.
///
/// Tokens calibrés : translucidité faible, flou 24px, bordure 1px 9% blanc,
/// reflet supérieur 14% blanc, accents sémantiques par module, chiffres tabulaires.
abstract final class GlassTokens {
  static const Color bg0 = Color(0xFF08090C);
  static const Color bg1 = Color(0xFF0F1117);

  // rgba(255,255,255,0.045), 0.09 border, 0.14 top inset highlight
  static const Color fill = Color(0x0BFFFFFF);
  static const Color fillSubtle = Color(0x07FFFFFF);
  static const Color border = Color(0x17FFFFFF);
  static const Color edge = Color(0x24FFFFFF);
  static const Color wash = Color(0x0EFFFFFF);

  static const Color text1 = Color(0xFFE9ECF2);
  static const Color text2 = Color(0xFF9BA3B4);
  static const Color text3 = Color(0xFF5F6675);

  static const Color ok = Color(0xFF34D399);
  static const Color warn = Color(0xFFFBBF24);
  static const Color bad = Color(0xFFF87171);
  static const Color accent = Color(0xFFA78BFA);

  // Accents par module — cohérents avec la démo
  // Les versions ARGB entières permettent de réutiliser la teinte sans Color.value (déprécié).
  static const int overviewArgb = 0xFFE9ECF2;
  static const int tasksArgb = 0xFFA78BFA;
  static const int caloriesArgb = 0xFFFBBF24;
  static const int cryptoArgb = 0xFF34D399;
  static const int financeArgb = 0xFF60A5FA;
  static const int pronoteArgb = 0xFFF472B6;

  static const Color tasks = Color(tasksArgb);
  static const Color calories = Color(caloriesArgb);
  static const Color crypto = Color(cryptoArgb);
  static const Color finance = Color(financeArgb);
  static const Color pronote = Color(pronoteArgb);
  static const Color overview = Color(overviewArgb);

  static const double blurSigma = 24.0;
  static const double radiusLg = 20.0;
  static const double radiusMd = 14.0;
  static const double radiusSm = 10.0;
  static const double touchTarget = 48.0;

  /// Applique une opacité alpha sans dépendre de Color.withValues (compatible toutes versions).
  static Color tint(Color color, int alpha) => color.withAlpha(alpha);

  static BoxDecoration cardDecoration({double radius = radiusLg, Color? fillColor}) =>
      BoxDecoration(
        color: fillColor ?? fill,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: border, width: 1),
        boxShadow: const [
          BoxShadow(color: Color(0x24FFFFFF), offset: Offset(0, 1), blurRadius: 0, spreadRadius: -1),
          BoxShadow(color: Color(0x57000000), offset: Offset(0, 14), blurRadius: 40),
        ],
      );

  /// Reflet supérieur du verre (inset 0 1px 0 rgba(255,255,255,0.14)).
  static const BoxShadow insetHighlight = BoxShadow(
    color: edge,
    offset: Offset(0, 1),
    blurRadius: 0,
  );
}

/// Thème Material 3 sombre, calibré pour le tactile et la lisibilité.
class AppTheme {
  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: GlassTokens.accent,
      brightness: Brightness.dark,
      surface: GlassTokens.bg0,
      onSurface: GlassTokens.text1,
      primary: GlassTokens.accent,
      secondary: GlassTokens.finance,
      error: GlassTokens.bad,
    );
    final base = ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: GlassTokens.bg0,
      visualDensity: VisualDensity.standard,
      splashFactory: InkSparkle.splashFactory,
      fontFamily: null,
      textTheme: _textTheme,
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        foregroundColor: GlassTokens.text1,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
      cardTheme: CardThemeData(
        color: GlassTokens.fill,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(GlassTokens.radiusLg),
          side: const BorderSide(color: GlassTokens.border),
        ),
      ),
      checkboxTheme: CheckboxThemeData(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        side: const BorderSide(color: GlassTokens.edge, width: 1.5),
        fillColor: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) return GlassTokens.accent;
          return Colors.transparent;
        }),
        checkColor: WidgetStateProperty.all(GlassTokens.bg0),
        visualDensity: VisualDensity.standard,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: GlassTokens.fill,
        indicatorColor: GlassTokens.wash,
        labelTextStyle: WidgetStateProperty.all(
          const TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: GlassTokens.text2),
        ),
      ),
      dividerTheme: const DividerThemeData(color: GlassTokens.border, thickness: 1, space: 1),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: const Color(0x38000000),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        hintStyle: const TextStyle(color: GlassTokens.text3, fontSize: 14),
        labelStyle: const TextStyle(color: GlassTokens.text2, fontSize: 13),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          borderSide: const BorderSide(color: GlassTokens.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          borderSide: const BorderSide(color: GlassTokens.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
          borderSide: const BorderSide(color: GlassTokens.accent, width: 1.5),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: const Color(0x47A78BFA),
          foregroundColor: GlassTokens.text1,
          minimumSize: const Size(0, GlassTokens.touchTarget),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(GlassTokens.radiusMd),
            side: const BorderSide(color: Color(0x66A78BFA)),
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: GlassTokens.text1,
          minimumSize: const Size(0, GlassTokens.touchTarget),
          side: const BorderSide(color: GlassTokens.border),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(GlassTokens.radiusMd)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: GlassTokens.accent,
          minimumSize: const Size(0, GlassTokens.touchTarget),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: const Color(0xEB14161E),
        contentTextStyle: const TextStyle(color: GlassTokens.text1, fontSize: 13),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(GlassTokens.radiusSm),
          side: const BorderSide(color: GlassTokens.border),
        ),
        behavior: SnackBarBehavior.floating,
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: Colors.transparent,
        surfaceTintColor: Colors.transparent,
        modalBackgroundColor: Colors.transparent,
      ),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
        },
      ),
    );
    return base;
  }

  static const TextTheme _textTheme = TextTheme(
    displaySmall: TextStyle(fontSize: 32, fontWeight: FontWeight.w700, letterSpacing: -0.03, color: GlassTokens.text1, fontFeatures: [FontFeature.tabularFigures()]),
    headlineMedium: TextStyle(fontSize: 26, fontWeight: FontWeight.w700, letterSpacing: -0.025, color: GlassTokens.text1, fontFeatures: [FontFeature.tabularFigures()]),
    headlineSmall: TextStyle(fontSize: 21, fontWeight: FontWeight.w600, letterSpacing: -0.02, color: GlassTokens.text1),
    titleLarge: TextStyle(fontSize: 17, fontWeight: FontWeight.w600, letterSpacing: -0.015, color: GlassTokens.text1),
    titleMedium: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: GlassTokens.text1),
    titleSmall: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: GlassTokens.text1),
    bodyLarge: TextStyle(fontSize: 15, color: GlassTokens.text1),
    bodyMedium: TextStyle(fontSize: 13.5, color: GlassTokens.text1),
    bodySmall: TextStyle(fontSize: 12, color: GlassTokens.text2),
    labelLarge: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: GlassTokens.text1),
    labelMedium: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w500, color: GlassTokens.text2),
    labelSmall: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w500, color: GlassTokens.text3),
  );
}
