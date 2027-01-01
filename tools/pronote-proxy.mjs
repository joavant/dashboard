#!/usr/bin/env node
/**
 * Proxy Pronote pour navigateur.
 *
 *   node tools/pronote-proxy.mjs [--port 8787] [--allow-origin http://localhost:5173]
 *
 * Pourquoi ?
 * Les serveurs Pronote n'envoient pas d'en-têtes CORS : une page web ne peut
 * donc pas appellationner l'espace élève d'un établissement. Ce petit proxy
 * relaie les requêtes et ajoute les en-têtes nécessaires.
 *
 * Il ne stocke rien et ne lit que le corps de la requête transmise par le
 * navigateur (URL, méthode, en-têtes, corps) : les identifiants Pronote
 * restent dans la requête envoyée par l'utilisateur.
 *
 * Dans la démo, indiquez l'URL du proxy dans la fenêtre « Connexion Pronote »
 * (champ « Proxy Pronote »).
 */
import http from 'node:http';

const args = process.argv.slice(2);
const readArg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const PORT = parseInt(readArg('--port', process.env.PORT || '8787'), 10);
const ALLOW_ORIGIN = readArg('--allow-origin', '*');

/** Autorise seulement les URL Pronote (Index Education) par défaut. */
const ALLOWED_HOSTS = (process.env.PRONOTE_ALLOWED_HOSTS || 'index-education.net,index-education.com,ent-lyon.fr,enthdf.fr,toutatice.fr,misc.bz,college-angers.fr,college-beaune.fr')
  .split(',')
  .map(h => h.trim().toLowerCase())
  .filter(Boolean);

function isAllowed(target) {
  let url;
  try {
    url = new URL(target);
  } catch (_) {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const host = url.hostname.toLowerCase();
  return ALLOWED_HOSTS.some(domain => host === domain || host.endsWith('.' + domain));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on('data', chunk => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    request.on('error', reject);
  });
}

const server = http.createServer(async (request, response) => {
  const cors = {
    'Access-Control-Allow-Origin': ALLOW_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
  if (request.method === 'OPTIONS') {
    response.writeHead(204, cors);
    response.end();
    return;
  }
  if (request.method !== 'POST') {
    response.writeHead(405, Object.assign({ 'Content-Type': 'application/json' }, cors));
    response.end(JSON.stringify({ error: 'POST attendu' }));
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(request));
  } catch (_) {
    response.writeHead(400, Object.assign({ 'Content-Type': 'application/json' }, cors));
    response.end(JSON.stringify({ error: 'JSON invalide' }));
    return;
  }

  const target = payload && payload.url;
  if (!isAllowed(target)) {
    response.writeHead(403, Object.assign({ 'Content-Type': 'application/json' }, cors));
    response.end(JSON.stringify({ error: 'Hôte non autorisé : ' + target }));
    return;
  }

  try {
    const upstream = await fetch(target, {
      method: payload.method || 'GET',
      headers: payload.headers || {},
      body: payload.body ? payload.body : undefined,
      redirect: 'follow',
    });
    const text = await upstream.text();
    response.writeHead(upstream.status, Object.assign({
      'Content-Type': 'application/json; charset=utf-8',
    }, cors));
    response.end(JSON.stringify({
      status: upstream.status,
      body: text,
      headers: { 'content-type': upstream.headers.get('content-type') || 'text/html' },
    }));
  } catch (error) {
    response.writeHead(502, Object.assign({ 'Content-Type': 'application/json' }, cors));
    response.end(JSON.stringify({ error: 'Erreur proxy : ' + error.message }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Proxy Pronote : http://127.0.0.1:' + PORT + '/pronote');
  console.log('Hôtes autorisés : ' + ALLOWED_HOSTS.join(', '));
  console.log('Dans la démo, renseignez cette URL dans « Connexion Pronote ».');
});
