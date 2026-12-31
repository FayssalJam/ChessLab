// Synchronisation facultative d'un compte. Le navigateur reste la source de travail,
// le serveur garde une révision par domaine. Aucun écrasement sans choix du joueur.
import { domains } from './backup.js';
import { local } from './local-data.js';
import { storage } from './storage.js';
import { player, api, reload, Unavailable } from './session.js';
import { blankWork, canonical, isBlank, mergeGames, mergeWork, sameGame } from './merge.js';

const KEY = 'cc.sync.v1';
// off · saved · pending · offline · update · conflict · blocked
export const sync = { status: 'off', conflicts: {}, listeners: new Set() };
let timer;

function set(status) {
  sync.status = status;
  for (const listener of sync.listeners) listener();
}

async function digest(value) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(value)));
  return btoa(String.fromCharCode(...new Uint8Array(hash)));
}
export function syncState() {
  try { return JSON.parse(storage.getItem(KEY)) ?? { space: null, docs: {} }; }
  catch { return { space: null, docs: {} }; }
}
const remember = state => storage.setItem(KEY, JSON.stringify(state));
const replaceLocal = work => local.replace({ format: 'ChessLab', version: 1, ...local.data, ...work });

// Un échange. `docs` mémorise la révision et l'empreinte du dernier contenu commun,
// `sent` celles des envois restés sans réponse. L'un d'eux a pu être enregistré.
async function round(startup) {
  const state = syncState(), values = {}, hashes = {}, base = {}, changes = {};
  for (const name of domains) {
    values[name] = local.stored(name);
    hashes[name] = await digest(values[name]);
    const doc = state.docs[name];
    base[name] = doc?.revision ?? 0;
    if (doc ? hashes[name] === doc.hash : !state.space || isBlank(name, values[name])) continue;
    changes[name] = values[name];
    const sent = [...new Set([...doc?.sent ?? [], hashes[name]])].slice(-200);
    state.docs[name] = { hash: null, ...doc, revision: base[name], sent };
  }
  if (Object.keys(changes).length) remember(state);
  const { status, data } = await api('sync', 'POST', { space: state.space, base, changes });
  if (status === 409) {
    storage.removeItem(KEY);
    return { off: true };
  }
  if (status !== 200) throw new Error('refus');

  const known = data.space === state.space;
  const next = { space: data.space, docs: known ? state.docs : {} };
  const incoming = {}, conflicts = {};
  let again = !known;
  for (const [name, { revision, content }] of Object.entries(data.documents)) {
    if (content === undefined) {
      if (Object.hasOwn(changes, name)) next.docs[name] = { revision, hash: hashes[name] };
      continue;
    }
    const hash = await digest(content), doc = known ? state.docs[name] : undefined;
    const common = { revision, hash };
    if (hash === hashes[name]) next.docs[name] = common;
    else if (doc?.sent?.includes(hash)) { // réponse perdue, le contenu a changé ici depuis
      next.docs[name] = common;
      again = true;
    } else if (doc ? !Object.hasOwn(changes, name) && revision > doc.revision : isBlank(name, values[name])) {
      incoming[name] = { ...common, content };
    } else if (name === 'game' && content && values.game && sameGame(content, values.game)) {
      next.docs[name] = common; // seul le curseur diffère, garder celui de cet appareil
      again = true;
    } else conflicts[name] = { ...common, content, space: data.space };
  }
  if (startup && Object.keys(incoming).length) {
    replaceLocal(Object.fromEntries(Object.entries(incoming).map(([name, { content }]) => [name, content])));
    local.load();
    for (const [name, { revision, hash }] of Object.entries(incoming)) next.docs[name] = { revision, hash };
  }
  remember(next);
  return { again, conflicts, waiting: !startup && Object.keys(incoming).length > 0 };
}

async function run(startup) {
  clearTimeout(timer);
  if (local.error || local.invalid.size || local.pending.size) return set('blocked');
  try {
    let result;
    for (let i = 0; i < 4 && (!result || result.again); i++) result = await round(startup);
    if (result.off) return set('off');
    sync.conflicts = result.conflicts;
    set(Object.keys(result.conflicts).length ? 'conflict' : result.waiting ? 'update' : 'saved');
  } catch (error) {
    // Un stockage plein ou un refus ne se résout pas en réessayant, une panne du service oui.
    if (!(error instanceof Unavailable)) return set('blocked');
    set('offline');
    timer = setTimeout(syncNow, 30000);
  }
}

// Les onglets partagent le stockage et le cookie. Un seul échange à la fois.
export function syncNow(startup = false) {
  return navigator.locks.request('chesslab-sync', () => run(startup === true));
}

export async function startSync() {
  if (!player) return;
  await syncNow(true);
  local.onSaved = () => {
    if (sync.status === 'off') return;
    if (sync.status === 'saved') set('pending');
    clearTimeout(timer);
    timer = setTimeout(syncNow, 1200);
  };
  const wake = () => { if (sync.status !== 'off') syncNow(); };
  addEventListener('online', wake);
  addEventListener('focus', wake);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && sync.status === 'pending') syncNow();
  });
}

export async function enableSync() {
  await api('sync', 'PUT');
  storage.removeItem(KEY);
  await syncNow();
}
export async function disableSync() {
  await api('sync', 'DELETE');
  storage.removeItem(KEY);
  clearTimeout(timer);
  sync.conflicts = {};
  set('off');
}

// Rapprochement des seuls domaines modifiés des deux côtés. Le choix porte sur les
// versions affichées. Si le compte change entre-temps, l'échange suivant le signale.
export function previewConflicts(conflicts, prefer) {
  const online = blankWork(), here = blankWork();
  for (const [name, { content }] of Object.entries(conflicts)) {
    online[name] = content;
    here[name] = local.data[name];
  }
  return mergeWork(online, here, prefer === 'device' ? 'incoming' : 'base');
}
// Même règle qu'une reprise. Les variantes s'ajoutent, une note déjà enregistrée reste.
async function shelter(game) {
  let { status, data } = await api('games', 'POST', { game, side: null });
  if (data.code === 'GAME_DIFFERS') {
    const path = 'games/' + data.id, known = await api(path, 'GET');
    if (known.status === 200) {
      const { content, revision } = known.data;
      ({ status } = await api(path, 'PUT', { game: mergeGames(content, game).game, side: null, revision }));
    }
  }
  if (status !== 200 && status !== 201) throw new Error('La partie écartée n’a pas pu être mise à l’abri. Aucun changement.');
}
export function resolveConflicts(conflicts, prefer) {
  return navigator.locks.request('chesslab-sync', async () => {
    const names = Object.keys(conflicts), state = syncState();
    if (names.some(name => conflicts[name].space !== state.space)) {
      throw new Error('Votre compte a changé depuis cet affichage. Fermez cette fenêtre et recommencez.');
    }
    const { data, displaced } = previewConflicts(conflicts, prefer);
    // La partie écartée est d'abord mise à l'abri dans la bibliothèque.
    if (displaced) await shelter(displaced);
    replaceLocal(Object.fromEntries(names.map(name => [name, data[name]])));
    for (const name of names) {
      const { revision, hash } = conflicts[name];
      state.docs[name] = { revision, hash };
    }
    remember(state);
    reload();
  });
}
