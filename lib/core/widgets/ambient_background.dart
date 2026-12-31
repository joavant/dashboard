import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

/// Arrière-plan ambiant subtil : lueurs dérivantes + fines particules.
/// Donne au verre liquide une profondeur réelle sans jamais gêner la lecture.
/// Equivalent mobile du champ Three.js de la démo (GPU léger, respecte disableAnimations).
class AmbientBackground extends StatefulWidget {
  const AmbientBackground({super.key, required this.child});

  final Widget child;

  @override
  State<AmbientBackground> createState() => _AmbientBackgroundState();
}

class _AmbientBackgroundState extends State<AmbientBackground> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: const Duration(seconds: 26))..repeat();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _syncAnimation();
  }

  /// L'animation tourne uniquement si l'utilisateur ne l'a pas désactivée
  /// (accessibilité) et si le widget est visible (TickerMode).
  void _syncAnimation() {
    final reduced = MediaQuery.disableAnimationsOf(context);
    final muted = TickerMode.of(context);
    if (reduced || muted) {
      if (_controller.isAnimating) _controller.stop();
    } else if (!_controller.isAnimating) {
      _controller.repeat();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Positioned.fill(
          child: DecoratedBox(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [GlassTokens.bg1, GlassTokens.bg0],
                stops: [0, 0.7],
              ),
            ),
          ),
        ),
        Positioned.fill(
          child: AnimatedBuilder(
            animation: _controller,
            builder: (context, _) => CustomPaint(
              painter: _AmbientPainter(phase: _controller.value * math.pi * 2),
            ),
          ),
        ),
        widget.child,
      ],
    );
  }
}

class _AmbientPainter extends CustomPainter {
  _AmbientPainter({required this.phase});

  final double phase;

  @override
  void paint(Canvas canvas, Size size) {
    // Lueurs radiales très douces (opacité <= 0.09)
    _glow(canvas, Offset(size.width * (0.18 + 0.04 * math.sin(phase)), size.height * 0.10),
        size.width * 0.65, GlassTokens.tint(GlassTokens.accent, 20));
    _glow(canvas, Offset(size.width * (0.86 + 0.03 * math.cos(phase)), size.height * 0.22),
        size.width * 0.55, GlassTokens.tint(GlassTokens.finance, 18));
    _glow(canvas, Offset(size.width * 0.52, size.height * (0.92 + 0.03 * math.sin(phase * 0.7))),
        size.width * 0.6, GlassTokens.tint(GlassTokens.crypto, 14));

    // Fines particules dérivantes
    final rnd = math.Random(42);
    final paint = Paint()..color = const Color(0x3FC7D2FE);
    for (var i = 0; i < 28; i++) {
      final bx = rnd.nextDouble();
      final by = rnd.nextDouble();
      final r = 0.8 + rnd.nextDouble() * 1.1;
      final drift = math.sin(phase + i * 1.7) * 8;
      canvas.drawCircle(Offset(bx * size.width + drift, by * size.height + drift * 0.5), r, paint);
    }
  }

  void _glow(Canvas canvas, Offset center, double radius, Color color) {
    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..shader = RadialGradient(colors: [color, Colors.transparent]).createShader(Rect.fromCircle(center: center, radius: radius)),
    );
  }

  @override
  bool shouldRepaint(_AmbientPainter old) => old.phase != phase;
}
