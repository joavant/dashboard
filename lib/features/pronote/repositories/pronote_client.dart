import 'package:http/http.dart' as http;

class PronoteHomework {
  const PronoteHomework({
    required this.id,
    required this.subject,
    required this.title,
    required this.dueDate,
  });

  final String id;
  final String subject;
  final String title;
  final String dueDate;
}

/// Client Pronote non-officiel (scraping).
///
/// ⚠️ AVERTISSEMENTS
/// - Pronote n’expose pas d’API publique officielle. Le scraping de
///   l’espace élève peut être contraire aux conditions d’utilisation de
///   Pronote et de l’établissement. Utilisez à vos risques.
/// - Les sélecteurs HTML (classes, identifiants) peuvent changer sans
///   préavis : ce client deviendra inopérant à la moindre modification du
///   site.
/// - Aucun identifiant n’est stocké en dur : les identifiants de l’utilisateur
///   restent sur l’appareil (flutter_secure_storage).
class PronoteClient {
  PronoteClient({http.Client? client}) : _client = client ?? http.Client();
  final http.Client _client;

  /// Récupère les devoirs depuis une URL de connexion Pronote.
  ///
  /// [loginUrl] est l’URL de connexion de l’espace élève de l’utilisateur.
  /// Les identifiants ne doivent jamais être transmis ici en clair ; ils
  /// doivent déjà avoir été gérés par l’appelant via un stockage sécurisé.
  Future<List<PronoteHomework>> fetchHomework(String loginUrl) async {
    final uri = Uri.parse(loginUrl);
    if (!uri.isAbsolute) {
      throw ArgumentError('URL Pronote invalide : $loginUrl');
    }
    final response = await _client.get(uri);
    if (response.statusCode != 200) {
      throw Exception('Ponote HTTP ${response.statusCode}');
    }
    final body = response.body;
    // Parsing minimal de démonstration : à adapter aux sélecteurs réels.
    // Ici on ne fait que renvoyer une liste vide car le scraping réel
    // dépend de la structure HTML de chaque établissement.
    return _parse(body);
  }

  List<PronoteHomework> _parse(String html) {
    // TODO: implémenter le parsing HTML réel quand les sélecteurs sont connus.
    return [];
  }
}
