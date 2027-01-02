import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:dashboard/features/pronote/data/pronote_crypto.dart';
import 'package:dashboard/features/pronote/data/pronote_protocol.dart';

/// Page Pronote simulée (version 2024.3.9).
const String _html = '''
<!DOCTYPE html><html><head><title>PRONOTE 2024.3.9</title></head><body>
<script>try{Start({h:123456,a:3,d:false,g:1,sCrA:false,sCoA:false,MR:"",ER:""})}catch(e){}</script>
</body></html>
''';

void main() {
  group('PronoteCrypto', () {
    test('MD5 et SHA-256 conformes aux vecteurs connus', () {
      expect(
        PronoteCrypto.hex(PronoteCrypto.md5(PronoteCrypto.utf8Bytes('abc'))),
        '900150983cd24fb0d6963f7d28e17f72',
      );
      expect(
        PronoteCrypto.hex(PronoteCrypto.sha256(PronoteCrypto.utf8Bytes('abc'))),
        'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
      );
    });

    test('hex / unhex sont symétriques', () {
      final bytes = List<int>.generate(64, (i) => i * 3 % 256);
      expect(PronoteCrypto.unhex(PronoteCrypto.hex(bytes)), bytes);
    });

    test('AES-128 : vecteur FIPS-197 (bloc unique)', () {
      final key = PronoteCrypto.unhex('000102030405060708090a0b0c0d0e0f');
      final plain = PronoteCrypto.unhex('00112233445566778899aabbccddeeff');
      final expected = '69c4e0d86a7b0430d8cdb78070b4c55a';
      expect(
        PronoteCrypto.hex(Aes128.encryptBlock(plain, Aes128.expandKey(key))),
        expected,
      );
      expect(
        PronoteCrypto.hex(Aes128.decryptBlock(
          PronoteCrypto.unhex(expected),
          Aes128.expandKey(key),
        )),
        '00112233445566778899aabbccddeeff',
      );
    });

    test('AES-128-CBC : vecteur NIST SP 800-38A', () {
      final key = PronoteCrypto.unhex('2b7e151628aed2a6abf7158809cf4f3c');
      final iv = PronoteCrypto.unhex('000102030405060708090a0b0c0d0e0f');
      final plain = PronoteCrypto.unhex('6bc1bee22e409f96e93d7e117393172a');
      final expected = '7649abac8119b246cee98e9b12e9197d8964e0b149c10b7b682e6e39aaeb731c';
      expect(PronoteCrypto.hex(Aes128.cbcEncrypt(key, iv, plain)), expected);
      expect(Aes128.cbcDecrypt(key, iv, PronoteCrypto.unhex(expected)), plain);
    });

    test('AES-CBC : chiffrement puis déchiffrement', () {
      final key = List<int>.generate(16, (i) => i + 1);
      final iv = List<int>.generate(16, (i) => i + 40);
      final message = PronoteCrypto.utf8Bytes('Bonjour Pronote');
      final encrypted = PronoteCrypto.aesEncrypt(key, iv, message);
      expect(encrypted.length % 16, 0);
      expect(PronoteCrypto.aesDecrypt(key, iv, encrypted), message);
    });

    test('DEFLATE brut : aller-retour', () {
      // Une charge utile réaliste (JSON répété) se compresse réellement ;
      // sur quelques octets, DEFLATE peut être plus long que l'entrée.
      final payload = '{"donnees":{"liste":[{"id":"1","libelle":"Mathematiques"},'
          '{"id":"2","libelle":"Histoire"},{"id":"3","libelle":"Anglais"}]}}';
      final data = PronoteCrypto.utf8Bytes(payload);
      final deflated = PronoteCrypto.deflateRaw(data);
      expect(deflated.length, lessThan(data.length));
      expect(PronoteCrypto.inflateRaw(deflated), data);
    });

    test('DEFLATE brut : données illisibles rendues vides', () {
      expect(PronoteCrypto.inflateRaw([1, 2, 3, 4, 5]), isEmpty);
    });

    test('RSA : la charge utile chiffre sur 128 octets', () {
      final encrypted = PronoteCrypto.rsaEncrypt(
        PronoteSession.rsaModulus1024,
        PronoteSession.rsaExponent1024,
        List<int>.generate(16, (i) => i),
      );
      expect(encrypted.length, 128);
    });
  });

  group('PronoteValue', () {
    test('convertit les dates', () {
      expect(PronoteValue.parseDate('31/12/2025'), DateTime(2025, 12, 31));
      expect(PronoteValue.parseDate('31/12/2025 08:30:00'), DateTime(2025, 12, 31, 8, 30));
      expect(PronoteValue.parseDate("n'importe quoi"), isNull);
    });

    test('convertit les plages', () {
      expect(PronoteValue.parseRange('[1..3]'), [1, 2, 3]);
      expect(PronoteValue.parseRange('[1,4,7]'), [1, 4, 7]);
    });

    test('convertit les nombres (virgule décimale)', () {
      expect(PronoteValue.parseNumber('14,5'), 14.5);
      expect(PronoteValue.parseNumber('20'), 20);
    });

    test('lit les enveloppes typées', () {
      expect(PronoteValue.parse({'_T': 7, 'V': '01/01/2026'}), DateTime(2026, 1, 1));
      expect(PronoteValue.parse({'_T': 8, 'V': '[2..4]'}), [2, 3, 4]);
      expect(PronoteValue.raw({'descriptif': {'_T': 21, 'V': 'Exercice 3'}}, 'descriptif'), 'Exercice 3');
    });
  });

  group('PronoteSession', () {
    test('nettoie les adresses saisies', () {
      expect(PronoteSession.cleanUrl('https://demo.index-education.net/pronote/eleve.html'),
          'https://demo.index-education.net/pronote');
      expect(PronoteSession.cleanUrl('demo.index-education.net/pronote'),
          'https://demo.index-education.net/pronote');
      expect(PronoteSession.cleanUrl('https://demo.index-education.net/pronote/'),
          'https://demo.index-education.net/pronote');
    });

    test('extrait la session de la page d\'accueil', () {
      final start = PronoteSession.parseStart(_html);
      expect(start['h'], 123456);
      expect(start['a'], 3);
    });

    test('ouvre une session et lit les paramètres', () async {
      final client = MockClient((request) async {
        expect(request.url.path, '/pronote/eleve');
        expect(request.url.queryParameters['login'], 'true');
        return http.Response(_html, 200);
      });
      final session = await PronoteSession.open(
        url: 'https://demo.index-education.net/pronote',
        client: client,
      );
      expect(session.sessionId, 123456);
      expect(session.version, [2024, 3, 9]);
      expect(session.accountKind, PronoteAccountKind.student);
      expect(session.skipEncryption, isFalse);
      expect(session.skipCompression, isFalse);
      expect(session.aesIV.length, 16);
    });

    test('chiffre la charge utile et décrypte la réponse', () async {
      late PronoteSession session;
      String? seenPayload;

      final client = MockClient((request) async {
        if (request.method == 'GET') return http.Response(_html, 200);
        final body = jsonDecode(request.body) as Map<String, dynamic>;
        expect(body['nom'], 'FonctionTest');
        expect(body['session'], 123456);

        // Déchiffrement de la requête (première requête : vecteur nul).
        final cipherBytes = PronoteCrypto.unhex(body['donneesSec'] as String);
        final plain = PronoteCrypto.aesDecrypt(session.aesKey, const [], cipherBytes);
        final hexJson = utf8.decode(PronoteCrypto.inflateRaw(plain));
        seenPayload = utf8.decode(PronoteCrypto.unhex(hexJson));

        // Réponse chiffrée comme le fait le serveur.
        final payload = jsonEncode({'donnees': {'ok': true, 'valeur': 42}});
        final deflated = PronoteCrypto.deflateRaw(
          PronoteCrypto.utf8Bytes(PronoteCrypto.hex(PronoteCrypto.utf8Bytes(payload))),
        );
        final encrypted = PronoteCrypto.hex(
          PronoteCrypto.aesEncrypt(session.aesKey, session.aesIV, deflated),
        );
        return http.Response(jsonEncode({'donneesSec': encrypted}), 200);
      });

      session = await PronoteSession.open(
        url: 'https://demo.index-education.net/pronote',
        client: client,
      );
      final response = await session.call(
        'FonctionTest',
        payload: {'domaine': {'_T': 8, 'V': '[1]'}},
        client: client,
      );

      expect(seenPayload, isNotNull);
      expect(seenPayload, contains('domaine'));
      expect(response['donnees'], isA<Map<String, dynamic>>());
      expect((response['donnees'] as Map)['ok'], isTrue);
      expect((response['donnees'] as Map)['valeur'], 42);
    });

    test('remonte une erreur lisible du serveur', () async {
      final client = MockClient((request) async {
        if (request.method == 'GET') return http.Response(_html, 200);
        return http.Response(
          jsonEncode({
            'Erreur': {'Titre': 'Page expirée', 'Message': 'La page a expiré !'}
          }),
          200,
        );
      });
      final session = await PronoteSession.open(
        url: 'https://demo.index-education.net/pronote',
        client: client,
      );
      await expectLater(
        session.call('FonctionTest', client: client),
        throwsA(isA<PronoteException>()),
      );
    });
  });
}
