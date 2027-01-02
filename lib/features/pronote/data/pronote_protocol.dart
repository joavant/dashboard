import 'dart:convert';
import 'dart:math';

import 'package:http/http.dart' as http;

import 'pronote_crypto.dart';

/// Nature des erreurs renvoyées par le serveur Pronote.
enum PronoteErrorKind {
  network,
  unreachable,
  badCredentials,
  accessDenied,
  sessionExpired,
  rateLimited,
  suspendedIp,
  pageUnavailable,
  server,
  unknown,
}

/// Erreur normalisée du client Pronote (message lisible par l'utilisateur).
class PronoteException implements Exception {
  PronoteException(this.message, {this.kind = PronoteErrorKind.unknown});

  final String message;
  final PronoteErrorKind kind;

  bool get isCredentials => kind == PronoteErrorKind.badCredentials;

  @override
  String toString() => message;
}

/// Types de comptes Pronote pris en charge.
enum PronoteAccountKind {
  student('eleve', 3, 'Élève'),
  parent('parent', 2, 'Parent'),
  teacher('professeur', 1, 'Professeur');

  const PronoteAccountKind(this.path, this.id, this.label);

  final String path;
  final int id;
  final String label;
}

/// Noms des champs du protocole, qui ont évolué avec les versions de Pronote.
class PronoteApiProperties {
  const PronoteApiProperties({
    required this.data,
    required this.orderNumber,
    required this.requestId,
    required this.secureData,
    required this.session,
    required this.signature,
  });

  final String data;
  final String orderNumber;
  final String requestId;
  final String secureData;
  final String session;
  final String signature;

  static PronoteApiProperties forVersion(List<int> version) {
    if (_isAtLeast(version, 2025, 1, 3)) {
      return const PronoteApiProperties(
        data: 'data',
        orderNumber: 'no',
        requestId: 'id',
        secureData: 'dataSec',
        session: 'session',
        signature: 'Signature',
      );
    }
    if (_isAtLeast(version, 2024, 3, 9)) {
      return const PronoteApiProperties(
        data: 'data',
        orderNumber: 'numeroOrdre',
        requestId: 'nom',
        secureData: 'donneesSec',
        session: 'session',
        signature: 'Signature',
      );
    }
    return const PronoteApiProperties(
      data: 'donnees',
      orderNumber: 'numeroOrdre',
      requestId: 'nom',
      secureData: 'donneesSec',
      session: 'session',
      signature: '_Signature_',
    );
  }
}

bool _isAtLeast(List<int> version, int major, int minor, int patch) {
  final v = List<int>.from(version);
  while (v.length < 3) {
    v.add(0);
  }
  if (v[0] != major) return v[0] > major;
  if (v[1] != minor) return v[1] > minor;
  return v[2] >= patch;
}

/// Représentation des données « typées » de Pronote (`{_T: type, V: valeur}`).
///
/// - 7 : date (`jj/mm/aaaa` ou `jj/mm/aaaa hh:mm:ss`) ;
/// - 8 / 11 / 26 : plage de valeurs (`[1..3]` ou `[1,4,7]`) ;
/// - 10 : nombre (entier ou décimal à virgule) ;
/// - 21 / 23 / 24 / 25 : contenu libre, objet ou tableau.
class PronoteValue {
  PronoteValue._();

  static Object? parse(Object? raw) {
    if (raw is! Map) return raw;
    final map = Map<String, dynamic>.from(raw);
    final type = map['_T'];
    final value = map['V'];
    if (type is! int || !map.containsKey('V')) return raw;

    switch (type) {
      case 7:
        return parseDate(value is String ? value : null);
      case 8:
      case 11:
      case 26:
        return parseRange(value is String ? value : null);
      case 10:
        return parseNumber(value is String ? value : null);
      default:
        return value;
    }
  }

  /// Lit la valeur brute d'un champ typé sans conversion.
  static Object? raw(Object? container, String key) {
    if (container is! Map) return null;
    final value = container[key];
    if (value is Map && value.containsKey('V')) return value['V'];
    return value;
  }

