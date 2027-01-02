import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:crypto/crypto.dart' as crypto;

/// Primitives cryptographiques du protocole « appelfonction » de Pronote.
///
/// Le protocole mélange quatre primitives :
/// - AES-128-CBC, dont la clé est `MD5(clé métier)` et le vecteur `MD5(IV)`
///   (ou 16 octets nuls pour la toute première requête) ;
/// - DEFLATE brut (sans en-tête zlib) appliqué à la représentation hexadécimale
///   du JSON ;
/// - MD5 / SHA-256 pour dériver les clés d'authentification ;
/// - RSA-1024 (PKCS#1 v1.5) pour transporter l'IV de session au serveur.
///
/// AES est implémenté ici (au lieu d'une dépendance externe) afin de garder un
/// comportement stable et vérifiable : le vecteur FIPS-197 est testé dans
/// `test/pronote_protocol_test.dart`.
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
    return Aes128.cbcEncrypt(key, iv, data);
  }

  /// Déchiffrement AES-CBC (mêmes conventions que [aesEncrypt]).
  static List<int> aesDecrypt(List<int> keyMaterial, List<int> ivMaterial, List<int> data) {
    final key = md5(keyMaterial);
    final iv = ivMaterial.isEmpty ? List<int>.filled(16, 0) : md5(ivMaterial);
    return Aes128.cbcDecrypt(key, iv, data);
  }

  /// DEFLATE brut (niveau 6) : c'est le format attendu par les serveurs.
  static List<int> deflateRaw(List<int> data) =>
      ZLibCodec(raw: true, level: 6).encode(data);

  /// Inflation DEFLATE brute (renvoie une liste vide si les données sont
  /// illisibles : le appelant traitera alors l'erreur au niveau du protocole).
  static List<int> inflateRaw(List<int> data) {
    try {
      return ZLibCodec(raw: true).decode(data);
    } catch (_) {
      return const [];
    }
  }

  /// Chiffrement RSA PKCS#1 v1.5 avec une clé publique (modulus/exposant en
  /// hexadécimal).
  ///
  /// La charge utile transportée (l'IV de session) n'est pas secrète : le
  /// serveur la connaît par construction, l'opération sert uniquement à
  /// prouver la maîtrise de la clé publique de l'établissement.
  static List<int> rsaEncrypt(String modulusHex, String exponentHex, List<int> data) {
    final modulus = BigInt.parse(modulusHex, radix: 16);
    final exponent = BigInt.parse(exponentHex, radix: 16);
    final size = (modulus.bitLength + 7) ~/ 8;
    if (data.length > size - 11) {
      throw ArgumentError('Charge utile RSA trop grande ($data.length octets).');
    }
    final random = Random.secure();
    final padding = List<int>.filled(size - data.length - 3, 0);
    for (var i = 0; i < padding.length; i++) {
      var byte = random.nextInt(256);
      while (byte == 0) {
        byte = random.nextInt(256);
      }
      padding[i] = byte;
    }
    final block = <int>[0x00, 0x02, ...padding, 0x00, ...data];
    final encrypted = _toBigInt(block).modPow(exponent, modulus);
    return _toBytes(encrypted, size);
  }

  static BigInt _toBigInt(List<int> bytes) {
    var result = BigInt.zero;
    for (final byte in bytes) {
      result = (result << 8) | BigInt.from(byte & 0xff);
    }
    return result;
  }

  static List<int> _toBytes(BigInt value, int size) {
    final out = List<int>.filled(size, 0);
    var remaining = value;
    for (var i = size - 1; i >= 0; i--) {
      out[i] = (remaining & BigInt.from(0xff)).toInt();
      remaining = remaining >> 8;
    }
    return out;
  }
}

/// AES-128 (chiffrement par blocs) en Dart pur, avec le mode CBC et le
/// remplissage PKCS#7.
class Aes128 {
  Aes128._();

  static const int blockSize = 16;
  static const int rounds = 10;

  static final List<int> _sbox = _buildSbox();
  static final List<int> _inverseSbox = _buildInverseSbox();

