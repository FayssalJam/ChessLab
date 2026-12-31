// Client de l'explorateur d'ouvertures Lichess (base de toutes les parties Lichess, filtrable par Elo).
// Doc : https://lichess.org/api#tag/Opening-Explorer
import { lichessFetch, profile } from './lichess.js';
import { settings, myBands, higherBands, restore, store } from './settings.js';
import { Chess } from 'chess.js';
import { posKey } from './core.js';

const BASE = 'https://explorer.lichess.org';
const CACHE_KEY = 'cc.explorer.cache.v1';
const MAX_CACHE = 1200; // environ 2 Mo, le même espace sert aux parties et au répertoire
const FRESH = 24 * 3600 * 1000;
const TIMEOUT = 12000;
const MINUTE = 60000;
const MARGIN = 100; // un minuteur peut sonner juste avant l'heure prévue

// --- Cache ---------------------------------------------------------------------
// Chaque relevé porte sa date `at`. Ceux des versions précédentes n'en ont pas.
const cache = new Map(Object.entries(restore(CACHE_KEY, {}) ?? {}).filter(([, v]) => Array.isArray(v?.moves)));
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    trim(MAX_CACHE);
    while (!store(CACHE_KEY, Object.fromEntries(cache)) && cache.size > 50) trim(cache.size >> 1);
  }, 500);
}
function trim(size) {
  for (const key of cache.keys()) {
    if (cache.size <= size) return;
    cache.delete(key);
  }
}
/** Relevé de moins d'un jour. Au-delà il reste affiché avec sa date, le temps de l'actualiser. */
export const isFresh = (entry) => Math.abs(Date.now() - entry?.at) < FRESH;

// --- État de la source, commun à tous les écrans ---------------------------------
export class ExplorerError extends Error {
  constructor({ code, status, until }) {
    super(failureText({ code, status, until }));
    this.code = code;
  }
}
/** failure = null, ou { code, status, until }. Aucune requête ne part avant `until`. */
export const source = { failure: null };
const watchers = new Set();
let limits = 0, resume;

export function watchSource(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}
const notify = (again) => { for (const fn of watchers) fn(again); };
const blocked = () => source.failure !== null && Date.now() < source.failure.until;

export function failureText({ code, status, until }) {
  if (code === 'auth') return 'Lichess demande une liaison pour ses statistiques. Ouvrez « Compte », puis « Lier Lichess ».';
  if (code === 'denied') return 'Lichess refuse l’accès à ses statistiques pour le moment.';
  if (code === 'limited') {
    const time = new Date(Math.ceil(until / MINUTE) * MINUTE).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return `Lichess demande une pause. Reprise à ${time}.`;
  }
  if (code === 'offline') return 'Lichess ne répond pas. Vérifiez votre connexion.';
  if (code === 'down') return status === 200 ? 'Lichess a renvoyé une réponse illisible.' : `Lichess est en panne (erreur ${status}).`;
  return 'Demande annulée.';
}

function fail(code, pause, status) {
  source.failure = { code, status, until: Date.now() + pause };
  clearTimeout(resume);
  if (code === 'limited') resume = setTimeout(retrySource, pause + MARGIN);
  notify(false);
  return new ExplorerError(source.failure);
}
/** Lève le blocage et relance les écrans, sauf pendant la pause demandée par Lichess. */
export function retrySource() {
  if (source.failure?.code === 'limited' && blocked()) return false;
  source.failure = null;
  notify(true);
  return true;
}
globalThis.addEventListener?.('online', () => { if (source.failure?.code === 'offline') retrySource(); });

// --- Requêtes --------------------------------------------------------------------
// Une à la fois, environ 4 par seconde au plus. `ready` est vérifié au moment d'envoyer.
let chain = Promise.resolve();
let last = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function throttled(ready, fn) {
  const run = chain.then(async () => {
    ready();
    const wait = Math.max(0, last + 260 - Date.now());
    if (wait) { await sleep(wait); ready(); }
    last = Date.now();
    return fn();
  });
  chain = run.catch(() => {});
  return run;
}