  static DateTime? parseDate(String? value) {
    if (value == null || value.isEmpty) return null;
    final parts = value.split(' ');
    final date = parts.first.split('/');
    if (date.length < 3) return null;
    final day = int.tryParse(date[0]);
    final month = int.tryParse(date[1]);
    final year = int.tryParse(date[2]);
    if (day == null || month == null || year == null) return null;
    var result = DateTime(year, month, day);
    if (parts.length > 1) {
      final time = parts[1].split(RegExp('[:h]'));
      if (time.length >= 2) {
        final h = int.tryParse(time[0]) ?? 0;
        final m = int.tryParse(time[1]) ?? 0;
        final s = time.length > 2 ? (int.tryParse(time[2]) ?? 0) : 0;
        result = DateTime(year, month, day, h, m, s);
      }
    }
    return result;
  }

  static List<int> parseRange(String? value) {
    if (value == null || value.isEmpty) return const [];
    final content = value.substring(1, value.length - 1);
    final out = <int>[];
    for (final chunk in content.split(',')) {
      final piece = chunk.trim();
      if (piece.isEmpty) continue;
      if (piece.contains('..')) {
        final bounds = piece.split('..');
        final from = int.tryParse(bounds.first) ?? 0;
        final to = int.tryParse(bounds.last) ?? from;
        for (var i = from; i <= to; i++) {
          out.add(i);
        }
      } else {
        final n = int.tryParse(piece);
        if (n != null) out.add(n);
      }
    }
    return out;
  }

  static num? parseNumber(String? value) {
    if (value == null || value.isEmpty) return null;
    final cleaned = value.replaceAll('|', '-');
    if (cleaned.contains(',')) {
      return num.tryParse(cleaned.replaceAll(',', '.'));
    }
    return num.tryParse(cleaned);
  }
}

/// Session Pronote ouverte : URL, identifiant de session, clés AES et
/// compteur d'ordre. Une session est réutilisable pour plusieurs appels.
class PronoteSession {
  PronoteSession({
    required this.baseUrl,
    required this.sessionId,
    required this.accountKind,
    required this.version,
    required this.skipEncryption,
    required this.skipCompression,
    required this.rsaModulusHex,
    required this.rsaExponentHex,
    required this.rsaFromConstants,
    required this.httpOnly,
  });

  /// Modulus RSA 1024 utilisé par Pronote lorsque l'établissement ne fournit
  /// pas les siens dans la page d'accueil.
  static const String rsaModulus1024 =
      'B99B77A3D72D3A29B4271FC7B7300E2F791EB8948174BE7B8024667E915446D4EEA0C2424B8D1EBF7E2DDFF94691C6E994E839225C627D140A8F1146D1B0B5F18A09BBD3D8F421CA1E3E4796B301EEBCCF80D81A32A1580121B8294433C38377083C5517D5921E8A078CDC019B15775292EFDA2C30251B1CCABE812386C893E5';

  static const String rsaExponent1024 = '65537';

  static const String userAgent =
      'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';

  final String baseUrl;
  final int sessionId;
  final PronoteAccountKind accountKind;
  final List<int> version;
  final bool skipEncryption;
  final bool skipCompression;
  final String rsaModulusHex;
  final String rsaExponentHex;
  final bool rsaFromConstants;
  final bool httpOnly;

  /// Vecteur d'initialisation AES (16 octets) et clé de session.
  final List<int> aesIV = _randomBytes(16);
  List<int> aesKey = const [];

  /// Compteur d'ordre : la première requête utilise un vecteur nul.
  int order = 0;

  /// Identifiant « appareil » (utilisé par les demandes de connexion mobile).
  final String deviceUuid = _randomUuid();

  PronoteApiProperties get properties => PronoteApiProperties.forVersion(version);

  static List<int> _randomBytes(int length) {
    final random = Random.secure();
    return List<int>.generate(length, (_) => random.nextInt(256));
  }

  static String _randomUuid() {
    final random = Random.secure();
    final bytes = List<int>.generate(16, (_) => random.nextInt(256));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    final hex = PronoteCrypto.hex(bytes);
    return '${hex.substring(0, 8)}-${hex.substring(8, 12)}-${hex.substring(12, 16)}-'
        '${hex.substring(16, 20)}-${hex.substring(20)}';
  }