  /// Table de substitution : inverse multiplicatif dans GF(2^8) puis
  /// transformation affine.
  static List<int> _buildSbox() {
    final sbox = List<int>.filled(256, 0);
    for (var i = 0; i < 256; i++) {
      final inverse = i == 0 ? 0 : _power(i, 254);
      sbox[i] = inverse ^
          _rotateLeft(inverse, 1) ^
          _rotateLeft(inverse, 2) ^
          _rotateLeft(inverse, 3) ^
          _rotateLeft(inverse, 4) ^
          0x63;
    }
    return sbox;
  }

  static List<int> _buildInverseSbox() {
    final inverse = List<int>.filled(256, 0);
    for (var i = 0; i < 256; i++) {
      inverse[_sbox[i]] = i;
    }
    return inverse;
  }

  static int _rotateLeft(int value, int shift) =>
      ((value << shift) | (value >> (8 - shift))) & 0xff;

  static int _multiply(int a, int b) {
    var result = 0;
    var x = a;
    var y = b;
    while (y != 0) {
      if ((y & 1) != 0) {
        result ^= x;
      }
      final high = (x & 0x80) != 0;
      x = (x << 1) & 0xff;
      if (high) {
        x ^= 0x1b;
      }
      y >>= 1;
    }
    return result & 0xff;
  }

  static int _power(int base, int exponent) {
    var result = 1;
    var value = base;
    var remaining = exponent;
    while (remaining > 0) {
      if ((remaining & 1) != 0) {
        result = _multiply(result, value);
      }
      value = _multiply(value, value);
      remaining >>= 1;
    }
    return result & 0xff;
  }

  static int _xtime(int value) => ((value << 1) ^ ((value & 0x80) != 0 ? 0x1b : 0)) & 0xff;

  /// Dérive les clés de ronde (11 clés de 16 octets).
  static List<int> expandKey(List<int> key) {
    if (key.length != 16) {
      throw ArgumentError('Clé AES-128 : 16 octets attendus (${key.length} reçus).');
    }
    final expanded = List<int>.filled(blockSize * (rounds + 1), 0);
    expanded.setRange(0, blockSize, key);
    var rcon = 1;
    var offset = blockSize;
    while (offset < expanded.length) {
      var t0 = expanded[offset - 4];
      var t1 = expanded[offset - 3];
      var t2 = expanded[offset - 2];
      var t3 = expanded[offset - 1];
      if (offset % blockSize == 0) {
        final first = t0;
        t0 = _sbox[t1] ^ rcon;
        t1 = _sbox[t2];
        t2 = _sbox[t3];
        t3 = _sbox[first];
        rcon = _xtime(rcon);
      }
      expanded[offset] = expanded[offset - 16] ^ t0;
      expanded[offset + 1] = expanded[offset - 15] ^ t1;
      expanded[offset + 2] = expanded[offset - 14] ^ t2;
      expanded[offset + 3] = expanded[offset - 13] ^ t3;
      offset += 4;
    }
    return expanded;
  }

  static void _addRoundKey(List<int> state, List<int> roundKey, int offset) {
    for (var i = 0; i < blockSize; i++) {
      state[i] ^= roundKey[offset + i];
    }
  }

  static void _subBytes(List<int> state) {
    for (var i = 0; i < blockSize; i++) {
      state[i] = _sbox[state[i]];
    }
  }

  static void _inverseSubBytes(List<int> state) {
    for (var i = 0; i < blockSize; i++) {
      state[i] = _inverseSbox[state[i]];
    }
  }

  static void _shiftRows(List<int> state) {
    for (var row = 1; row < 4; row++) {
      final values = [state[row], state[row + 4], state[row + 8], state[row + 12]];
      for (var column = 0; column < 4; column++) {
        state[row + 4 * column] = values[(column + row) % 4];
      }
    }
  }

  static void _inverseShiftRows(List<int> state) {
    for (var row = 1; row < 4; row++) {
      final values = [state[row], state[row + 4], state[row + 8], state[row + 12]];
      for (var column = 0; column < 4; column++) {
        state[row + 4 * column] = values[(column - row + 4) % 4];
      }
    }
  }