async function fetchJson(url) {
  const before = profile;
  let res;
  try { res = await lichessFetch(url, AbortSignal.timeout(TIMEOUT)); } catch { throw fail('offline', 10000); }
  const { status } = res;
  if (status === 429) {
    // Lichess demande au moins une minute. Chaque refus de suite double la pause, jusqu'à 16 minutes.
    const asked = (Number(res.headers?.get('retry-after')) || 0) * 1000;
    throw fail('limited', Math.max(MINUTE, asked) * 2 ** Math.min(limits++, 4), status);
  }
  // Refus d'une demande partie avant la liaison, reçu après elle.
  if (status === 401 && profile && !before) return fetchJson(url);
  if (status === 401) throw fail('auth', Infinity, status);
  if (status === 403) throw fail('denied', Infinity, status);
  if (!res.ok) throw fail('down', 30000, status);
  let data;
  try { data = await res.json(); } catch (e) {
    throw e instanceof SyntaxError ? fail('down', 30000, 200) : fail('offline', 10000);
  }
  if (!validCounts(data) || !Array.isArray(data.moves)) throw fail('down', 30000, 200);
  limits = 0;
  if (source.failure) { source.failure = null; clearTimeout(resume); notify(false); }
  return data;
}
const validCounts = (x) => [x?.white, x?.draws, x?.black].every((n) => Number.isSafeInteger(n) && n >= 0);

function request(fen, { db = 'lichess', ratings, speeds = settings.speeds, moves = 15 } = {}) {
  const params = new URLSearchParams({ variant: 'standard', fen, moves: String(moves), topGames: '0', recentGames: '0' });
  if (db === 'lichess') {
    params.set('ratings', (ratings || myBands()).join(','));
    params.set('speeds', speeds.join(','));
  }
  const url = `${BASE}/${db}?${params}`;
  const key = db + '|' + posKey(fen) + '|' + params.get('ratings') + '|' + params.get('speeds') + '|' + moves;
  return { url, key };
}

/** Relevé en cache (sans requête réseau), même ancien, ou null. */
export function peek(fen, opts) {
  return cache.get(request(fen, opts).key) || null;
}

const inflight = new Map();
const cancelled = () => new ExplorerError({ code: 'cancelled' });

async function load(fen, url, key, job) {
  const waiting = () => job.signals.some((s) => !s?.aborted);
  for (let tries = 0; ; tries++) {
    try {
      return await throttled(() => {
        if (!waiting()) { inflight.delete(job.id); throw cancelled(); }
        if (blocked()) throw new ExplorerError(source.failure);
      }, async () => {
        const known = cache.get(key);
        if (known && isFresh(known)) return known;
        const data = await fetchJson(url);
        const entry = {
          at: Date.now(), white: data.white, draws: data.draws, black: data.black,
          opening: data.opening || null, ...normalizeMoves(fen, data),
        };
        cache.delete(key); // le plus récent passe en dernier, donc sera retiré en dernier
        cache.set(key, entry);
        persist();
        return entry;
      });
    } catch (e) {
      if (!job.patient || e.code !== 'limited' || tries === 2) throw e;
      if (source.failure) await sleep(source.failure.until - Date.now() + MARGIN);
    }
  }
}

/**
 * Statistiques d'une position. db : 'lichess' (filtrée par Elo/cadence) ou 'masters'.
 * En cas d'échec, rend le relevé ancien s'il existe : `source.failure` et `at` disent pourquoi et de quand.
 * patient : attendre la fin d'une pause demandée par Lichess (calculs lancés par le joueur).
 * signal : abandonner la demande si elle n'est pas encore partie.
 */
export function explore(fen, { patient = false, signal, ...opts } = {}) {
  const { url, key } = request(fen, opts);
  const known = cache.get(key);
  if (known && isFresh(known)) return Promise.resolve(known);
  if (signal?.aborted) return Promise.reject(cancelled());
  patient &&= !known;
  const id = key + (patient ? '|patient' : '');
  let job = inflight.get(id);
  if (!job) {
    job = { id, patient, signals: [] };
    inflight.set(id, job);
    job.result = load(fen, url, key, job).finally(() => { if (inflight.get(id) === job) inflight.delete(id); });
  }
  job.signals.push(signal);
  const result = job.result.catch((e) => { if (known && e.code !== 'cancelled') return known; throw e; });
  if (!signal) return result;
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(cancelled()), { once: true });
    result.then(resolve, reject);
  });
}

// Lichess note le roque « e1h1 » : on recalcule l'UCI standard à partir du SAN.
// Un coup illisible ou en double, ou une somme supérieure au total, est une anomalie. Le total reste celui de la source.
function normalizeMoves(fen, data) {
  const out = new Map();
  let anomalies = 0;
  for (const m of data.moves) {
    try {
      const mv = new Chess(fen).move(m.san);
      if (out.has(mv.lan) || !validCounts(m)) { anomalies++; continue; }
      out.set(mv.lan, { uci: mv.lan, san: mv.san, white: m.white, draws: m.draws, black: m.black, averageRating: m.averageRating });
    } catch { anomalies++; }
  }
  const moves = [...out.values()];
  if (moves.reduce((sum, m) => sum + total(m), 0) > total(data)) anomalies++;
  return { moves, ...(anomalies && { anomalies }) };
}

