import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart' as crypto;
import 'package:pointycastle/export.dart' as pc;

/// Primitives cryptographiques du protocole « appelfonction » de Pronote.
///
/// Le protocole mélange quatre primitives :
/// - AES-128-CBC, dont la clé est `MD5(clé métier)` et le vecteur `MD5(IV)`
///   (ou 16 octets nuls pour la toute première requête) ;
/// - DEFLATE brut (sans en-tête zlib) appliqué à la représentation hexadécimale
///   du JSON ;
/// - MD5 / SHA-256 pour dériver les clés d'authentification ;
/// - RSA-1024 (PKCS#1 v1.5) pour transporter l'IV de session au serveur.
class PronoteCrypto {
  PronoteCrypto._();

  static List<int> md5(List<int> data) => crypto.md5.convert(data).bytes;

  static List<int> sha256(List<int> data) => crypto.sha256.convert(data).bytes;

  static List<int> utf8Bytes(String value) => utf8.encode(value);

  /// Interprète une suite d'octets comme une chaîne latin-1 (convention
  /// utilisée par les implémentations JavaScript du protocole).
  static String latin1(List<int> bytes) => String.fromCharCodes(bytes);

  static String hex(List<int> bytes) =>
      bytes.map((b) => (b & 0xff).toRadixString(16).padLeft(2, '0')).join();

  /// Décode une chaîne hexadécimale (ignore les espaces et séparateurs).
  static List<int> unhex(String value) {
    final cleaned = value.replaceAll(RegExp(r'[^0-9a-fA-F]'), '');
    final out = <int>[];
    for (var i = 0; i + 1 < cleaned.length; i += 2) {
      out.add(int.parse(cleaned.substring(i, i + 2), radix: 16));
    }
    return out;
  }

  static bool isHexString(String value) {
    if (value.isEmpty || value.length.isOdd) return false;
    return RegExp(r'^[0-9a-fA-F]+$').hasMatch(value);
  }

  /// Chiffrement AES-CBC : la clé et le vecteur sont condensés en MD5.
  ///
  /// Un vecteur vide signifie « vecteur nul » (première requête de session).
  static List<int> aesEncrypt(List<int> keyMaterial, List<int> ivMaterial, List<int> data) {
    final key = md5(keyMaterial);
    final iv = ivMaterial.isEmpty ? List<int>.filled(16, 0) : md5(ivMaterial);
    final cipher = pc.PaddedBlockCipherImpl(pc.PKCS7Padding(), pc.CBCBlockCipher(pc.AESEngine()));
    cipher.init(
      false,
      pc.PaddedParameters(
        pc.ParametersWithIV<pc.KeyParameter>(pc.KeyParameter(Uint8List.fromList(key)), Uint8List.fromList(iv)),
        128,
      ),
    );
    return cipher.process(Uint8List.fromList(data));
  }

  /// Déchiffrement AES-CBC (mêmes conventions que [aesEncrypt]).
  static List<int> aesDecrypt(List<int> keyMaterial, List<int> ivMaterial, List<int> data) {
    final key = md5(keyMaterial);
    final iv = ivMaterial.isEmpty ? List<int>.filled(16, 0) : md5(ivMaterial);
    final cipher = pc.PaddedBlockCipherImpl(pc.PKCS7Padding(), pc.CBCBlockCipher(pc.AESEngine()));
    cipher.init(
      true,
      pc.PaddedParameters(
        pc.ParametersWithIV<pc.KeyParameter>(pc.KeyParameter(Uint8List.fromList(key)), Uint8List.fromList(iv)),
        128,
      ),
    );
    return cipher.process(Uint8List.fromList(data));
  }

  /// DEFLATE brut (niveau 6) : c'est le format attendu par les serveurs.
  static List<int> deflateRaw(List<int> data) =>
      ZLibCodec(raw: true, level: 6).encode(Uint8List.fromList(data));

  /// Inflation DEFLATE brute.
  static List<int> inflateRaw(List<int> data) {
    try {
      return ZLibCodec(raw: true).decode(Uint8List.fromList(data));
    } on ZLibException {
      return const [];
    }
  }

  /// Chiffrement RSA PKCS#1 v1.5 avec une clé publique (modulus/exposant en hex).
  ///
  /// La charge utile transportée (l'IV de session) n'est pas secrète : le
  /// serveur la connaît par construction, l'opération sert uniquement à
  /// prouver la maîtrise de la clé publique de l'établissement.
  static List<int> rsaEncrypt(String modulusHex, String exponentHex, List<int> data) {
    final engine = pc.RSAEngine();
    final publicKey = pc.PublicKey<pc.RSAPublicKey>(
      pc.RSAPublicKey(
        BigInt.parse(modulusHex, radix: 16),
        BigInt.parse(exponentHex, radix: 16),
      ),
    );
    final encoding = pc.PKCS1Encoding(engine);
    encoding.init(true, publicKey);
    return encoding.process(Uint8List.fromList(data));
  }
}
