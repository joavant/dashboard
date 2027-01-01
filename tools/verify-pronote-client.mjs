#!/usr/bin/env node
/**
 * Test de bout en bout du client Pronote du navigateur
 * (`web-assets/scripts/pronote.js`).
 *
 *   node tools/verify-pronote-client.mjs
 *
 * Un serveur simule un établissement Pronote :
 * - il sert une page d'accueil contenant `Start({...})` ;
 * - il vérifie chaque requête `appelfonction` (décryptage avec la bonne clé
 *   et le bon vecteur, ordre impair, charge utile conforme) ;
 * - il répond avec le format réel du serveur (JSON compressé puis chiffré).
 *
 * Le test couvre la chaîne complète : ouverture de session, lecture des
 * paramètres, identification, résolution du challenge, authentification,
 * lecture du profil, devoirs et emploi du temps.
 */
import http from 'node:http';
import crypto from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientPath = path.join(here, '..', 'web-assets', 'scripts', 'pronote.js');

const results = [];
function check(label, condition, detail = '') {
  results.push({ label, ok: Boolean(condition), detail });
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${label}${detail ? ' — ' + detail : ''}`);
}

const USERNAME = 'eleve.durable';
const PASSWORD = 'MotDePasseSecret';
const ALEA = 'ABCDEFGH';
const SESSION_ID = 987654;
const ACCOUNT_KIND = 3;
const SESSION_KEY = 'session-key-2026';

const md5 = (data) => crypto.createHash('md5').update(data).digest();
const sha256 = (data) => crypto.createHash('sha256').update(data).digest();
const toHex = (buffer) => Buffer.from(buffer).toString('hex');
const fromHex = (hex) => Buffer.from(String(hex), 'hex');
const utf8 = (text) => Buffer.from(String(text), 'utf8');

function aesKey(material) {
  return md5(Buffer.isBuffer(material) ? material : Buffer.from(material));
}

function aesEncrypt(keyMaterial, ivMaterial, data) {
  const key = aesKey(keyMaterial);
  const iv = ivMaterial && ivMaterial.length ? md5(ivMaterial) : Buffer.alloc(16);
  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([cipher.update(Buffer.from(data)), cipher.final()]);
}

function aesDecrypt(keyMaterial, ivMaterial, data) {
  const key = aesKey(keyMaterial);
  const iv = ivMaterial && ivMaterial.length ? md5(ivMaterial) : Buffer.alloc(16);
  const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([decipher.update(Buffer.from(data)), decipher.final()]);
}

function deflateRaw(buffer) {
  return crypto.createHash; // placeholder remplacé ci-dessous
}

// `zlib.deflateRawSync` correspond au format « deflate-raw » du navigateur.
import zlib from 'node:zlib';

const inflateRaw = (buffer) => zlib.inflateRawSync(Buffer.from(buffer));

/**
 * Déchiffrement RSA PKCS#1 v1.5 implemented avec BigInt.
 *
 * `crypto.privateDecrypt` refuse le remplissage PKCS#1 v1.5 depuis Node 20.19
 * (CVE-2023-46809) : le déchiffrement est donc fait à la main, comme le fait
 * déjà le client du navigateur.
 */
function rsaPrivateDecrypt(key, ciphertext) {
  const jwk = key.export({ format: 'jwk' });
  const modulus = BigInt('0x' + Buffer.from(jwk.n, 'base64url').toString('hex'));
  const exponent = BigInt('0x' + Buffer.from(jwk.d, 'base64url').toString('hex'));
  const bytes = Buffer.from(ciphertext);
  const base = BigInt('0x' + bytes.toString('hex'));
  let result = 1n;
  let value = base % modulus;
  let power = exponent;
  while (power > 0n) {
    if (power & 1n) result = (result * value) % modulus;
    value = (value * value) % modulus;
    power >>= 1n;
  }
  const size = Math.ceil(Buffer.from(jwk.n, 'base64url').length);
  const plain = Buffer.from(result.toString(16).padStart(size * 2, '0'), 'hex');
  // Dépose le format PKCS#1 v1.5 : 0x00 0x02 <octets aléatoires> 0x00 <message>
  if (plain[0] !== 0x00 || plain[1] !== 0x02) throw new Error('En-tête PKCS#1 v1.5 invalide.');
  const separator = plain.indexOf(0x00, 2);
  if (separator < 0) throw new Error('Séparateur PKCS#1 v1.5 introuvable.');
  return plain.subarray(separator + 1);
}

async function main() {
  // --- Clé RSA de l'établissement (le client l'envoie dans « Uuid ») -----
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 1024 });
  const jwk = publicKey.export({ format: 'jwk' });
  const modulusHex = Buffer.from(jwk.n, 'base64url').toString('hex');
  const exponentHex = Buffer.from(jwk.e, 'base64url').toString('hex');

  // --- État de la session simulée ---------------------------------------
  const state = {
    aesIV: null,
    aesKey: Buffer.alloc(0),
    requestCount: 0,
    loginKey: null,
    challengePlain: 'aBcDeFgHiJkLmNoPqRsTuVwX',
    expectedSolution: null,
    requests: [],
    errors: [],
    completions: [],
    directPayload: false,
  };

  const html = `<!DOCTYPE html><html><head><title>PRONOTE 2024.3.9</title></head><body>
<script>try{Start({"h":${SESSION_ID},"a":${ACCOUNT_KIND},"sCrA":false,"sCoA":false,"MR":"${modulusHex}","ER":"${exponentHex}","http":false})}catch(e){}</script>
</body></html>`;

  function readBody(request) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      request.on('data', (c) => chunks.push(c));
      request.on('end', () => resolve(Buffer.concat(chunks)));
      request.on('error', reject);
    });
  }

  /**
   * Chiffre une réponse comme le serveur Pronote (JSON compressé puis chiffré).
   *
   * `state.directPayload` reproduit les serveurs qui renvoient la charge utile
   * sans enveloppe : le client doit alors savoir la lire malgré tout.
   */
  function encryptResponse(payload) {
    // En mode « charge utile directe », l'enveloppe « donnees » est retirée :
    // le serveur renvoie alors le dictionnaire des données lui-même.
    const body = state.directPayload && payload && payload.donnees ? payload.donnees : payload;
    const deflated = zlib.deflateRawSync(utf8(JSON.stringify(body)), { level: 6 });
    const encrypted = aesEncrypt(state.aesKey, state.aesIV, deflated);
    return { donneesSec: toHex(encrypted) };
  }

  async function handleFunction(name, body) {
    // L'ordre des requêtes est impair : 1, 3, 5, …
    state.requestCount += 1;
    const order = state.requestCount * 2 - 1;
    const useEmptyIv = order === 1;
    const requestIv = useEmptyIv ? Buffer.alloc(0) : state.aesIV;

    const secure = body.donneesSec || body.dataSec;
    let plain;
    try {
      plain = aesDecrypt(state.aesKey, requestIv, fromHex(secure));
    } catch (error) {
      state.errors.push(`décryptage impossible pour ${name} : ${error.message}`);
      return { Erreur: { Titre: 'Payload illisible' } };
    }
    let text = plain.toString('utf8');
    try {
      const inflated = inflateRaw(plain).toString('utf8');
      // Le serveur compresse le JSON brut ; certains miroirs envoient sa
      // représentation hexadécimale.
      text = /^[0-9a-fA-F]+$/.test(inflated) ? fromHex(inflated).toString('utf8') : inflated;
    } catch (error) {
      state.errors.push(`inflation impossible pour ${name} : ${error.message}`);
    }
    let payload = {};
    try {
      payload = JSON.parse(text);
    } catch (error) {
      state.errors.push(`JSON illisible pour ${name} : ${text.slice(0, 80)}`);
    }
    state.requests.push({ name, order, payload, text });

    const data = payload.donnees || payload.data || {};

    if (name === 'FonctionParametres') {
      // Le client transmet l'IV de session, chiffré avec la clé RSA.
      const uuid = Buffer.from(String(data.Uuid || ''), 'base64');
      state.aesIV = rsaPrivateDecrypt(privateKey, uuid);
      return {
        donneesSec: undefined,
        ...encryptResponse({
          donnees: {
            identifiantNav: null,
            General: { NomEtablissement: 'Lycée Victor Hugo', versionPN: '2024.3.9' },
            avecMembre: true,
          },
        }),
      };
    }

    if (name === 'Identification') {
      const loginKey = Buffer.from(USERNAME + sha256(utf8(ALEA + PASSWORD)).toString('hex').toUpperCase());
      state.loginKey = loginKey;
      const challenge = aesEncrypt(loginKey, state.aesIV, utf8(state.challengePlain));
      return encryptResponse({
        donnees: {
          alea: ALEA,
          challenge: toHex(challenge),
          modeCompLog: 0,
          modeCompMdp: 0,
          login: USERNAME,
        },
      });
    }

    if (name === 'Authentification') {
      const solution = aesDecrypt(state.loginKey, state.aesIV, fromHex(String(data.challenge || '')));
      state.expectedSolution = solution.toString('utf8');
      // « cle » : les codes des caractères de la clé de session, séparés par
      // des virgules.
      const codes = Array.from(SESSION_KEY).map((c) => c.charCodeAt(0)).join(',');
      const cle = aesEncrypt(state.loginKey, state.aesIV, utf8(codes));
      // La réponse est chiffrée avec l'ancienne clé ; la session bascule sur
      // la clé de session dès la requête suivante.
      const response = encryptResponse({ donnees: { Acces: 0, cle: toHex(cle) } });
      state.aesKey = utf8(SESSION_KEY);
      return response;
    }

    if (name === 'ParametresUtilisateur') {
      return encryptResponse({
        donnees: {
          ressource: {
            N: '42',
            L: 'Durable Éloïse',
            G: ACCOUNT_KIND,
            classeDEleve: { L: '1ère B' },
            Etablissement: { L: 'Lycée Victor Hugo' },
          },
        },
      });
    }

    if (name === 'PageCahierDeTexte') {
      return encryptResponse({
        donnees: {
          ListeTravauxAFaire: {
            V: [
              {
                N: 1,
                descriptif: { _T: 21, V: 'Exercice 3 — dérivation' },
                Matiere: { L: 'Mathématiques' },
                PourLe: { _T: 7, V: '31/12/2025' },
                TAFFait: false,
              },
              {
                N: 2,
                descriptif: { _T: 21, V: 'Lire le chapitre 4' },
                Matiere: { L: 'Histoire-géographie' },
                PourLe: { _T: 7, V: '05/01/2026 08:30:00' },
                TAFFait: true,
              },
            ],
          },
        },
      });
    }

    if (name === 'DernieresNotes') {
      return encryptResponse({
        donnees: {
          moyGenerale: { _T: 10, V: '14,25' },
          baremeMoyGenerale: { _T: 10, V: '20' },
          avecDetailService: true,
          listeServices: {
            _T: 25,
            V: [
              { service: { L: 'Mathématiques' }, moyEleve: { _T: 10, V: '16' }, baremeMoyEleve: { _T: 10, V: '20' }, moyClasse: { _T: 10, V: '12,5' }, coefficient: 6 },
              { service: { L: 'Histoire-géographie' }, moyEleve: { _T: 10, V: '11,5' }, baremeMoyEleve: { _T: 10, V: '20' }, coefficient: 3 }
            ]
          },
          avecDetailDevoir: true,
          listeDevoirs: {
            _T: 25,
            V: [
              { note: { _T: 10, V: '18' }, bareme: { _T: 10, V: '20' }, date: { _T: 7, V: '28/12/2025' }, service: { L: 'Mathématiques' }, commentaire: 'DS n°3' }
            ]
          }
        }
      });
    }

    if (name === 'SaisieTAFFaitEleve') {
      state.completions.push(data.listeTAF || []);
      return encryptResponse({ donnees: { resultat: 'ok' } });
    }

    if (name === 'PageEmploiDuTemps') {
      return encryptResponse({
        donnees: {
          ListeCours: [
            {
              duree: 2,
              DateDuCours: { _T: 7, V: '05/01/2026 08:00:00' },
              ListeContenus: [
                { G: 16, L: 'Mathématiques' },
                { G: 3, L: 'M. Martin' },
                { G: 17, L: 'B12' },
              ],
            },
          ],
        },
      });
    }

    return encryptResponse({ donnees: {} });
  }

  const server = http.createServer(async (request, response) => {
    if (request.method === 'GET') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(html);
      return;
    }
    const raw = await readBody(request);
    let body = {};
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch (error) {
      state.errors.push('corps de requête illisible');
    }
    const match = /\/appelfonction\/(\d+)\/(\d+)\/([0-9a-fA-F]+)/.exec(request.url || '');
    if (!match) {
      response.writeHead(404, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ Erreur: { Titre: 'URL inattendue' } }));
      return;
    }
    const name = body.nom || body.id;
    const payload = await handleFunction(name, body);
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(payload));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/pronote`;

  // --- Chargement du client navigateur -----------------------------------
  const source = (await import('node:fs')).readFileSync(clientPath, 'utf8');
  const sandbox = {
    console,
    TextEncoder,
    TextDecoder,
    crypto: globalThis.crypto,
    CompressionStream,
    DecompressionStream,
    Uint8Array,
    ArrayBuffer,
    fetch: globalThis.fetch,
    setTimeout,
    clearTimeout,
    Promise,
    Math,
    Date,
    JSON,
    String,
    Number,
    Object,
    Array,
    Error,
    RegExp,
    parseInt,
    parseFloat,
    isNaN,
    URL,
    URLSearchParams,
    btoa: (value) => Buffer.from(String(value), 'binary').toString('base64'),
    atob: (value) => Buffer.from(String(value), 'base64').toString('binary'),
  };
  sandbox.global = sandbox;
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: clientPath });
  const api = sandbox.PronoteWeb;

  check('le client s’expose dans la portée globale', !!api && typeof api.PronoteClient === 'function');

  // --- Extraction de la charge utile : enveloppe ou réponse directe ---
  if (api && typeof api.extractPayload === 'function') {
    const extract = api.extractPayload;
    check('charge utile : enveloppe « data »', extract({ data: { a: 1 } }).a === 1);
    check('charge utile : enveloppe « donnees »', extract({ donnees: { b: 2 } }).b === 2);
    check('charge utile : réponse directe',
      extract({ General: { NomEtablissement: 'Lycée' } }).General.NomEtablissement === 'Lycée');
    check('charge utile : réponse directe sans clé d’enveloppe',
      extract({ ListeTravauxAFaire: [1] }).ListeTravauxAFaire[0] === 1);
    check('charge utile : les clés de service sont ignorées',
      Object.keys(extract({ Erreur: { Titre: 'x' }, session: '1', Liste: [1] })).length === 1,
      JSON.stringify(Object.keys(extract({ Erreur: { Titre: 'x' }, session: '1', Liste: [1] }))));
    check('charge utile : une réponse vide donne un objet vide',
      Object.keys(extract({})).length === 0);
    check('charge utile : une valeur non objet donne un objet vide',
      Object.keys(extract(null)).length === 0);
  } else {
    check('charge utile : extractPayload est exporté', false, 'fonction absente');
  }

  if (api) {
    const steps = [];
    const client = new api.PronoteClient({ onStep: (step) => steps.push(step) });
    let account = null;
    try {
      account = await client.login({ url: baseUrl, username: USERNAME, password: PASSWORD });
    } catch (error) {
      check('connexion Pronote', false, error.message);
    }

    check('connexion Pronote réussie', !!account, account ? '' : 'voir les erreurs serveur');
    check('aucune erreur serveur', state.errors.length === 0, state.errors.join(' | '));

    if (account) {
      check('nom de l’élève récupéré', account.studentName === 'Durable Éloïse', account.studentName);
      check('classe récupérée', account.className === '1ère B', account.className);
      check('établissement récupéré', account.establishment === 'Lycée Victor Hugo', account.establishment);
      check('étapes de connexion rapportées', steps.length >= 4, steps.join(' → '));
    }

    const requests = state.requests.map((r) => r.name);
    check('paramètres lus en premier', requests[0] === 'FonctionParametres', requests.join(', '));
    check('puis identification', requests[1] === 'Identification', requests.join(', '));
    check('puis authentification', requests[2] === 'Authentification', requests.join(', '));
    check('puis profil', requests[3] === 'ParametresUtilisateur', requests.join(', '));
    check('ordre impair des requêtes', state.requests.every((r) => r.order % 2 === 1),
      state.requests.map((r) => r.order).join(', '));

    if (account) {
      const homework = await client.fetchHomework(account.session, 1);
      check('devoirs récupérés', homework.length === 2, String(homework.length));
      check('devoir : matière complète', homework[0] && homework[0].sub === 'Mathématiques', homework[0] ? homework[0].sub : '');
      check('devoir : intitulé complet', homework[0] && homework[0].title === 'Exercice 3 — dérivation', homework[0] ? homework[0].title : '');
      check("devoir : date ISO pour l'agenda", homework[0].date === '2025-12-31', String(homework[0].date));
      check('devoir : date ISO avec heure', homework[1].date === '2026-01-05', String(homework[1].date));
      check('devoir : état fait respecté', homework[1] && homework[1].done === true, '');

      const grades = await client.fetchGrades(account.session);
      check('moyennes récupérées', grades.subjects.length === 2, JSON.stringify(grades.subjects));
      check('moyenne par matière', grades.subjects[0].avg === 16, String(grades.subjects[0] && grades.subjects[0].avg));
      check('moyenne de classe', grades.subjects[0].classAvg === 12.5, String(grades.subjects[0] && grades.subjects[0].classAvg));
      check('dernière note', grades.subjects[0].last === '18.0/20', String(grades.subjects[0] && grades.subjects[0].last));
      check('moyenne générale ramenée sur 20', grades.general === 14.25, String(grades.general));

      await client.setHomeworkDone(account.session, homework[0].pronoteId, true);
      check('devoir marqué comme fait', state.completions.length === 1 &&
        state.completions[0][0].TAFFait === true && String(state.completions[0][0].N) === String(homework[0].pronoteId),
        JSON.stringify(state.completions));

      const timetable = await client.fetchTimetable(account.session, account.resource, 1);
      check('emploi du temps récupéré', timetable.length === 1, String(timetable.length));
      check('cours : matière complète', timetable[0] && timetable[0].sub === 'Mathématiques', timetable[0] ? timetable[0].sub : '');
      check('cours : salle complète', timetable[0] && timetable[0].room === 'B12', timetable[0] ? timetable[0].room : '');
      check('cours : professeur complet', timetable[0] && timetable[0].prof === 'M. Martin', timetable[0] ? timetable[0].prof : '');
      check('cours : horaire calculé', timetable[0] && /^0?8h00 - 10h00$/.test(timetable[0].time), timetable[0] ? timetable[0].time : '');
    }

    // --- Charge utile directe : le serveur n'envoie pas d'enveloppe ---
    // Le serveur simulé repart d'une session neuve (compteur d'ordre, IV, clé).
    state.directPayload = true;
    state.errors.length = 0;
    state.requestCount = 0;
    state.aesIV = null;
    state.aesKey = Buffer.alloc(0);
    state.loginKey = null;
    state.expectedSolution = null;
    const directClient = new api.PronoteClient({ onStep: () => {} });
    let directAccount = null;
    try {
      directAccount = await directClient.login({ url: baseUrl, username: USERNAME, password: PASSWORD });
    } catch (error) {
      check('connexion avec charge utile directe', false, error.message);
    }
    check('connexion avec charge utile directe réussie', !!directAccount,
      directAccount ? '' : state.errors.join(' | '));
    if (directAccount) {
      check('charge utile directe : nom de l’élève récupéré', directAccount.studentName === 'Durable Éloïse',
        directAccount.studentName);
      check('charge utile directe : établissement récupéré', directAccount.establishment === 'Lycée Victor Hugo',
        directAccount.establishment);
      const directHomework = await directClient.fetchHomework(directAccount.session, 1);
      check('charge utile directe : devoirs récupérés', directHomework.length === 2, String(directHomework.length));
      check('charge utile directe : intitulé complet',
        directHomework[0] && directHomework[0].title === 'Exercice 3 — dérivation',
        directHomework[0] ? directHomework[0].title : '');
    }
    state.directPayload = false;
  }

  server.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} vérifications réussies`);
  if (failed.length) {
    console.log('Échecs :');
    for (const f of failed) console.log(` - ${f.label} ${f.detail}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