  /// Nettoie l'URL saisie par l'utilisateur (retire la page et la barre finale).
  static String cleanUrl(String raw) {
    var value = raw.trim();
    if (value.isEmpty) {
      throw PronoteException('Adresse Pronote vide.', kind: PronoteErrorKind.badCredentials);
    }
    if (!value.startsWith('http://') && !value.startsWith('https://')) {
      value = 'https://$value';
    }
    final uri = Uri.parse(value);
    // Le dernier segment correspond à la page de connexion (« eleve.html ») :
    // on le retire pour obtenir la racine de l'espace.
    final segments = uri.path.split('/').where((s) => s.isNotEmpty).toList();
    if (segments.isNotEmpty && segments.last.contains('.html')) {
      segments.removeLast();
    }
    final path = segments.join('/');
    final normalized = Uri(
      scheme: uri.scheme,
      host: uri.host,
      port: uri.hasPort ? uri.port : null,
      path: path.isEmpty ? '' : '/$path',
    ).toString();
    return normalized.endsWith('/') ? normalized.substring(0, normalized.length - 1) : normalized;
  }

  /// Ouvre une session à partir de la page d'accueil de l'espace élève.
  static Future<PronoteSession> open({
    required String url,
    required http.Client client,
    PronoteAccountKind kind = PronoteAccountKind.student,
  }) async {
    final base = cleanUrl(url);
    final uri = Uri.parse('$base/${kind.path}?fd=1&login=true&bydlg=A6ABB224-12DD-4E31-AD3E-8A39A1C2C335');
    final http.Response response;
    try {
      response = await client.get(uri, headers: const {'User-Agent': userAgent});
    } catch (e) {
      throw PronoteException('Serveur Pronote injoignable ($url).', kind: PronoteErrorKind.network);
    }
    final html = response.body;
    if (response.statusCode != 200) {
      throw PronoteException('Serveur Pronote injoignable (HTTP ${response.statusCode}).',
          kind: PronoteErrorKind.unreachable);
    }
    if (html.contains('Votre adresse IP est provisoirement suspendue')) {
      throw PronoteException('Adresse IP temporairement suspendue par Pronote.',
          kind: PronoteErrorKind.suspendedIp);
    }
    if (html.contains("Le site n'est pas disponible")) {
      throw PronoteException('Le site Pronote n\'est pas disponible.', kind: PronoteErrorKind.pageUnavailable);
    }
    final versionMatch = RegExp(r'>PRONOTE\s*(\d+)\.(\d+)\.(\d+)').firstMatch(html);
    if (versionMatch == null) {
      throw PronoteException('Page Pronote illisible (version non reconnue).',
          kind: PronoteErrorKind.pageUnavailable);
    }
    final version = [
      int.parse(versionMatch.group(1)!),
      int.parse(versionMatch.group(2)!),
      int.parse(versionMatch.group(3)!),
    ];

    final start = parseStart(html);
    final sessionId = int.tryParse('${start['h']}');
    if (sessionId == null) {
      throw PronoteException('Session Pronote introuvable dans la page.',
          kind: PronoteErrorKind.pageUnavailable);
    }

    final bool skipEncryption;
    final bool skipCompression;
    if (_isAtLeast(version, 2025, 1, 3)) {
      skipEncryption = !(start['CrA'] == true);
      skipCompression = !(start['CoA'] == true);
    } else {
      skipEncryption = start['sCrA'] == true;
      skipCompression = start['sCoA'] == true;
    }

    final hasOwnKey = start['MR'] != null && start['ER'] != null;
    return PronoteSession(
      baseUrl: base,
      sessionId: sessionId,
      accountKind: kind,
      version: version,
      skipEncryption: skipEncryption,
      skipCompression: skipCompression,
      rsaModulusHex: hasOwnKey ? '${start['MR']}' : rsaModulus1024,
      rsaExponentHex: hasOwnKey ? '${start['ER']}' : rsaExponent1024,
      rsaFromConstants: !hasOwnKey,
      httpOnly: start['http'] == true,
    );
  }

