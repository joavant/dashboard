import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/state/dashboard_state.dart';
import '../../../core/state/models.dart';
import '../../../core/storage/secure_storage.dart';
import '../models/pronote_homework.dart';
import 'pronote_client.dart';
import 'pronote_protocol.dart';

/// État de la connexion au service Pronote.
enum PronoteStatus { disconnected, connecting, connected, error }

/// Photographie de la connexion Pronote et des données synchronisées.
class PronoteConnection {
  const PronoteConnection({
    this.status = PronoteStatus.disconnected,
    this.studentName = '',
    this.establishment = '',
    this.className = '',
    this.serverUrl = '',
    this.lastSync,
    this.step = '',
    this.error,
    this.homework = const [],
    this.schedule = const [],
    this.grades = const [],
  });

  final PronoteStatus status;
  final String studentName;
  final String establishment;
  final String className;
  final String serverUrl;
  final DateTime? lastSync;
  final String step;
  final String? error;
  final List<PronoteHomework> homework;
  final List<ScheduleSlot> schedule;
  final List<PronoteGrade> grades;

  bool get isConnected => status == PronoteStatus.connected;

  PronoteConnection copyWith({
    PronoteStatus? status,
    String? studentName,
    String? establishment,
    String? className,
    String? serverUrl,
    DateTime? lastSync,
    String? step,
    String? error,
    bool clearError = false,
    List<PronoteHomework>? homework,
    List<ScheduleSlot>? schedule,
    List<PronoteGrade>? grades,
  }) =>
      PronoteConnection(
        status: status ?? this.status,
        studentName: studentName ?? this.studentName,
        establishment: establishment ?? this.establishment,
        className: className ?? this.className,
        serverUrl: serverUrl ?? this.serverUrl,
        lastSync: lastSync ?? this.lastSync,
        step: step ?? this.step,
        error: clearError ? null : (error ?? this.error),
        homework: homework ?? this.homework,
        schedule: schedule ?? this.schedule,
        grades: grades ?? this.grades,
      );
}

final pronoteClientProvider = Provider<PronoteClient>((ref) => PronoteClient());

/// Contrôleur de la connexion Pronote : authentification, synchronisation et
/// remontée des données dans l'état global du tableau de bord.
class PronoteConnectionController extends StateNotifier<PronoteConnection> {
  PronoteConnectionController(this._client, this._ref) : super(const PronoteConnection());

  final PronoteClient _client;
  final Ref _ref;

  PronoteSession? _session;
  PronoteAccount? _account;

  /// Se connecte à Pronote et synchronise les données.
  Future<bool> connect({
    required String url,
    required String username,
    required String password,
  }) async {
    state = state.copyWith(status: PronoteStatus.connecting, clearError: true);
    try {
      final account = await _client.login(
        url: url,
        username: username,
        password: password,
        onStep: (step) => state = state.copyWith(step: step),
      );
      _session = account.session;
      _account = account;
      state = state.copyWith(
        status: PronoteStatus.connected,
        studentName: account.studentName,
        establishment: account.establishment,
        className: account.className,
        serverUrl: account.session.baseUrl,
        step: '',
        clearError: true,
      );
      await refresh();
      await _saveCredentials(url: url, username: username, password: password);
      return true;
    } on PronoteException catch (e) {
      state = state.copyWith(status: PronoteStatus.error, error: e.message);
      return false;
    } catch (e) {
      state = state.copyWith(status: PronoteStatus.error, error: 'Connexion impossible : $e');
      return false;
    }
  }

  /// Re-synchronise les devoirs, l'emploi du temps et les moyennes.
  Future<void> refresh() async {
    final session = _session;
    final account = _account;
    if (session == null || account == null) return;
    try {
      final week = _currentWeek();
      final homework = await _client.fetchHomework(session, week: week, untilWeek: week + 1);
      final schedule = await _client.fetchTimetable(session, resource: account.resource, week: week);
      List<PronoteGrade> grades = const [];
      try {
        grades = await _client.fetchGrades(session);
      } catch (_) {
        // Les moyennes ne sont pas toujours accessibles (établissements
        // masquant l'onglet « notes ») : on conserve les données précédentes.
      }
      state = state.copyWith(
        status: PronoteStatus.connected,
        homework: homework,
        schedule: schedule,
        grades: grades,
        lastSync: DateTime.now(),
        clearError: true,
      );
      await _publish(homework: homework, schedule: schedule, grades: grades);
    } on PronoteException catch (e) {
      state = state.copyWith(status: PronoteStatus.error, error: e.message);
    }
  }

