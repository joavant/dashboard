import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/state/dashboard_state.dart';
import '../repositories/crypto_repository.dart';

/// État du rafraîchissement des cotations crypto.
class CryptoLiveState {
  const CryptoLiveState({this.loading = false, this.updatedAt, this.error});

  final bool loading;
  final DateTime? updatedAt;
  final String? error;

  bool get hasData => updatedAt != null;

  CryptoLiveState copyWith({bool? loading, DateTime? updatedAt, String? error, bool clearError = false}) =>
      CryptoLiveState(
        loading: loading ?? this.loading,
        updatedAt: updatedAt ?? this.updatedAt,
        error: clearError ? null : (error ?? this.error),
      );
}

/// Contrôleur des cotations crypto en direct (API publique CoinGecko).
///
/// L'application reste utilisable hors ligne : en cas d'échec réseau, les
/// dernières valeurs connues sont conservées et l'erreur est affichée.
class CryptoLiveController extends StateNotifier<CryptoLiveState> {
  CryptoLiveController(this._ref) : super(const CryptoLiveState());

  final Ref _ref;

  /// Intervalle minimal entre deux rafraîchissements automatiques.
  static const Duration _minimumInterval = Duration(minutes: 10);

  Future<void> refresh({bool force = false}) async {
    if (state.loading) return;
    final last = state.updatedAt;
    if (!force && last != null && DateTime.now().difference(last) < _minimumInterval) return;

    state = state.copyWith(loading: true, clearError: true);
    try {
      final quotes = await CryptoRepository.instance.fetchMap();
      await _ref.read(dashboardProvider.notifier).applyLiveCryptoQuotes(quotes);
      state = state.copyWith(loading: false, updatedAt: DateTime.now(), clearError: true);
    } catch (e) {
      state = state.copyWith(loading: false, error: 'Actualisation impossible : $e');
    }
  }
}

final cryptoLiveProvider = StateNotifierProvider<CryptoLiveController, CryptoLiveState>((ref) {
  return CryptoLiveController(ref);
});

/// Libellé lisible de la dernière actualisation des cotations.
String formatCryptoSync(DateTime? date) {
  if (date == null) return 'Prix de démonstration';
  final minutes = DateTime.now().difference(date).inMinutes;
  if (minutes < 1) return 'Prix en direct · actualisé à l\'instant';
  if (minutes < 60) return 'Prix en direct · actualisé il y a $minutes min';
  final hours = (minutes / 60).round();
  return 'Prix en direct · actualisé il y a $hours h';
}
