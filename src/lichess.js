// OAuth public avec PKCE. La liaison ne donne aucun droit sur un compte ChessLab.
import { settings } from './settings.js';
import { player } from './session.js';

const HOST = 'https://lichess.org';
const CLIENT_ID = 'chesslab';
const PENDING = 'cc.oauth.pending';
const redirectUri = () => location.origin + location.pathname;
const context = () => player?.sessionId ?? 'guest';
let bearer = '';
export let profile = null;

function b64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const randomString = () => b64url(crypto.getRandomValues(new Uint8Array(32)));

export async function login() {
  const verifier = randomString();
  const state = randomString();
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  sessionStorage.setItem(PENDING, JSON.stringify({
    state, verifier, context: context(), redirect: redirectUri(), expires: Date.now() + 600000,
  }));
  const params = new URLSearchParams({
    response_type: 'code', client_id: CLIENT_ID, redirect_uri: redirectUri(),
    code_challenge_method: 'S256', code_challenge: challenge, state,
  });
  location.assign(HOST + '/oauth?' + params);
}

export async function handleRedirect(query) {
  if (!query.has('code') && !query.has('error')) return;
  const code = query.get('code');
  const state = query.get('state');
  const unique = query.getAll('state').length === 1 && query.getAll('code').length <= 1;
  query.delete('code');
  query.delete('state');
  let pending;
  try {
    const raw = sessionStorage.getItem(PENDING);
    sessionStorage.removeItem(PENDING);
    pending = JSON.parse(raw);
  } catch { /* refus avec le même message */ }
  if (!pending || !pending.state || pending.state !== state ||
      !unique || pending.context !== context() ||
      pending.redirect !== redirectUri() || !(pending.expires > Date.now())) {
    throw new Error('Retour Lichess invalide ou expiré. Recommencez la liaison.');
  }
  if (query.has('error')) throw new Error('Autorisation Lichess annulée ou refusée.');
  if (!code) throw new Error('Code Lichess invalide.');
  try {
    const res = await fetch(HOST + '/api/token', {
      method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({
        grant_type: 'authorization_code', code, code_verifier: pending.verifier,
        redirect_uri: redirectUri(), client_id: CLIENT_ID,
      }),
    });
    if (!res.ok) throw new Error();
    const { access_token } = await res.json();
    if (typeof access_token !== 'string' || !access_token) throw new Error();
    bearer = access_token;
    const response = await lichessFetch(HOST + '/api/account');
    if (!response.ok) throw new Error();
    const account = await response.json();
    if (typeof account.username !== 'string' || !account.username) throw new Error();
    profile = { username: account.username, perfs: account.perfs || {} };
    return profile;
  } catch {
    if (bearer) await logout();
    throw new Error('Liaison Lichess impossible. Réessayez depuis Compte.');
  }
}

function forget() {
  bearer = '';
  profile = null;
}

export async function logout() {
  const token = bearer;
  forget();
  if (!token) return;
  try {
    const res = await fetch(HOST + '/api/token', {
      method: 'DELETE', headers: { Authorization: 'Bearer ' + token },
      redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (res.ok || res.status === 401) return;
  } catch { /* signaler la révocation non confirmée */ }
  throw new Error('Liaison retirée ici. Révocation non confirmée sur Lichess. Vérifiez les accès autorisés.');
}

export async function lichessFetch(url, signal) {
  if (![HOST, 'https://explorer.lichess.org'].includes(new URL(url).origin)) throw new Error('Adresse inattendue.');
  const token = bearer;
  const response = await fetch(url, {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    redirect: 'error', cache: 'no-store', signal,
  });
  if (token && response.status === 401 && bearer === token) {
    forget();
    window.dispatchEvent(new Event('lichess-expired'));
  }
  return response;
}

export function mainRating(account, speeds = settings.speeds) {
  const list = speeds
    .map(speed => ({ speed, ...account.perfs[speed] }))
    .filter(p => Number.isFinite(p.rating) && p.games > 0 && !p.prov);
  return list.sort((a, b) => b.games - a.games)[0] ?? null;
}
