import 'dart:convert';

import 'package:http/http.dart' as http;

import '../../../core/state/models.dart';
import '../../../core/theme/app_theme.dart';
import '../models/pronote_homework.dart';
import 'pronote_crypto.dart';
import 'pronote_protocol.dart';

/// Compte Pronote connecté (identité et ressource élève).
class PronoteAccount {
  PronoteAccount({
    required this.session,
    required this.studentName,
    required this.className,
    required this.establishment,
    required this.resourceId,
    required this.resourceType,
  });

  final PronoteSession session;
  final String studentName;
  final String className;
  final String establishment;
  final String resourceId;
  final int resourceType;

  /// Identifiant de la ressource élève, encodé pour les requêtes Pronote.
  Map<String, dynamic> get resource => {
        if (resourceId.isNotEmpty) 'N': resourceId,
        if (studentName.isNotEmpty) 'L': studentName,
        'G': resourceType,
      };
}

/// Client Pronote non officiel.
///
/// ⚠️ Avertissements
/// - Pronote n'expose pas d'API publique : ce client parle le protocole
///   « appelfonction » utilisé par les applications mobiles.
/// - Les identifiants ne sont jamais écrits en dur : ils sont fournis par
///   l'utilisateur et conservés dans le coffre chiffré de l'appareil.
/// - Les établissements peuvent mettre à jour leur version de Pronote : le
///   client gère les variantes connues du protocole (champs renommés en
///   2024.3.9 et 2025.1.3).
class PronoteClient {
  PronoteClient({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;

  /// Ouvre une session et authentifie l'utilisateur.
  ///
  /// [onStep] permet de suivre l'avancement dans l'interface (découverte de
  /// l'établissement, authentification, récupération du profil).
  Future<PronoteAccount> login({
    required String url,
    required String username,
    required String password,
    PronoteAccountKind kind = PronoteAccountKind.student,
    void Function(String step)? onStep,
  }) async {
    onStep?.call('Ouverture de la session Pronote…');
    final session = await PronoteSession.open(url: url, client: _client, kind: kind);

    onStep?.call('Lecture des paramètres de l\'établissement…');
    final parameters = await _instanceParameters(session);

    onStep?.call('Authentification…');
    final identity = await _identify(session, username);
    final user = username;
    final secret = password;
    final effectiveUser = identity.modeCompLog == 1 ? user.toLowerCase() : user;
    final effectiveSecret = identity.modeCompMdp == 1 ? secret.toLowerCase() : secret;
    final key = _middlewareKey(effectiveUser, effectiveSecret, identity.alea);
    final challenge = _solveChallenge(session, identity.challenge, key);
    await _authenticate(session, challenge, key);

    onStep?.call('Récupération du profil…');
    final userParameters = await _userParameters(session);

    onStep?.call('Connexion établie.');
    return _buildAccount(session, parameters, userParameters);
  }

  /// Récupère les devoirs à rendre (semaine `week` à `untilWeek`).
  Future<List<PronoteHomework>> fetchHomework(
    PronoteSession session, {
    int week = 1,
    int? untilWeek,
  }) async {
    final range = untilWeek == null || untilWeek < week ? '[$week]' : '[$week..$untilWeek]';
    final response = await session.call(
      'PageCahierDeTexte',
      signature: _signature(session, onglet: 88),
      payload: {
        'domaine': {'_T': 8, 'V': range},
      },
      client: _client,
    );
    final data = _payload(response);
    final list = _list(data, 'ListeTravauxAFaire');
    final result = <PronoteHomework>[];
    for (final item in list) {
      if (item is! Map) continue;
      final map = Map<String, dynamic>.from(item);
      final subject = _label(map['Matiere']);
      final title = _text(PronoteValue.raw(map, 'descriptif'));
      final due = PronoteValue.parseDate(_text(PronoteValue.raw(map, 'PourLe')));
      final id = '${map['N'] ?? map['id'] ?? result.length}';
      if (title.isEmpty) continue;
      result.add(PronoteHomework(
        id: 'pronote-$id',
        subject: subject.isEmpty ? 'Matière' : subject,
        title: title,
        dueDate: _formatDue(due),
        done: map['TAFFait'] == true,
      ));
    }
    return result;
  }

  /// Récupère l'emploi du temps de la semaine demandée.
  Future<List<ScheduleSlot>> fetchTimetable(
    PronoteSession session, {
    required Map<String, dynamic> resource,
    int week = 1,
  }) async {
    final response = await session.call(
      'PageEmploiDuTemps',
      signature: _signature(session, onglet: 16, resource: resource),
      payload: {
        'avecAbsencesEleve': false,
        'avecAbsencesRessource': true,
        'avecConseilDeClasse': true,
        'avecDisponibilites': true,
        'avecInfosPrefsGrille': true,
        'avecRessourceLibrePiedHoraire': false,
        'estEDTPermanence': false,
        'numeroSemaine': week,
        'NumeroSemaine': week,
        'ressource': resource,
        'Ressource': resource,
      },
      client: _client,
    );
    final data = _payload(response);
    final lessons = _list(data, 'ListeCours');
    final slots = <ScheduleSlot>[];
    for (final item in lessons) {
      if (item is! Map) continue;
      final map = Map<String, dynamic>.from(item);
      final date = PronoteValue.parseDate(_text(PronoteValue.raw(map, 'DateDuCours')));
      final duration = (PronoteValue.parseNumber(_text(map['duree'])) ?? 0).toInt();
      final contents = _list(map, 'ListeContenus');
      var subject = '';
      var teacher = '';
      var room = '';
      for (final content in contents) {
        if (content is! Map) continue;
        final entry = Map<String, dynamic>.from(content);
        final label = '${entry['L'] ?? ''}';
        switch (entry['G']) {
          case 16:
            subject = label;
            break;
          case 3:
            teacher = teacher.isEmpty ? label : '$teacher, $label';
            break;
          case 17:
            room = label;
            break;
        }
      }
      if (subject.isEmpty && teacher.isEmpty && room.isEmpty) continue;
      final start = date ?? DateTime.now();
      final end = start.add(Duration(hours: duration));
      slots.add(ScheduleSlot(
        time: '${_hhmm(start)} - ${_hhmm(end)}',
        subject: subject.isEmpty ? 'Cours' : subject,
        room: room.isEmpty ? 'Salle non précisée' : room,
        professor: teacher.isEmpty ? 'Professeur non précisé' : teacher,
        accent: GlassTokens.pronoteArgb,
      ));
    }
    slots.sort((a, b) => a.time.compareTo(b.time));
    return slots;
  }

  /// Récupère les moyennes par matière de la période demandée.
  Future<List<PronoteGrade>> fetchGrades(
    PronoteSession session, {
    Map<String, dynamic>? period,
  }) async {
    final response = await session.call(
      'DernieresNotes',
      signature: _signature(session, onglet: 198),
      payload: period == null ? <String, dynamic>{} : {'Periode': period},
      client: _client,
    );
    final data = _payload(response);
    final services = _list(data, 'listeServices');
    final grades = <PronoteGrade>[];
    for (final item in services) {
      if (item is! Map) continue;
      final map = Map<String, dynamic>.from(item);
      final subject = _label(map['service']);
      final average = PronoteValue.parseNumber(_text(PronoteValue.raw(map, 'moyEleve')));
      final scale = PronoteValue.parseNumber(_text(PronoteValue.raw(map, 'baremeMoyEleve'))) ?? 20;
      if (subject.isEmpty || average == null) continue;
      final coefficient = (PronoteValue.parseNumber(_text(map['coefficient'])) ?? 1).toInt();
      grades.add(PronoteGrade(
        subject: subject,
        average: scale == 0 ? average.toDouble() : average / scale * 20,
        lastGrade: '${average.toStringAsFixed(1)}/${(scale == 0 ? 20 : scale).toStringAsFixed(0)}',
        coefficient: coefficient,
      ));
    }
    return grades;
  }

  /// Marque (ou décoche) un devoir côté serveur.
  Future<void> setHomeworkDone(PronoteSession session, String id, bool done) async {
    final numericId = id.startsWith('pronote-') ? id.substring('pronote-'.length) : id;
    await session.call(
      'SaisieTAFFaitEleve',
      signature: _signature(session, onglet: 88),
      payload: {
        'listeTAF': [
          {'E': 2, 'N': numericId, 'TAFFait': done},
        ],
      },
      client: _client,
    );
  }

  // --- Étapes internes -------------------------------------------------

  Future<Map<String, dynamic>> _instanceParameters(PronoteSession session) async {
    final uuid = session.httpOnly
        ? base64Encode(session.aesIV)
        : base64Encode(PronoteCrypto.rsaEncrypt(
            session.rsaModulusHex,
            session.rsaExponentHex,
            session.aesIV,
          ));
    final payload = {'identifiantNav': null, 'Uuid': uuid};
    final response = await session.call(
      'FonctionParametres',
      payload: payload,
      extraKeys: {'donnees': payload},
      client: _client,
    );
    final data = response['data'] ?? response['donnees'];
    if (data is! Map) {
      throw PronoteException('Paramètres Pronote illisibles.', kind: PronoteErrorKind.server);
    }
    return Map<String, dynamic>.from(data);
  }

  Future<_Identity> _identify(PronoteSession session, String username) async {
    final response = await session.call(
      'Identification',
      payload: {
        'genreConnexion': 0,
        'genreEspace': session.accountKind.id,
        'identifiant': username,
        'pourENT': false,
        'enConnexionAuto': false,
        'demandeConnexionAuto': false,
        'demandeConnexionAppliMobile': false,
        'demandeConnexionAppliMobileJeton': false,
        'uuidAppliMobile': session.deviceUuid,
        'loginTokenSAV': '',
      },
      client: _client,
    );
    final data = _payload(response);
    final alea = '${data['alea'] ?? ''}';
    final challenge = '${data['challenge'] ?? ''}';
    if (challenge.isEmpty) {
      throw PronoteException('Identifiant Pronote inconnu.', kind: PronoteErrorKind.badCredentials);
    }
    return _Identity(
      alea: alea,
      challenge: challenge,
      modeCompLog: data['modeCompLog'] == 1,
      modeCompMdp: data['modeCompMdp'] == 1,
    );
  }

  Future<void> _authenticate(PronoteSession session, String challenge, List<int> key) async {
    final response = await session.call(
      'Authentification',
      payload: {
        'connexion': 0,
        'challenge': challenge,
        'espace': session.accountKind.id,
      },
      client: _client,
    );
    final data = _payload(response);
    final access = data['Acces'];
    if (access is int && access != 0) {
      final message = data['AccesMessage'];
      final detail = message is Map ? '${message['message'] ?? message['titre'] ?? ''}'.trim() : '';
      if (access == 1) {
        throw PronoteException('Identifiant ou mot de passe incorrect.', kind: PronoteErrorKind.badCredentials);
      }
      if (access == 6 || access == 10) {
        throw PronoteException('Compte Pronote bloqué ou désactivé.', kind: PronoteErrorKind.accessDenied);
      }
      throw PronoteException(
        detail.isEmpty ? 'Connexion Pronote refusée.' : 'Connexion Pronote refusée : $detail',
        kind: PronoteErrorKind.accessDenied,
      );
    }
    final cle = '${data['cle'] ?? ''}';
    if (cle.isEmpty) {
      throw PronoteException('Connexion Pronote refusée.', kind: PronoteErrorKind.badCredentials);
    }
    final decrypted = PronoteCrypto.aesDecrypt(key, session.aesIV, PronoteCrypto.unhex(cle));
    final text = PronoteCrypto.latin1(decrypted);
    final codes = text.split(',');
    final builder = StringBuffer();
    for (final code in codes) {
      final value = int.tryParse(code.trim());
      if (value == null) continue;
      builder.writeCharCode(value);
    }
    session.aesKey = PronoteCrypto.utf8Bytes(builder.toString());
  }

  Future<Map<String, dynamic>> _userParameters(PronoteSession session) async {
    final response = await session.call('ParametresUtilisateur', client: _client);
    final data = _payload(response);
    if (data.isEmpty) {
      throw PronoteException('Profil Pronote illisible.', kind: PronoteErrorKind.server);
    }
    return data;
  }

  PronoteAccount _buildAccount(
    PronoteSession session,
    Map<String, dynamic> parameters,
    Map<String, dynamic> userParameters,
  ) {
    final ressource = userParameters['ressource'];
    final resource = ressource is Map ? Map<String, dynamic>.from(ressource) : <String, dynamic>{};
    final general = parameters['General'];
    final generalMap = general is Map ? Map<String, dynamic>.from(general) : <String, dynamic>{};
    final establishment = _label(resource['Etablissement']).isNotEmpty
        ? _label(resource['Etablissement'])
        : '${generalMap['NomEtablissement'] ?? ''}';
    final className = _label(resource['classeDEleve']);
    final name = _label(resource).isNotEmpty
        ? _label(resource)
        : '${generalMap['Nom'] ?? ''}'.trim();
    return PronoteAccount(
      session: session,
      studentName: name.isEmpty ? 'Élève' : name,
      className: className.isEmpty ? 'Classe non précisée' : className,
      establishment: establishment.isEmpty ? 'Établissement non précisé' : establishment,
      resourceId: '${resource['N'] ?? ''}',
      resourceType: resource['G'] is int ? resource['G'] as int : 3,
    );
  }

  /// Signature de requête : selon la version, la clé change et la ressource
  /// « membre » doit être fournie.
  Map<String, dynamic> _signature(
    PronoteSession session, {
    required int onglet,
    Map<String, dynamic>? resource,
  }) {
    final signature = <String, dynamic>{'onglet': onglet};
    if (session.properties.signature == '_Signature_' && resource != null) {
      signature['membre'] = resource;
    }
    return signature;
  }

  /// Clé d'authentification : `identifiant + SHA256(alea + mot de passe)`.
  List<int> _middlewareKey(String username, String password, String alea) {
    final digest = PronoteCrypto.sha256([
      ...PronoteCrypto.utf8Bytes(alea),
      ...PronoteCrypto.utf8Bytes(password),
    ]);
    return PronoteCrypto.utf8Bytes('$username${PronoteCrypto.hex(digest).toUpperCase()}');
  }

  /// Résolution du défi : on déchiffre le défi et l'on ne conserve qu'un
  /// caractère sur deux, comme l'exige le protocole.
  String _solveChallenge(PronoteSession session, String challenge, List<int> key) {
    try {
      final plain = PronoteCrypto.aesDecrypt(key, session.aesIV, PronoteCrypto.unhex(challenge));
      final text = PronoteCrypto.latin1(plain);
      final buffer = StringBuffer();
      for (var i = 0; i < text.length; i += 2) {
        buffer.write(text[i]);
      }
      final solution = PronoteCrypto.hex(
        PronoteCrypto.aesEncrypt(key, session.aesIV, PronoteCrypto.utf8Bytes(buffer.toString())),
      );
      return solution;
    } catch (_) {
      throw PronoteException('Identifiant ou mot de passe incorrect.', kind: PronoteErrorKind.badCredentials);
    }
  }

  // --- Aides de lecture ------------------------------------------------

  Map<String, dynamic> _payload(Map<String, dynamic> response) {
    final data = response['data'] ?? response['donnees'];
    if (data is Map) return Map<String, dynamic>.from(data);
    return <String, dynamic>{};
  }

  List<dynamic> _list(Map<String, dynamic> container, String key) {
    final value = container[key];
    if (value is Map) {
      final inner = value['V'];
      if (inner is List) return inner;
    }
    if (value is List) return value;
    return const [];
  }

  String _label(Object? value) {
    if (value is Map) {
      final map = Map<String, dynamic>.from(value);
      return '${map['L'] ?? map['libelle'] ?? ''}';
    }
    return '${value ?? ''}';
  }

  String _text(Object? value) => '${value ?? ''}'.trim();

  String _formatDue(DateTime? date) {
    if (date == null) return 'Bientôt';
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
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final target = DateTime(date.year, date.month, date.day);
    final days = target.difference(today).inDays;
    if (days == 0) return 'Aujourd\'hui (${date.day} ${months[date.month - 1]})';
    if (days == 1) return 'Demain (${date.day} ${months[date.month - 1]})';
    if (days == -1) return 'Hier';
    if (days > 1 && days < 7) return 'Dans $days jours';
    return '${date.day} ${months[date.month - 1]}';
  }

  String _hhmm(DateTime value) =>
      '${value.hour.toString().padLeft(2, '0')}h${value.minute.toString().padLeft(2, '0')}';
}

class _Identity {
  const _Identity({
    required this.alea,
    required this.challenge,
    required this.modeCompLog,
    required this.modeCompMdp,
  });

  final String alea;
  final String challenge;
  final bool modeCompLog;
  final bool modeCompMdp;
}
