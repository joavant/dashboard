#!/usr/bin/env node
/**
 * Test d'intégration du proxy Pronote (`tools/pronote-proxy.mjs`).
 *
 *   node tools/verify-proxy.mjs
 *
 * Le test démarre un serveur HTTP local qui simule un établissement Pronote,
 * lance le proxy en pointing sa liste d'hôtes autorisés vers `127.0.0.1`, puis
 * vérifie :
 * - le relais d'une requête GET vers la cible autorisée ;
 * - le relais d'une requête POST avec corps et en-têtes ;
 * - le rejet d'un hôte non autorisé (403) ;
 * - le rejet d'une méthode non supportée (405) ;
 * - le rejet d'un JSON invalide (400) ;
 * - la présence des en-têtes CORS et la réponse au préflight OPTIONS.
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const proxyScript = path.join(here, 'pronote-proxy.mjs');

const results = [];
function check(label, condition, detail = '') {
  results.push({ label, ok: Boolean(condition), detail });
  const mark = condition ? 'ok  ' : 'FAIL';
  console.log(`${mark} ${label}${detail ? ' — ' + detail : ''}`);
}

function listen(server, port = 0) {
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

async function waitForProxy(port, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/pronote`, {
        method: 'OPTIONS',
      });
      if (response.status === 204) return true;
    } catch (_) {
      /* le proxy n'écoute pas encore */
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}

async function main() {
  // --- Cible simulée ------------------------------------------------
  const seen = [];
  const target = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      seen.push({ url: req.url, method: req.method, body: Buffer.concat(chunks).toString('utf8'), headers: req.headers });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, url: req.url, method: req.method }));
    });
  });
  const targetPort = await listen(target);

  // --- Proxy --------------------------------------------------------
  const proxyPort = 4899;
  const child = spawn(process.execPath, [proxyScript, '--port', String(proxyPort), '--allow-origin', 'http://localhost:5173'], {
    env: { ...process.env, PRONOTE_ALLOWED_HOSTS: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const proxyLogs = [];
  child.stdout.on('data', (d) => proxyLogs.push(String(d)));
  child.stderr.on('data', (d) => proxyLogs.push(String(d)));

  const ready = await waitForProxy(proxyPort);
  check('le proxy démarre et répond au préflight', ready);

  if (ready) {
    const endpoint = `http://127.0.0.1:${proxyPort}/pronote`;

    // 1. Requête GET relayée
    const getResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: `http://127.0.0.1:${targetPort}/pronote/eleve.html?login=true`, method: 'GET' }),
    });
    const getJson = await getResponse.json();
    check('relais GET : statut HTTP 200', getResponse.status === 200, `recu ${getResponse.status}`);
    check('relais GET : corps renvoyé', getJson.body && getJson.body.includes('"ok":true'), String(getJson.body).slice(0, 60));
    check('relais GET : cible atteinte', seen.length === 1 && seen[0].method === 'GET', seen[0] ? seen[0].url : '');

    // 2. Requête POST relayée (corps + en-têtes)
    const postResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: `http://127.0.0.1:${targetPort}/appelfonction/Eleve/123/1`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'Test/1.0' },
        body: JSON.stringify({ nom: 'FonctionTest', session: 123 }),
      }),
    });
    const postJson = await postResponse.json();
    check('relais POST : statut HTTP 200', postResponse.status === 200, `recu ${postResponse.status}`);
    check('relais POST : corps transmis', seen[1] && seen[1].body.includes('FonctionTest'), seen[1] ? seen[1].body : '');
    check('relais POST : en-tête transmis', seen[1] && seen[1].headers['user-agent'] === 'Test/1.0', seen[1] ? String(seen[1].headers['user-agent']) : '');

    // 3. Hôte non autorisé
    const denied = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://exemple-inconnu.example/pronote' }),
    });
    const deniedJson = await denied.json();
    check('hôte non autorisé : 403', denied.status === 403, `recu ${denied.status}`);
    check('hôte non autorisé : message explicite', String(deniedJson.error || '').includes('non autorisé'), String(deniedJson.error || ''));

    // 4. Méthode non supportée
    const wrongMethod = await fetch(endpoint, { method: 'GET' });
    check('méthode non supportée : 405', wrongMethod.status === 405, `recu ${wrongMethod.status}`);

    // 5. JSON invalide
    const invalid = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'pas-du-json',
    });
    check('JSON invalide : 400', invalid.status === 400, `recu ${invalid.status}`);

    // 6. En-têtes CORS
    const cors = await fetch(endpoint, { method: 'OPTIONS' });
    check('préflight : 204', cors.status === 204, `recu ${cors.status}`);
    check('CORS : Access-Control-Allow-Origin', cors.headers.get('access-control-allow-origin') === 'http://localhost:5173', String(cors.headers.get('access-control-allow-origin')));
    check('CORS : méthodes autorisées', String(cors.headers.get('access-control-allow-methods') || '').includes('POST'), String(cors.headers.get('access-control-allow-methods')));
  }

  child.kill('SIGTERM');
  await close(target);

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