  /// Extrait l'objet JSON « relaxé » `Start({...})` de la page Pronote.
  ///
  /// Exposée publiquement pour être testable sans accès réseau.
  static Map<String, dynamic> parseStart(String html) {
    final cleaned = html.replaceAll(' ', '').replaceAll('\n', '').replaceAll('\r', '');
    final from = cleaned.indexOf('Start(');
    if (from < 0) {
      throw PronoteException('Session Pronote introuvable dans la page.',
          kind: PronoteErrorKind.pageUnavailable);
    }
    final start = from + 'Start('.length;
    // La page Pronote appelle `Start({...})` dans un bloc `try { … } catch`.
    // On parcourt les accolades (en ignorant le contenu des chaînes) pour
    // trouver la fin exacte de l'objet, quelle que soit la variante de la
    // page servie par l'établissement.
    var depth = 0;
    var inString = false;
    var quote = '';
    var end = cleaned.length;
    var index = start;
    for (; index < cleaned.length; index++) {
      final char = cleaned[index];
      if (inString) {
        if (char == r'\') {
          index++;
          continue;
        }
        if (char == quote) inString = false;
        continue;
      }
      if (char == '"' || char == "'") {
        inString = true;
        quote = char;
        continue;
      }
      if (char == '{' || char == '[') {
        depth++;
      } else if (char == '}' || char == ']') {
        depth--;
        if (depth == 0) {
          index++;
          break;
        }
      }
    }
    end = index;
    if (end <= start) {
      throw PronoteException('Session Pronote introuvable dans la page.',
          kind: PronoteErrorKind.pageUnavailable);
    }
    final raw = cleaned.substring(start, end);
    final normalized = raw
        .replaceAllMapped(
          RegExp("(['\"])?([a-zA-Z0-9_]+)(['\"])?\\s*:"),
          (m) => '"${m.group(2)}": ',
        )
        .replaceAll("'", '"');
    try {
      final decoded = jsonDecode(normalized);
      if (decoded is Map) return Map<String, dynamic>.from(decoded);
    } catch (_) {
      // On retombe sur une analyse «tolérante» ci-dessous.
    }
    return _relaxedJson(raw);
  }

