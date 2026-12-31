import { openPrivateStorage } from './storage.js';

export let player = null;
export let available = false;
let channel;

async function request(path, method = 'GET', body) {
  return fetch('/v1/' + path, {
    method, cache: 'no-store', credentials: 'same-origin', redirect: 'error',
    headers: {
      'X-ChessLab': '1', Accept: 'application/json', 'Content-Type': 'application/json',
      ...player && { 'X-ChessLab-Session': player.sessionId },
    },
    signal: AbortSignal.timeout(method === 'GET' ? 4500 : 12000),
    body: body && JSON.stringify(body),
  });
}

async function current() {
  const response = await request('me');
  const data = await response.json();
  if (response.status === 401 && data.code === 'SESSION_REQUIRED') return null;
  if (!response.ok || !data.sessionId || !data.id || !data.username || !data.localKey ||
      !Number.isFinite(Date.parse(data.expiresAt))) throw new Error('Session indisponible.');
  return data;
}

export class Unavailable extends Error {
  constructor() { super('Service ChessLab indisponible. Réessayez dans un instant.'); }
}

// Données privées du compte. Le serveur refuse la requête si le cookie appartient
// désormais à une autre session que celle de cette page.
export async function api(path, method, body) {
  let response, data = null;
  try {
    response = await request(path, method, body);
    if (response.status !== 204) data = await response.json();
  } catch { throw new Unavailable(); }
  if (response.status === 401) reload();
  if (response.status === 401 || response.status === 429 || response.status >= 500) throw new Unavailable();
  return { status: response.status, data };
}

export function reload() {
  document.documentElement.hidden = true;
  location.reload();
}

export async function initializeSession() {
  // Les modules des cinq panneaux lisent les données dès leur import.
  // Une page ne change donc jamais de propriétaire en cours d'exécution.
  addEventListener('pagehide', () => { document.documentElement.hidden = true; });
  addEventListener('pageshow', event => { if (event.persisted) reload(); });
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel('chesslab-session');
    channel.onmessage = reload;
  }
  addEventListener('storage', event => { if (event.key === 'cc.session.change') reload(); });

  if (!window.isSecureContext) return;
  try {
    const identity = await current();
    if (identity) {
      openPrivateStorage(identity);
      const { username, sessionId, expiresAt } = identity;
      player = { username, sessionId, expiresAt };
      setTimeout(reload, Math.max(0, Date.parse(expiresAt) - Date.now()));
    }
    available = true;
  } catch { return; } // Serveur facultatif, y compris pour le lanceur Mac.

  async function check() {
    try {
      if ((await current())?.sessionId !== player?.sessionId) reload();
    } catch { if (player) reload(); }
  }
  addEventListener('focus', check);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}

export async function changeSession(action, credentials) {
  const logout = action === 'sessions/current';
  const unavailable = logout
    ? 'Déconnexion non confirmée. Gardez cet appareil avec vous et réessayez après rétablissement du service.'
    : 'Connexion indisponible. Vérifiez le service ChessLab et réessayez.';
  let response;
  try { response = await request(action, logout ? 'DELETE' : 'POST', credentials); }
  catch { throw new Error(unavailable); }
  if (!response.ok) {
    const messages = {
      401: 'Identifiant ou mot de passe incorrect.',
      409: 'Cet identifiant est indisponible.',
      422: 'Vérifiez votre identifiant et la longueur de votre mot de passe.',
      429: 'Trop de tentatives. Réessayez dans une minute.',
    };
    throw new Error(messages[response.status] || unavailable);
  }
  if (!logout && !await current().catch(() => null)) {
    throw new Error('Session introuvable. Vérifiez les cookies puis rechargez la page.');
  }
  try { sessionStorage.removeItem('cc.oauth.pending'); } catch { /* stockage bloqué */ }
  if (channel) channel.postMessage('changed');
  else {
    try { localStorage.setItem('cc.session.change', String(Date.now())); } catch { /* contrôle au retour */ }
  }
  reload();
}
