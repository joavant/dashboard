// Client Pronote pour le navigateur.
//
// Le protocole « appelfonction » de Pronote est le même que celui utilisé par
// les applications mobiles : AES-128-CBC (clé MD5, vecteur MD5), DEFLATE brut,
// SHA-256 pour la clé d'authentification et RSA-1024 pour l'IV de session.
//
// ⚠️ Les serveurs Pronote n'autorisent pas les requêtes inter-origines (CORS) :
// depuis le navigateur, les appels doivent donc passer par un proxy. Le proxy
// est configurable dans les réglages de la démo ; `tools/pronote-proxy.mjs`
// fournit une implémentation Node sans dépendance.
//
// Les identifiants ne sont jamais envoyés à un tiers : ils vont uniquement
// vers l'établissement (via le proxy, qui ne fait que relayer).
(function (global) {
  'use strict';

  const RSA_MODULUS_1024 =
    'B99B77A3D72D3A29B4271FC7B7300E2F791EB8948174BE7B8024667E915446D4EEA0C2424B8D1EBF7E2DDFF94691C6E994E839225C627D140A8F1146D1B0B5F18A09BBD3D8F421CA1E3E4796B301EEBCCF80D81A32A1580121B8294433C38377083C5517D5921E8A078CDC019B15775292EFDA2C30251B1CCABE812386C893E5';
  const RSA_EXPONENT_1024 = '65537';

  const USER_AGENT =
    'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';

  // --- Conversions ---------------------------------------------------

  function toHex(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
  }

  function fromHex(hex) {
    const clean = String(hex || '').replace(/[^0-9a-fA-F]/g, '');
    const out = new Uint8Array(Math.floor(clean.length / 2));
    for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
    return out;
  }

  // Encodage UTF-8 écrit à la main : `TextEncoder` n'existe pas dans
  // tous les environnements (jsdom, WebViews anciennes).
  function utf8(text) {
    const str = String(text);
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        const next = str.charCodeAt(i + 1);
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
        i++;
        bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return new Uint8Array(bytes);
  }

  // Décodage UTF-8 minimal (équivalent de TextDecoder).
  function decodeUtf8(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length;) {
      const byte = bytes[i];
      let code;
      if (byte < 0x80) { code = byte; i += 1; }
      else if (byte >= 0xc0 && byte < 0xe0) { code = ((byte & 0x1f) << 6) | (bytes[i + 1] & 0x3f); i += 2; }
      else if (byte >= 0xe0 && byte < 0xf0) {
        code = ((byte & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f);
        i += 3;
      } else {
        code = ((byte & 0x07) << 18) | ((bytes[i + 1] & 0x3f) << 12) | ((bytes[i + 2] & 0x3f) << 6) | (bytes[i + 3] & 0x3f);
        i += 4;
      }
      if (code > 0xffff) {
        code -= 0x10000;
        out += String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff));
      } else {
        out += String.fromCharCode(code);
      }
    }
    return out;
  }

  function latin1(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out;
  }

  function base64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64Url(bytes) {
    return base64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // --- MD5 (WebCrypto ne propose pas MD5) -----------------------------

  const MD5_SHIFTS = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const MD5_K = (() => {
    const table = new Uint32Array(64);
    for (let i = 0; i < 64; i++) table[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    return table;
  })();

  function md5(bytes) {
    const length = bytes.length;
    const total = ((length + 9 + 63) >> 6) << 6;
    const buffer = new Uint8Array(total);
    buffer.set(bytes);
    buffer[length] = 0x80;
    const view = new DataView(buffer.buffer);
    const bitLength = length * 8;
    view.setUint32(total - 8, bitLength >>> 0, true);
    view.setUint32(total - 4, Math.floor(bitLength / 4294967296), true);

    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let chunk = 0; chunk < total; chunk += 64) {
      const m = new Uint32Array(16);
      for (let j = 0; j < 16; j++) m[j] = view.getUint32(chunk + j * 4, true);
      let a = a0, b = b0, c = c0, d = d0;
      for (let i = 0; i < 64; i++) {
        let f, g;
        if (i < 16) { f = (b & c) | (~b & d); g = i; }
        else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
        else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
        else { f = c ^ (b | ~d); g = (7 * i) % 16; }
        f = (f + a + MD5_K[i] + m[g]) >>> 0;
        a = d; d = c; c = b;
        b = (b + ((f << MD5_SHIFTS[i]) | (f >>> (32 - MD5_SHIFTS[i])))) >>> 0;
      }
      a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
    }
    const out = new Uint8Array(16);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, a0, true);
    outView.setUint32(4, b0, true);
    outView.setUint32(8, c0, true);
    outView.setUint32(12, d0, true);
    return out;
  }

  // --- WebCrypto -----------------------------------------------------

  function subtle() {
    const c = global.crypto || global.msCrypto;
    if (!c || !c.subtle) throw new Error('WebCrypto indisponible dans ce navigateur.');
    return c.subtle;
  }

  async function sha256(bytes) {
    return new Uint8Array(await subtle().digest('SHA-256', bytes));
  }

  async function aesEncrypt(keyMaterial, ivMaterial, data) {
    const key = await subtle().importKey('raw', md5(keyMaterial), { name: 'AES-CBC' }, false, ['encrypt']);
    const iv = ivMaterial && ivMaterial.length ? md5(ivMaterial) : new Uint8Array(16);
    const result = await subtle().encrypt({ name: 'AES-CBC', iv }, key, data);
    return new Uint8Array(result);
  }

  async function aesDecrypt(keyMaterial, ivMaterial, data) {
    const key = await subtle().importKey('raw', md5(keyMaterial), { name: 'AES-CBC' }, false, ['decrypt']);
    const iv = ivMaterial && ivMaterial.length ? md5(ivMaterial) : new Uint8Array(16);
    const result = await subtle().decrypt({ name: 'AES-CBC', iv }, key, data);
    return new Uint8Array(result);
  }

  async function streamThrough(stream, bytes) {
    const writer = stream.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const chunks = [];
    const reader = stream.readable.getReader();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    let length = 0;
    chunks.forEach(c => { length += c.length; });
    const out = new Uint8Array(length);
    let offset = 0;
    chunks.forEach(c => { out.set(c, offset); offset += c.length; });
    return out;
  }

  async function deflateRaw(bytes) {
    if (typeof global.CompressionStream !== 'function') throw new Error('CompressionStream indisponible.');
    return streamThrough(new global.CompressionStream('deflate-raw'), bytes);
  }

  async function inflateRaw(bytes) {
    if (typeof global.DecompressionStream !== 'function') throw new Error('DecompressionStream indisponible.');
    return streamThrough(new global.DecompressionStream('deflate-raw'), bytes);
  }

  // --- RSA (PKCS#1 v1.5) ----------------------------------------------
  //
  // WebCrypto n'expose pas le chiffrement RSA PKCS#1 v1.5 (seuls RSASSA,
  // RSA-PSS et RSA-OAEP y sont disponibles) : l'exposantiation modulaire est
  // donc réalisée ici, à l'aide des grands entiers natifs.

  function bigIntFromBytes(bytes) {
    let value = 0n;
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8n) | BigInt(bytes[i] & 0xff);
    }
    return value;
  }

  function bigIntToBytes(value, size) {
    const out = new Uint8Array(Math.floor(size));
    let remaining = value;
    for (let i = size - 1; i >= 0; i--) {
      out[i] = Number(remaining & 0xffn);
      remaining >>= 8n;
    }
    return out;
  }

  function modPow(base, exponent, modulus) {
    if (modulus <= 0n) throw new Error('Modulus RSA invalide.');
    let result = 1n;
    let value = base % modulus;
    let remaining = exponent;
    while (remaining > 0n) {
      if (remaining & 1n) result = (result * value) % modulus;
      value = (value * value) % modulus;
      remaining >>= 1n;
    }
    return result;
  }

  function rsaEncrypt(modulusHex, exponentHex, data) {
    const modulus = BigInt('0x' + String(modulusHex).replace(/[^0-9a-fA-F]/g, ''));
    const exponent = BigInt('0x' + String(exponentHex).replace(/[^0-9a-fA-F]/g, ''));
    const size = Math.floor((modulus.toString(2).length + 7) / 8);
    if (data.length > size - 11) {
      throw new Error('Charge utile RSA trop grande (' + data.length + ' octets).');
    }
    const padding = new Uint8Array(size - data.length - 3);
    global.crypto.getRandomValues(padding);
    for (let i = 0; i < padding.length; i++) {
      while (padding[i] === 0) {
        const replacement = new Uint8Array(1);
        global.crypto.getRandomValues(replacement);
        padding[i] = replacement[0] || 1;
      }
    }
    const block = new Uint8Array(size);
    block[0] = 0x00;
    block[1] = 0x02;
    block.set(padding, 2);
    block[2 + padding.length] = 0x00;
    block.set(data, 3 + padding.length);
    const encrypted = modPow(bigIntFromBytes(block), exponent, modulus);
    return bigIntToBytes(encrypted, size);
  }

  // --- Transport -----------------------------------------------------

  async function directRequest(url, options) {
    const response = await global.fetch(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
      body: options.body || undefined,
      credentials: 'include',
      mode: 'cors',
    });
    return { status: response.status, body: await response.text(), headers: {} };
  }

  async function proxyRequest(proxy, url, options) {
    const response = await global.fetch(proxy, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url,
        method: options.method || 'GET',
        headers: options.headers || {},
        body: options.body || null,
      }),
    });
    if (!response.ok) throw new Error('Proxy HTTP ' + response.status);
    const data = await response.json();
    return { status: data.status || 200, body: data.body || '', headers: data.headers || {} };
  }

  async function request(url, options = {}) {
    const proxy = (options.proxy || '').trim();
    if (proxy) {
      try {
        return await proxyRequest(proxy, url, options);
      } catch (error) {
        // Le proxy est injoignable : on tente un appel direct.
      }
    }
    return directRequest(url, options);
  }

  // --- Session -------------------------------------------------------

  function cleanUrl(raw) {
    let value = String(raw || '').trim();
    if (!value) throw new Error('Adresse Pronote vide.');
    if (!/^https?:\/\//i.test(value)) value = 'https://' + value;
    const url = new URL(value);
    // Le dernier segment correspond à la page de connexion (« eleve.html ») :
    // on le retire pour obtenir la racine de l'espace.
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments.length && segments[segments.length - 1].indexOf('.html') >= 0) segments.pop();
    const path = segments.join('/');
    return url.origin + (path ? '/' + path : '');
  }

  function extractStart(html) {
    const cleaned = String(html || '').replace(/ /g, '').replace(/\n/g, '').replace(/\r/g, '');
    const from = cleaned.indexOf('Start(');
    if (from < 0) throw new Error('Session Pronote introuvable dans la page.');
    const start = from + 6;
    // La page Pronote appelle `Start({...})` dans un bloc `try { … } catch` :
    // on parcourt les accolades (hors chaînes) pour trouver la fin exacte.
    let depth = 0;
    let inString = false;
    let quote = '';
    let end = cleaned.length;
    for (let i = start; i < cleaned.length; i++) {
      const char = cleaned[i];
      if (inString) {
        if (char === '\\') { i++; continue; }
        if (char === quote) inString = false;
        continue;
      }
      if (char === '"' || char === "'") { inString = true; quote = char; continue; }
      if (char === '{' || char === '[') depth++;
      else if (char === '}' || char === ']') {
        depth--;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    if (end <= start) throw new Error('Session Pronote introuvable dans la page.');
    const raw = cleaned.substring(start, end);
    const normalized = raw
      .replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2": ')
      .replace(/'/g, '"');
    try {
      return JSON.parse(normalized);
    } catch (error) {
      const result = {};
      const pattern = /([a-zA-Z0-9_]+)\s*:\s*("[^"]*"|'[^']*'|[^,}]+)/g;
      let match;
      while ((match = pattern.exec(raw)) !== null) {
        let value = match[2].trim();
        if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
          value = value.slice(1, -1);
        }
        const num = Number(value);
        result[match[1]] = value !== '' && !Number.isNaN(num) ? num : value;
      }
      return result;
    }
  }

  function apiProperties(version) {
    const atLeast = (major, minor, patch) => {
      const v = [version[0] || 0, version[1] || 0, version[2] || 0];
      if (v[0] !== major) return v[0] > major;
      if (v[1] !== minor) return v[1] > minor;
      return v[2] >= patch;
    };
    if (atLeast(2025, 1, 3)) {
      return { data: 'data', orderNumber: 'no', requestId: 'id', secureData: 'dataSec', session: 'session', signature: 'Signature' };
    }
    if (atLeast(2024, 3, 9)) {
      return { data: 'data', orderNumber: 'numeroOrdre', requestId: 'nom', secureData: 'donneesSec', session: 'session', signature: 'Signature' };
    }
    return { data: 'donnees', orderNumber: 'numeroOrdre', requestId: 'nom', secureData: 'donneesSec', session: 'session', signature: '_Signature_' };
  }

  /**
   * Extrait le jeu de données d'une réponse Pronote.
   *
   * Selon la version du serveur, la charge utile arrive :
   * - encapsulée dans une enveloppe : `{ data: {…} }`, `{ donnees: {…} }` ;
   * - ou directement : le dictionnaire des données (`{ General: {…} }`).
   *
   * Dans le second cas, un simple `response.data` renverrait `undefined` et la
   * connexion échouerait sans raison apparente : on distingue donc les deux
   * formes et, à défaut d'enveloppe connue, on considère que la réponse est
   * déjà le jeu de données.
   */
  const RESPONSE_RESERVED = ['Erreur', 'session', 'Signature', '_Signature_', 'numeroOrdre', 'no', 'id', 'nom'];

  function extractPayload(response) {
    if (!response || typeof response !== 'object') return {};
    if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) return response.data;
    if (response.donnees && typeof response.donnees === 'object' && !Array.isArray(response.donnees)) return response.donnees;
    if (response.datas && typeof response.datas === 'object' && !Array.isArray(response.datas)) return response.datas;
    const payload = {};
    let found = false;
    for (const key of Object.keys(response)) {
      if (RESPONSE_RESERVED.includes(key)) continue;
      payload[key] = response[key];
      found = true;
    }
    return found ? payload : {};
  }

  class PronoteSession {
    constructor(options) {
      this.baseUrl = options.baseUrl;
      this.sessionId = options.sessionId;
      this.accountKind = options.accountKind || 3;
      this.version = options.version || [];
      this.skipEncryption = !!options.skipEncryption;
      this.skipCompression = !!options.skipCompression;
      this.rsaModulus = options.rsaModulus || RSA_MODULUS_1024;
      this.rsaExponent = options.rsaExponent || RSA_EXPONENT_1024;
      this.rsaFromConstants = options.rsaFromConstants !== false;
      this.httpOnly = !!options.httpOnly;
      this.aesIV = crypto.getRandomValues(new Uint8Array(16));
      this.aesKey = new Uint8Array(0);
      this.order = 0;
      this.proxy = options.proxy || '';
      this.properties = apiProperties(this.version);
    }

    static async open(options) {
      const baseUrl = cleanUrl(options.url);
      const kindPath = options.kind === 'parent' ? 'parent' : 'eleve';
      const accountKind = options.kind === 'parent' ? 2 : 3;
      const url = `${baseUrl}/${kindPath}?fd=1&login=true&bydlg=A6ABB224-12DD-4E31-AD3E-8A39A1C2C335`;
      const response = await request(url, { proxy: options.proxy, headers: { 'User-Agent': USER_AGENT } });
      if (response.status !== 200) throw new Error('Serveur Pronote injoignable (HTTP ' + response.status + ').');
      const html = response.body;
      if (html.indexOf('Votre adresse IP est provisoirement suspendue') >= 0) {
        throw new Error('Adresse IP temporairement suspendue par Pronote.');
      }
      const versionMatch = />PRONOTE\s*(\d+)\.(\d+)\.(\d+)/.exec(html);
      if (!versionMatch) throw new Error("Page Pronote illisible (version non reconnue).");
      const version = [parseInt(versionMatch[1], 10), parseInt(versionMatch[2], 10), parseInt(versionMatch[3], 10)];
      const start = extractStart(html);
      const sessionId = parseInt(start.h, 10);
      if (!sessionId) throw new Error('Session Pronote introuvable dans la page.');

      const modern = version[0] > 2025 || (version[0] === 2025 && (version[1] > 1 || (version[1] === 1 && version[2] >= 3)));
      const skipEncryption = modern ? !start.CrA : !!start.sCrA;
      const skipCompression = modern ? !start.CoA : !!start.sCoA;
      const hasOwnKey = !!start.MR && !!start.ER;

      return new PronoteSession({
        baseUrl,
        sessionId,
        accountKind,
        version,
        skipEncryption,
        skipCompression,
        rsaModulus: hasOwnKey ? String(start.MR) : RSA_MODULUS_1024,
        rsaExponent: hasOwnKey ? String(start.ER) : RSA_EXPONENT_1024,
        rsaFromConstants: !hasOwnKey,
        httpOnly: !!start.http,
        proxy: options.proxy || '',
      });
    }

    async call(name, payload, signature) {
      const props = this.properties;
      this.order += 1;
      // L'ordre est incrémenté à chaque requête et à chaque réponse (1, 3, 5, …).
      // La première requête de la session utilise un vecteur nul.
      const requestIv = this.order === 1 ? new Uint8Array(0) : this.aesIV;
      const orderValue = toHex(await aesEncrypt(this.aesKey, requestIv, utf8(String(this.order))));
      const url = `${this.baseUrl}/appelfonction/${this.accountKind}/${this.sessionId}/${orderValue}`;

      const body = {};
      if (signature) body[props.signature] = signature;
      if (payload) body[props.data] = payload;
      let secure = JSON.stringify(body);
      if (!this.skipCompression) {
        secure = toHex(await deflateRaw(utf8(toHex(utf8(secure)))));
      }
      if (!this.skipEncryption) {
        const bytes = this.skipCompression ? utf8(secure) : fromHex(secure);
        secure = toHex(await aesEncrypt(this.aesKey, requestIv, bytes));
      }

      const response = await request(url, {
        method: 'POST',
        proxy: this.proxy,
        headers: { 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
        body: JSON.stringify({
          [props.session]: this.sessionId,
          [props.orderNumber]: orderValue,
          [props.requestId]: name,
          [props.secureData]: secure,
        }),
      });
      this.order += 1;

      const raw = response.body;
      if (raw.indexOf('La page a expir') >= 0) throw new Error('Session Pronote expirée, reconnectez-vous.');
      if (raw.indexOf('Votre adresse IP ') >= 0) throw new Error('Adresse IP suspendue par Pronote.');
      if (raw.indexOf('Vous avez d') >= 0) throw new Error('Trop de requêtes Pronote, réessayez plus tard.');
      if (raw.indexOf('s refus') >= 0) throw new Error('Accès refusé par Pronote.');

      let decoded;
      try {
        decoded = JSON.parse(raw);
      } catch (error) {
        throw new Error('Réponse Pronote illisible.');
      }
      if (decoded.Erreur) {
        throw new Error((decoded.Erreur.Titre || 'Erreur Pronote') + (decoded.Erreur.Message ? ' — ' + decoded.Erreur.Message : ''));
      }
      let data = decoded[props.secureData] !== undefined ? decoded[props.secureData] : decoded.donneesSec;
      if (data === undefined) data = decoded.dataSec;
      if (data === undefined) throw new Error('Réponse Pronote vide.');

      if (!this.skipEncryption) {
        let plain = await aesDecrypt(this.aesKey, this.aesIV, fromHex(String(data)));
        if (!this.skipCompression) plain = await inflateRaw(plain);
        let text = decodeUtf8(plain);
        if (/^[0-9a-fA-F]+$/.test(text) && text.length % 2 === 0) {
          text = decodeUtf8(fromHex(text));
        }
        data = text;
      }
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch (error) {
          throw new Error('Données Pronote illisibles.');
        }
      }
      return data || {};
    }
  }

  // --- Client de haut niveau -----------------------------------------

  class PronoteClient {
    constructor(options = {}) {
      this.proxy = options.proxy || '';
      this.onStep = options.onStep || function () {};
    }

    async login(options) {
      this.onStep("Ouverture de la session Pronote…");
      const session = await PronoteSession.open({
        url: options.url,
        kind: options.kind || 'student',
        proxy: this.proxy,
      });

      this.onStep("Lecture des paramètres de l'établissement…");
      const uuid = session.httpOnly
        ? base64(session.aesIV)
        : base64(await rsaEncrypt(session.rsaModulus, session.rsaExponent, session.aesIV));
      const payload = { identifiantNav: null, Uuid: uuid };
      const parameters = await session.call('FonctionParametres', payload);
      const params = extractPayload(parameters);

      this.onStep('Authentification…');
      const identity = await session.call('Identification', {
        genreConnexion: 0,
        genreEspace: session.accountKind,
        identifiant: options.username,
        pourENT: false,
        enConnexionAuto: false,
        demandeConnexionAuto: false,
        demandeConnexionAppliMobile: false,
        demandeConnexionAppliMobileJeton: false,
        uuidAppliMobile: '00000000-0000-4000-8000-000000000000',
        loginTokenSAV: '',
      });
      const identityData = extractPayload(identity);
      if (!identityData.challenge) throw new Error('Identifiant Pronote inconnu.');

      const username = identityData.modeCompLog === 1 ? String(options.username).toLowerCase() : String(options.username);
      const secret = identityData.modeCompMdp === 1 ? String(options.password).toLowerCase() : String(options.password);
      const digest = await sha256(utf8(String(identityData.alea || '') + secret));
      const key = utf8(username + toHex(digest).toUpperCase());

      const challengePlain = await aesDecrypt(key, session.aesIV, fromHex(identityData.challenge));
      let solution = '';
      const plainText = latin1(challengePlain);
      for (let i = 0; i < plainText.length; i += 2) solution += plainText[i];
      const challenge = toHex(await aesEncrypt(key, session.aesIV, utf8(solution)));

      const authentication = await session.call('Authentification', {
        connexion: 0,
        challenge,
        espace: session.accountKind,
      });
      const authData = extractPayload(authentication);
      if (typeof authData.Acces === 'number' && authData.Acces !== 0) {
        if (authData.Acces === 1) throw new Error('Identifiant ou mot de passe incorrect.');
        throw new Error('Connexion Pronote refusée.');
      }
      if (!authData.cle) throw new Error('Connexion Pronote refusée.');
      const keyBytes = await aesDecrypt(key, session.aesIV, fromHex(authData.cle));
      const codes = latin1(keyBytes).split(',');
      let sessionKey = '';
      codes.forEach(code => {
        const value = parseInt(code, 10);
        if (!Number.isNaN(value)) sessionKey += String.fromCharCode(value);
      });
      session.aesKey = utf8(sessionKey);

      this.onStep('Récupération du profil…');
      const userParameters = await session.call('ParametresUtilisateur');
      const user = extractPayload(userParameters);
      const resource = user.ressource || {};

      this.onStep('Connexion établie.');
      return {
        session,
        studentName: resource.L || 'Élève',
        className: (resource.classeDEleve && resource.classeDEleve.L) || 'Classe non précisée',
        establishment: (resource.Etablissement && resource.Etablissement.L) ||
          (params.General && params.General.NomEtablissement) || 'Établissement non précisé',
        resource: { N: resource.N || '', L: resource.L || '', G: resource.G || 3 },
      };
    }

    async fetchHomework(session, week) {
      const range = '[' + week + '..' + (week + 1) + ']';
      const response = await session.call('PageCahierDeTexte', { domaine: { _T: 8, V: range } }, { onglet: 88 });
      const data = extractPayload(response);
      const list = unwrapList(data.ListeTravauxAFaire);
      return list.filter(item => item && item.descriptif).map(item => {
        const dueDate = parsePronoteDate(unwrapValue(item.PourLe));
        return {
          id: 'pronote-' + (item.N !== undefined && item.N !== null ? item.N : Math.random().toString(36).slice(2)),
          pronoteId: item.N !== undefined && item.N !== null ? item.N : null,
          sub: (item.Matiere && item.Matiere.L) || 'Matière',
          title: unwrapValue(item.descriptif) || '',
          due: formatDue(dueDate),
          // Date ISO locale : permet de replacer le devoir dans l'agenda.
          date: dueDate ? localISO(dueDate) : '',
          urgent: false,
          done: item.TAFFait === true,
        };
      });
    }

    /** Marque un devoir comme fait (ou à refaire) côté serveur Pronote. */
    async setHomeworkDone(session, homeworkId, done) {
      if (homeworkId === null || homeworkId === undefined) {
        throw new Error('Identifiant de devoir introuvable.');
      }
      await session.call(
        'SaisieTAFFaitEleve',
        { listeTAF: [{ E: 2, N: homeworkId, TAFFait: !!done }] },
        { onglet: 88 },
      );
      return true;
    }

    /** Moyennes par matière et dernières notes (fonction « DernieresNotes »). */
    async fetchGrades(session) {
      const response = await session.call('DernieresNotes', {}, { onglet: 198 });
      const data = extractPayload(response);
      const services = unwrapList(data.listeServices);
      const marks = unwrapList(data.listeDevoirs);

      // Dernière note connue pour chaque matière.
      const lastBySubject = {};
      marks.forEach(mark => {
        const name = (mark && mark.service && mark.service.L) || '';
        if (!name) return;
        const value = parseNumber(unwrapValue(mark.note));
        if (value === null) return;
        lastBySubject[name] = {
          value: value,
          scale: parseNumber(unwrapValue(mark.bareme)) || 20,
          date: unwrapValue(mark.date) || '',
          comment: mark.commentaire || '',
        };
      });

      const subjects = services
        .map(item => {
          const name = (item && item.service && item.service.L) || '';
          if (!name) return null;
          const average = parseNumber(unwrapValue(item.moyEleve));
          const scale = parseNumber(unwrapValue(item.baremeMoyEleve)) || 20;
          const last = lastBySubject[name];
          return {
            sub: name,
            avg: average === null ? null : (scale ? (average / scale) * 20 : average),
            last: last ? last.value.toFixed(1) + '/' + Math.round(last.scale).toFixed(0) : '—',
            lastDate: last ? last.date : '',
            classAvg: parseNumber(unwrapValue(item.moyClasse)),
            coeff: parseNumber(unwrapValue(item.coefficient)) || 1,
          };
        })
        .filter(Boolean);

      const general = parseNumber(unwrapValue(data.moyGenerale));
      const generalScale = parseNumber(unwrapValue(data.baremeMoyGenerale)) || 20;
      return {
        subjects: subjects,
        general: general === null ? null : (generalScale ? (general / generalScale) * 20 : general),
      };
    }

    async fetchTimetable(session, resource, week) {
      const response = await session.call('PageEmploiDuTemps', {
        avecAbsencesEleve: false,
        avecAbsencesRessource: true,
        avecConseilDeClasse: true,
        avecDisponibilites: true,
        avecInfosPrefsGrille: true,
        avecRessourceLibrePiedHoraire: false,
        estEDTPermanence: false,
        numeroSemaine: week,
        NumeroSemaine: week,
        ressource: resource,
        Ressource: resource,
      }, { onglet: 16 });
      const data = extractPayload(response);
      const lessons = data.ListeCours || [];
      return lessons.map(lesson => {
        const contents = lesson.ListeContenus || [];
        let subject = '', teacher = '', room = '';
        contents.forEach(content => {
          if (content.G === 16) subject = content.L || '';
          else if (content.G === 3) teacher = teacher ? teacher + ', ' + (content.L || '') : (content.L || '');
          else if (content.G === 17) room = content.L || '';
        });
        const start = parsePronoteDate(lesson.DateDuCours && lesson.DateDuCours.V);
        const duration = parseInt(lesson.duree || 0, 10);
        const end = start ? new Date(start.getTime() + duration * 3600000) : null;
        return {
          time: start && end ? hhmm(start) + ' - ' + hhmm(end) : '—',
          sub: subject || 'Cours',
          room: room || 'Salle non précisée',
          prof: teacher || 'Professeur non précisé',
          color: '#F472B6',
        };
      });
    }
  }

  /** Déballe une valeur typée Pronote (« { _T: …, V: … } »). */
  function unwrapValue(value) {
    if (value && typeof value === 'object' && !Array.isArray(value) && 'V' in value) return value.V;
    return value;
  }

  /** Renvoie une liste Pronote, qu'elle soit brute ou encapsulée. */
  function unwrapList(value) {
    const raw = unwrapValue(value);
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.V)) return raw.V;
      if (Array.isArray(raw.liste)) return raw.liste;
    }
    return [];
  }

  /** Convertit une valeur numérique Pronote (« 15,5 ») en nombre. */
  function parseNumber(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === 'number') return isFinite(value) ? value : null;
    const raw = String(value).trim().replace(',', '.');
    if (!raw) return null;
    const parsed = parseFloat(raw);
    return isNaN(parsed) ? null : parsed;
  }

  function hhmm(date) {
    return String(date.getHours()).padStart(2, '0') + 'h' + String(date.getMinutes()).padStart(2, '0');
  }

  function parsePronoteDate(value) {
    if (!value || typeof value !== 'string') return null;
    const parts = value.split(' ');
    const date = parts[0].split('/');
    if (date.length < 3) return null;
    const day = parseInt(date[0], 10);
    const month = parseInt(date[1], 10);
    const year = parseInt(date[2], 10);
    if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;
    if (parts.length > 1) {
      const time = parts[1].split(/[:h]/);
      return new Date(year, month - 1, day, parseInt(time[0], 10) || 0, parseInt(time[1], 10) || 0, parseInt(time[2], 10) || 0);
    }
    return new Date(year, month - 1, day);
  }

  /** Date au format ISO local (AAAA-MM-JJ), sans décalage de fuseau horaire. */
  function localISO(date) {
    if (!date || isNaN(date.getTime())) return '';
    const pad = n => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function formatDue(date) {
    if (!date) return 'Bientôt';
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const days = Math.round((target - today) / 86400000);
    if (days === 0) return "Aujourd'hui (" + date.getDate() + ' ' + months[date.getMonth()] + ')';
    if (days === 1) return 'Demain (' + date.getDate() + ' ' + months[date.getMonth()] + ')';
    if (days > 1 && days < 7) return 'Dans ' + days + ' jours';
    return date.getDate() + ' ' + months[date.getMonth()];
  }

  global.PronoteWeb = {
    PronoteClient,
    PronoteSession,
    md5Hex: text => toHex(md5(utf8(text))),
    md5,
    sha256,
    aesEncrypt,
    aesDecrypt,
    deflateRaw,
    inflateRaw,
    rsaEncrypt,
    toHex,
    fromHex,
    utf8,
    decodeUtf8,
    cleanUrl,
    extractStart,
    apiProperties,
    parsePronoteDate,
    formatDue,
    unwrapValue,
    unwrapList,
    parseNumber,
    extractPayload,
  };
})(typeof window !== 'undefined' ? window : globalThis);