export const total = (x) => (x ? x.white + x.draws + x.black : 0);
/** Score (0..1) pour le camp `color` : victoire = 1, nulle = ½. */
export function scoreFor(x, color) {
  const n = total(x);
  if (!n) return null;
  return ((color === 'w' ? x.white : x.black) + x.draws / 2) / n;
}
/** Score lissé vers 50 % pour les petits échantillons (évite qu'un coup joué 3 fois paraisse génial). */
export function smoothScore(x, color, prior = 25) {
  const n = total(x);
  const s = scoreFor(x, color);
  return n ? (s * n + 0.5 * prior) / (n + prior) : 0.5;
}

/**
 * Compare « mon niveau » et « niveau supérieur » pour la position, et classe les coups.
 * Renvoie {my, high, rows:[{uci, san, my, high, myShare, highShare, myScore, highScore, rank, badges}]}
 */
export async function compare(fen, opts) {
  const color = fen.split(' ')[1];
  const hb = higherBands();
  const [my, high] = await Promise.all([
    explore(fen, { ...opts, ratings: myBands() }),
    hb.length ? explore(fen, { ...opts, ratings: hb }) : Promise.resolve(null),
  ]);
  const byUci = new Map();
  for (const m of my.moves) byUci.set(m.uci, { uci: m.uci, san: m.san, my: m, high: null });
  if (high) for (const m of high.moves) {
    if (!byUci.has(m.uci)) byUci.set(m.uci, { uci: m.uci, san: m.san, my: null, high: m });
    else byUci.get(m.uci).high = m;
  }
  const myN = total(my), highN = total(high);
  const rows = [...byUci.values()].map((r) => {
    const myShare = myN ? total(r.my) / myN : 0;
    const highShare = highN ? total(r.high) / highN : 0;
    const myScore = scoreFor(r.my, color);
    const highScore = scoreFor(r.high, color);
    // Classement : ce qui marche chez les plus forts (60 %) et à mon niveau (40 %), pondéré par la popularité.
    const sH = smoothScore(r.high, color), sM = smoothScore(r.my, color);
    const pop = Math.sqrt(Math.max(highShare, myShare));
    const enough = total(r.high) + total(r.my) >= settings.minGames;
    const rank = enough ? (0.6 * sH + 0.4 * sM) * (0.7 + 0.3 * pop) : 0;
    return { ...r, myShare, highShare, myScore, highScore, rank, games: total(r.my) + total(r.high) };
  });
  rows.sort((a, b) => b.highShare + b.myShare - (a.highShare + a.myShare));
  // Badges pédagogiques
  const best = [...rows].filter((r) => r.rank > 0).sort((a, b) => b.rank - a.rank)[0];
  for (const r of rows) {
    r.badges = [];
    if (best && r.uci === best.uci) r.badges.push('best');
    if (r.myShare >= 0.08 && r.myScore != null && r.myScore < 0.42 && total(r.my) >= settings.minGames) r.badges.push('trap');
    if (r.myShare < 0.05 && r.highShare >= 0.1) r.badges.push('pop-high');
    if (r.myShare < 0.1 && total(r.my) >= 15 && r.myScore >= 0.58) r.badges.push('weapon');
  }
  return { my, high, rows, best, color };
}

/**
 * Coups candidats d'une position, enrichis (part, score, parties), triés selon le mode :
 * 'popular' = les plus joués ; 'best' = meilleur score lissé parmi les coups assez joués.
 */
export function candidates(data, color, mode = 'popular') {
  const n = total(data);
  if (!n || data.anomalies) return []; // pas de part ni de classement sur un relevé incohérent
  const list = data.moves.map((m) => ({
    ...m, games: total(m), share: total(m) / n, score: scoreFor(m, color), rank: smoothScore(m, color),
  }));
  const minGames = Math.min(settings.minGames, Math.max(5, n * 0.01));
  const eligible = list.filter((m) => m.games >= minGames && m.share >= 0.02);
  const best = eligible.sort((a, b) => b.rank - a.rank)[0];
  for (const m of list) m.best = !!best && m.uci === best.uci;
  if (mode === 'best') {
    const strong = list.filter((m) => m.games >= minGames && m.share >= 0.02).sort((a, b) => b.rank - a.rank);
    const rest = list.filter((m) => !strong.includes(m)).sort((a, b) => b.share - a.share);
    return [...strong, ...rest];
  }
  return list.sort((a, b) => b.share - a.share);
}
