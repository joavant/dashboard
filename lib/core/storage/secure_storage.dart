import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Stockage chiffré de l'appareil (Android Keystore / EncryptedSharedPreferences).
/// Sert aux identifiants utilisateur (Pronote, banques, etc.) saisis à la main.
class SecureStorage {
  SecureStorage._internal();
  static final SecureStorage instance = SecureStorage._internal();
  final _storage = const FlutterSecureStorage();

  Future<void> write(String key, String value) async {
    await _storage.write(key: key, value: value);
  }

  Future<String?> read(String key) async => _storage.read(key: key);

  Future<void> delete(String key) async => _storage.delete(key: key);

  /// Identifiant Pronote stocké localement (pas de clé API en dur dans le repo).
  Future<void> savePronoteLogin(String login) => write('pronote.login', login);

  Future<String?> getPronoteLogin() => read('pronote.login');

  /// Adresse du serveur Pronote de l'établissement (exemple :
  /// `https://demo.index-education.net/pronote`).
  Future<void> savePronoteServer(String server) => write('pronote.server', server);

  Future<String?> getPronoteServer() => read('pronote.server');

  /// Mot de passe Pronote (hashé / token, jamais en clair).
  Future<void> savePronotePassword(String password) =>
      write('pronote.password', password);

  Future<String?> getPronotePassword() => read('pronote.password');

  /// Clé API bancaire / PayPal optionnelle (mode démo sans clé).
  Future<void> saveApiKey(String key) => write('api.key', key);

  Future<String?> getApiKey() => read('api.key');
}