  /// Analyse tolérante d'un objet JavaScript `{a:1,b:'x'}`.
  static Map<String, dynamic> _relaxedJson(String raw) {
    final result = <String, dynamic>{};
    final pattern = RegExp("([a-zA-Z0-9_]+)\\s*:\\s*(\"[^\"]*\"|'[^']*'|[^,}]+)");
    for (final match in pattern.allMatches(raw)) {
      var value = match.group(2)!.trim();
      if (value.startsWith("'") && value.endsWith("'")) {
        value = value.substring(1, value.length - 1);
      } else if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      }
      final asNumber = num.tryParse(value);
      result[match.group(1)!] = asNumber ?? value;
    }
    return result;
  }

  /// Exécute une fonction Pronote et renvoie les données décodées.
  Future<Map<String, dynamic>> call(
    String name, {
    Map<String, dynamic>? payload,
    Map<String, dynamic>? signature,
    Map<String, dynamic>? extraKeys,
    http.Client? client,
  }) async {
    final httpClient = client ?? http.Client();
    try {
      return await _call(name, payload: payload, signature: signature, extraKeys: extraKeys, client: httpClient);
    } on PronoteException {
      rethrow;
    } catch (e) {
      throw PronoteException('Erreur réseau lors de l\'appel Pronote « $name » : $e',
          kind: PronoteErrorKind.network);
    }
  }

  Future<Map<String, dynamic>> _call(
    String name, {
    Map<String, dynamic>? payload,
    Map<String, dynamic>? signature,
    Map<String, dynamic>? extraKeys,
    required http.Client client,
  }) async {
    final props = properties;
    order += 1;
    // Le protocole compte les échanges : l'ordre est incrémenté à chaque
    // requête *et* à chaque réponse (1, 3, 5, …). La toute première requête
    // de la session utilise un vecteur d'initialisation nul (ordre == 1),
    // pour le numéro d'ordre comme pour la charge utile.
    final useEmptyIv = order == 1;
    final requestIv = useEmptyIv ? const <int>[] : aesIV;
    final orderValue = PronoteCrypto.hex(
      PronoteCrypto.aesEncrypt(aesKey, requestIv, PronoteCrypto.utf8Bytes('$order')),
    );
    final url = Uri.parse('$baseUrl/appelfonction/${accountKind.id}/$sessionId/$orderValue');

    final body = <String, dynamic>{};
    if (signature != null) {
      body[props.signature] = signature;
    }
    if (payload != null) {
      body[props.data] = payload;
    }
    if (extraKeys != null) {
      body.addAll(extraKeys);
    }

    var secure = jsonEncode(body);
    if (!skipCompression) {
      final hexJson = PronoteCrypto.hex(PronoteCrypto.utf8Bytes(secure));
      secure = PronoteCrypto.hex(PronoteCrypto.deflateRaw(PronoteCrypto.utf8Bytes(hexJson)));
    }
    if (!skipEncryption) {
      final bytes = skipCompression
          ? PronoteCrypto.utf8Bytes(secure)
          : PronoteCrypto.unhex(secure);
      secure = PronoteCrypto.hex(PronoteCrypto.aesEncrypt(aesKey, requestIv, bytes));
    }

    final http.Response response;
    try {
      response = await client.post(
        url,
        headers: const {
          'Content-Type': 'application/json',
          'User-Agent': userAgent,
        },
        body: jsonEncode({
          props.session: sessionId,
          props.orderNumber: orderValue,
          props.requestId: name,
          props.secureData: secure,
        }),
      );
    } catch (e) {
      throw PronoteException('Serveur Pronote injoignable : $e', kind: PronoteErrorKind.network);
    }

    final raw = response.body;
    // Le serveur compte les échanges : l'ordre est incrémenté à chaque
    // requête *et* à chaque réponse (comme dans les implémentations de
    // référence). Le prochain appel utilisera donc l'ordre + 2.
    order += 1;
    if (raw.contains('La page a expir')) {
      throw PronoteException('Session Pronote expirée, reconnectez-vous.', kind: PronoteErrorKind.sessionExpired);
    }
    if (raw.contains('Votre adresse IP ')) {
      throw PronoteException('Adresse IP temporairement suspendue par Pronote.',
          kind: PronoteErrorKind.suspendedIp);
    }
    if (raw.contains('Vous avez d')) {
      throw PronoteException('Trop de requêtes Pronote, réessayez plus tard.',
          kind: PronoteErrorKind.rateLimited);
    }
    if (raw.contains('s refus')) {
      throw PronoteException('Accès refusé par Pronote.', kind: PronoteErrorKind.accessDenied);
    }

    Object? decoded;
    try {
      decoded = jsonDecode(raw);
    } catch (_) {
      throw PronoteException('Réponse Pronote illisible.', kind: PronoteErrorKind.server);
    }
    if (decoded is! Map) {
      throw PronoteException('Réponse Pronote inattendue.', kind: PronoteErrorKind.server);
    }
    final map = Map<String, dynamic>.from(decoded);
    final error = map['Erreur'];
    if (error is Map) {
      final title = '${error['Titre'] ?? 'Erreur Pronote'}';
      final message = '${error['Message'] ?? ''}'.trim();
      throw PronoteException(message.isEmpty ? title : '$title — $message', kind: PronoteErrorKind.server);
    }

    // Certaines versions renvoient le champ : on accepte les variantes connues.
    var data = map[props.secureData] ?? map['donneesSec'] ?? map['dataSec'];
    if (data == null) {
      throw PronoteException('Réponse Pronote vide (fonction « $name »).', kind: PronoteErrorKind.server);
    }
    if (!skipEncryption) {
      final plain = PronoteCrypto.aesDecrypt(aesKey, aesIV, PronoteCrypto.unhex('$data'));
      var text = utf8.decode(plain, allowMalformed: true);
      if (!skipCompression) {
        text = utf8.decode(PronoteCrypto.inflateRaw(plain), allowMalformed: true);
      }
      // Selon les versions, le serveur renvoie le JSON brut ou sa
      // représentation hexadécimale.
      if (PronoteCrypto.isHexString(text)) {
        text = utf8.decode(PronoteCrypto.unhex(text), allowMalformed: true);
      }
      data = text;
    }
    if (data is String) {
      try {
        data = jsonDecode(data);
      } catch (_) {
        throw PronoteException('Données Pronote illisibles (fonction « $name »).',
            kind: PronoteErrorKind.server);
      }
    }
    if (data is! Map) {
      return <String, dynamic>{'data': data};
    }
    return Map<String, dynamic>.from(data);
  }
}