  static void _mixColumns(List<int> state) {
    for (var column = 0; column < 4; column++) {
      final i = column * 4;
      final a0 = state[i];
      final a1 = state[i + 1];
      final a2 = state[i + 2];
      final a3 = state[i + 3];
      state[i] = _multiply(a0, 2) ^ _multiply(a1, 3) ^ a2 ^ a3;
      state[i + 1] = a0 ^ _multiply(a1, 2) ^ _multiply(a2, 3) ^ a3;
      state[i + 2] = a0 ^ a1 ^ _multiply(a2, 2) ^ _multiply(a3, 3);
      state[i + 3] = _multiply(a0, 3) ^ a1 ^ a2 ^ _multiply(a3, 2);
    }
  }

  static void _inverseMixColumns(List<int> state) {
    for (var column = 0; column < 4; column++) {
      final i = column * 4;
      final a0 = state[i];
      final a1 = state[i + 1];
      final a2 = state[i + 2];
      final a3 = state[i + 3];
      state[i] = _multiply(a0, 14) ^ _multiply(a1, 11) ^ _multiply(a2, 13) ^ _multiply(a3, 9);
      state[i + 1] = _multiply(a0, 9) ^ _multiply(a1, 14) ^ _multiply(a2, 11) ^ _multiply(a3, 13);
      state[i + 2] = _multiply(a0, 13) ^ _multiply(a1, 9) ^ _multiply(a2, 14) ^ _multiply(a3, 11);
      state[i + 3] = _multiply(a0, 11) ^ _multiply(a1, 13) ^ _multiply(a2, 9) ^ _multiply(a3, 14);
    }
  }

  /// Chiffre un bloc unique (vecteur FIPS-197 vérifié par les tests).
  static List<int> encryptBlock(List<int> input, List<int> roundKey) {
    final state = List<int>.from(input);
    _addRoundKey(state, roundKey, 0);
    for (var round = 1; round < rounds; round++) {
      _subBytes(state);
      _shiftRows(state);
      _mixColumns(state);
      _addRoundKey(state, roundKey, round * blockSize);
    }
    _subBytes(state);
    _shiftRows(state);
    _addRoundKey(state, roundKey, rounds * blockSize);
    return state;
  }

  static List<int> decryptBlock(List<int> input, List<int> roundKey) {
    final state = List<int>.from(input);
    _addRoundKey(state, roundKey, rounds * blockSize);
    for (var round = rounds - 1; round >= 1; round--) {
      _inverseShiftRows(state);
      _inverseSubBytes(state);
      _addRoundKey(state, roundKey, round * blockSize);
      _inverseMixColumns(state);
    }
    _inverseShiftRows(state);
    _inverseSubBytes(state);
    _addRoundKey(state, roundKey, 0);
    return state;
  }

  /// Chiffrement AES-CBC avec remplissage PKCS#7.
  static List<int> cbcEncrypt(List<int> key, List<int> iv, List<int> data) {
    final roundKey = expandKey(key);
    final padded = _pad(data);
    final output = List<int>.filled(padded.length, 0);
    var previous = List<int>.from(iv);
    for (var offset = 0; offset < padded.length; offset += blockSize) {
      final block = List<int>.generate(
        blockSize,
        (i) => padded[offset + i] ^ previous[i],
      );
      final encrypted = encryptBlock(block, roundKey);
      output.setRange(offset, offset + blockSize, encrypted);
      previous = encrypted;
    }
    return output;
  }

  /// Déchiffrement AES-CBC (retire le remplissage PKCS#7).
  static List<int> cbcDecrypt(List<int> key, List<int> iv, List<int> data) {
    final roundKey = expandKey(key);
    final output = List<int>.filled(data.length, 0);
    var previous = List<int>.from(iv);
    for (var offset = 0; offset + blockSize <= data.length; offset += blockSize) {
      final cipherText = List<int>.from(data.sublist(offset, offset + blockSize));
      final plain = decryptBlock(cipherText, roundKey);
      for (var i = 0; i < blockSize; i++) {
        output[offset + i] = plain[i] ^ previous[i];
      }
      previous = cipherText;
    }
    return _unpad(output);
  }

  static List<int> _pad(List<int> data) {
    final padding = blockSize - (data.length % blockSize);
    return [...data, ...List<int>.filled(padding, padding)];
  }

  static List<int> _unpad(List<int> data) {
    if (data.isEmpty) return data;
    final padding = data.last;
    if (padding <= 0 || padding > blockSize || padding > data.length) return data;
    return data.sublist(0, data.length - padding);
  }
}