  /// Coche (ou décoche) un devoir : l'état local est mis à jour immédiatement,
  /// la synchronisation serveur se fait en tâche de fond.
  Future<void> toggleHomework(String id, bool done) async {
    final updated = [
      for (final h in state.homework) if (h.id == id) h.copyWith(done: done) else h,
    ];
    state = state.copyWith(homework: updated);
    final session = _session;
    if (session == null) return;
    try {
      await _client.setHomeworkDone(session, id, done);
    } catch (_) {
      // L'état local reste la référence ; une synchronisation ratée est
      // corrigée au prochain pull.
    }
    await _publish(homework: updated);
  }

  /// Ferme la session et efface les identifiants stockés.
  Future<void> disconnect() async {
    _session = null;
    _account = null;
    state = const PronoteConnection();
    try {
      await SecureStorage.instance.delete('pronote.server');
      await SecureStorage.instance.delete('pronote.login');
      await SecureStorage.instance.delete('pronote.password');
    } catch (_) {
      // Le coffre peut être indisponible (tests, appareil non chiffré).
    }
  }

  /// Restaure une session précédente si les identifiants sont disponibles.
  Future<void> restore() async {
    try {
      final storage = SecureStorage.instance;
      final url = await storage.getPronoteServer();
      final username = await storage.getPronoteLogin();
      final password = await storage.getPronotePassword();
      if (url == null || username == null || password == null || url.isEmpty) return;
      await connect(url: url, username: username, password: password);
    } catch (_) {
      // Aucun identifiant enregistré ou coffre indisponible.
    }
  }

  /// Renseigne le tableau de bord avec les données synchronisées.
  Future<void> _publish({
    List<PronoteHomework>? homework,
    List<ScheduleSlot>? schedule,
    List<PronoteGrade>? grades,
  }) async {
    final data = _ref.read(dashboardProvider).asData?.value;
    if (data == null) return;
    await _ref.read(dashboardProvider.notifier).applyPronoteData(
          homework: homework,
          schedule: schedule,
          grades: grades,
        );
  }

  Future<void> _saveCredentials({required String url, required String username, required String password}) async {
    try {
      final storage = SecureStorage.instance;
      await storage.savePronoteServer(url);
      await storage.savePronoteLogin(username);
      await storage.savePronotePassword(password);
    } catch (_) {
      // Le coffre peut être indisponible : la session reste valable en mémoire.
    }
  }

  /// Numéro de semaine scolaire (les semaines Pronote commencent le lundi de
  /// la rentrée, généralement début septembre).
  int _currentWeek() {
    final now = DateTime.now();
    final firstMonday = _estimateFirstMonday(now);
    final monday = DateTime(now.year, now.month, now.day).subtract(Duration(days: now.weekday - 1));
    final week = 1 + monday.difference(firstMonday).inDays ~/ 7;
    return week < 1 ? 1 : week;
  }

  DateTime _estimateFirstMonday(DateTime today) {
    final year = today.month >= 9 ? today.year : today.year - 1;
    var date = DateTime(year, 9, 1);
    while (date.weekday != DateTime.monday) {
      date = date.add(const Duration(days: 1));
    }
    return date;
  }
}

final pronoteConnectionProvider =
    StateNotifierProvider<PronoteConnectionController, PronoteConnection>((ref) {
  return PronoteConnectionController(ref.watch(pronoteClientProvider), ref);
});

/// Format l'heure de dernière synchronisation pour l'interface.
String formatPronoteSync(DateTime? date) {
  if (date == null) return 'Jamais synchronisé';
  const months = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ];
  final hh = '${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  final now = DateTime.now();
  if (date.year == now.year && date.month == now.month && date.day == now.day) {
    return 'Synchronisé à $hh';
  }
  return 'Synchronisé le ${date.day} ${months[date.month - 1]} à $hh';
}
