import test from 'node:test';
import assert from 'node:assert/strict';
import { START_FEN, posKey } from '../src/core.js';
import { legalTable } from '../src/legal-moves.js';

const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const count = (white, draws = 0, black = 0) => ({ white, draws, black });
const DAY = 86400000;
let copies = 0;
// Une instance neuve du module, avec son cache et son état de source.
const fresh = () => import('../src/explorer.js?essai=' + copies++);

// Réponses successives d'un fournisseur simulé. Aucun appel réseau.
function provider(t, ...answers) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    const fen = new URL(url).searchParams.get('fen');
    calls.push(fen);
    const answer = answers.length > 1 ? answers.shift() : answers[0];
    if (answer === 'coupure') throw new TypeError('Failed to fetch');
    if (typeof answer === 'number') return { ok: false, status: answer, headers: new Headers(), json: async () => ({}) };
    return { ok: true, status: 200, headers: new Headers(), json: async () => answer };
  });
  return calls;
}
const e4 = { ...count(60, 10, 30), moves: [{ san: 'e4', ...count(60, 10, 30) }] };
// La file espace les requêtes. Avancer l'horloge simulée jusqu'à la fin d'une promesse.
async function settle(t, promise, step = 300, max = 200) {
  let done = false;
  const out = promise.then(value => { done = true; return value; }, error => { done = true; return error; });
  for (let i = 0; i < max && !done; i++) {
    await new Promise(resolve => setImmediate(resolve));
    if (!done) t.mock.timers.tick(step);
  }
  assert.ok(done, 'Promesse sans réponse.');
  return out;
}
const clock = t => t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: Date.UTC(2026, 11, 31, 12) });

test('O1 · les 20 réponses à 1. e4 existent sans statistiques, sans chiffre inventé', () => {
  const { rows, total } = legalTable(AFTER_E4, null);
  assert.equal(rows.length, 20);
  for (const san of ['e5', 'c5', 'e6', 'c6', 'd5', 'Nf6', 'Na6']) assert.ok(rows.some(r => r.san === san), san);
  assert.ok(rows.every(r => r.state === 'unknown' && r.games === null && r.share === null && r.score === null));
  assert.equal(total, null);
});

test('O1 · quatre promotions distinctes et roque reconnu', () => {
  const { rows } = legalTable('1r5k/P7/8/8/8/8/8/7K w - - 0 1', null);
  assert.deepEqual(rows.filter(r => r.uci.startsWith('a7a8')).map(r => r.uci).sort(), ['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r']);
  assert.equal(rows.filter(r => r.uci.startsWith('a7b8')).length, 4);
  const castle = legalTable('4k3/8/8/8/8/8/8/4K2R w K - 0 1', { ...count(5), moves: [{ uci: 'e1g1', san: 'O-O', ...count(5) }] });
  assert.equal(castle.rows.find(r => r.uci === 'e1g1').games, 5);
});

test('O1 · coup omis, zéro attesté et position sans partie restent distincts', () => {
  const cut = legalTable(AFTER_E4, { ...count(50, 0, 50), moves: [{ uci: 'e7e5', san: 'e5', ...count(30, 0, 30) }] });
  const row = (table, uci) => table.rows.find(r => r.uci === uci);
  assert.deepEqual([row(cut, 'e7e5').games, row(cut, 'e7e5').share, row(cut, 'e7e5').score], [60, 0.6, 0.5]);
  assert.deepEqual([row(cut, 'c7c5').state, row(cut, 'c7c5').games], ['unlisted', null]);
  assert.deepEqual([cut.total, cut.listed, cut.residual], [100, 1, 40]);
  // Toutes les parties sont dans les coups cités. Les autres sont à zéro, sans supposition.
  const whole = legalTable(AFTER_E4, { ...count(5, 0, 5), moves: [{ uci: 'e7e5', san: 'e5', ...count(5, 0, 5) }] });
  assert.deepEqual([row(whole, 'c7c5').state, row(whole, 'c7c5').games, row(whole, 'c7c5').score], ['known', 0, null]);
  const none = legalTable(AFTER_E4, { ...count(0), moves: [] });
  assert.equal(none.rows.length, 20);
  assert.ok(none.rows.every(r => r.state === 'none' && r.share === null));
  // Un relevé incohérent garde ses effectifs mais ne donne aucune part.
  const broken = legalTable(AFTER_E4, { ...count(5), moves: [{ uci: 'e7e5', san: 'e5', ...count(9) }] });
  assert.deepEqual([broken.consistent, row(broken, 'e7e5').games, row(broken, 'e7e5').share, row(broken, 'c7c5').state],
    [false, 9, null, 'unlisted']);
});

test('O5 · relevé daté, coups illisibles ou en double signalés', async t => {
  clock(t);
  const { explore, peek, isFresh } = await fresh();
  provider(t, { ...count(10), moves: [{ san: 'e4', ...count(5) }, { san: 'e4', ...count(5) }, { san: 'Ke2', ...count(1) }] });
  const entry = await settle(t, explore(START_FEN));
  assert.deepEqual([entry.moves.length, entry.anomalies, isFresh(entry)], [1, 2, true]);
  assert.ok(Math.abs(entry.at - Date.now()) < 1000);
  assert.equal(legalTable(START_FEN, entry).consistent, false);
  t.mock.timers.tick(DAY + 1);
  assert.equal(isFresh(peek(START_FEN)), false);
});

test('O5 · 401, 403, 5xx et coupure ont chacun leur état, sans répétition inutile', async t => {
  clock(t);
  for (const [answer, code] of [[401, 'auth'], [403, 'denied'], [503, 'down'], ['coupure', 'offline']]) {
    const { explore, source, ExplorerError } = await fresh();
    const calls = provider(t, answer);
    const error = await settle(t, explore(START_FEN));
    assert.ok(error instanceof ExplorerError);
    assert.deepEqual([error.code, source.failure.code, calls.length], [code, code, 1]);
    assert.equal((await settle(t, explore(AFTER_E4))).code, code);
    assert.equal(calls.length, 1, 'La position suivante n’insiste pas · ' + code);
  }
  const { explore, retrySource, source } = await fresh();
  const calls = provider(t, 401, e4);
  await settle(t, explore(START_FEN));
  assert.equal(retrySource(), true);
  assert.equal((await settle(t, explore(START_FEN))).white, 60);
  assert.deepEqual([calls.length, source.failure], [2, null]);
});

test('O5 · réponse sans effectifs valides refusée', async t => {
  clock(t);
  for (const answer of [{}, { white: 'x', draws: 0, black: 0, moves: [] }, { ...count(-1), moves: [] }, null]) {
    const { explore, peek } = await fresh();
    provider(t, answer);
    assert.equal((await settle(t, explore(START_FEN))).code, 'down');
    assert.equal(peek(START_FEN), null);
  }
});

test('O5 · après 429, aucune requête pendant une minute puis reprise', async t => {
  clock(t);
  const { explore, source, retrySource, watchSource } = await fresh();
  const calls = provider(t, 429, 429, e4), resumed = [];
  watchSource(again => { if (again) resumed.push(Date.now()); });
  const start = Date.now();
  assert.equal((await settle(t, explore(START_FEN))).code, 'limited');
  const { until } = source.failure;
  assert.ok(until - start >= 60000);
  assert.equal(retrySource(), false, 'La pause ne se contourne pas.');
  while (Date.now() < until - 6000) {
    assert.equal((await settle(t, explore(AFTER_E4))).code, 'limited');
    t.mock.timers.tick(5000);
  }
  assert.equal(calls.length, 1);
  t.mock.timers.tick(until - Date.now());
  assert.equal(resumed.length, 0, 'Jamais avant l’heure.');
  t.mock.timers.tick(100);
  assert.equal(resumed.length, 1);
  const again = Date.now();
  assert.equal((await settle(t, explore(START_FEN))).code, 'limited');
  assert.ok(source.failure.until - again >= 120000, 'Un second refus allonge la pause.');
});

test('O5 · un calcul lancé par le joueur attend la fin de la pause, ou s’arrête à sa demande', async t => {
  clock(t);
  const { explore } = await fresh();
  const calls = provider(t, 429, e4);
  assert.equal((await settle(t, explore(START_FEN, { patient: true }), 1000)).white, 60);
  assert.equal(calls.length, 2);
  const other = await fresh(), refused = provider(t, 429), ctrl = new AbortController();
  const waiting = other.explore(START_FEN, { patient: true, signal: ctrl.signal });
  await settle(t, other.explore(START_FEN));
  ctrl.abort();
  assert.equal((await waiting.catch(e => e)).code, 'cancelled');
  t.mock.timers.tick(DAY);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(refused.length, 1);
});

test('O5 · une navigation rapide n’envoie pas les demandes abandonnées', async t => {
  clock(t);
  const { explore } = await fresh();
  const calls = provider(t, e4);
  const fens = ['a3', 'b3', 'c3'].map((_, i) => START_FEN.replace(' 0 1', ` ${i} 1`).replace('KQkq', ['KQkq', 'KQk', 'KQ'][i]));
  const ctrls = fens.map(() => new AbortController());
  const all = fens.map((fen, i) => explore(fen, { signal: ctrls[i].signal }).catch(e => e));
  ctrls[0].abort();
  ctrls[1].abort();
  const results = await settle(t, Promise.all(all));
  assert.deepEqual(results.map(r => r.code), ['cancelled', 'cancelled', undefined]);
  assert.deepEqual(calls, [fens[2]]);
});

test('O5 · un relevé ancien reste lisible et daté si l’actualisation échoue', async t => {
  clock(t);
  const { explore, isFresh, source } = await fresh();
  const calls = provider(t, e4, 'coupure', { ...e4, ...count(70, 10, 30) });
  const first = await settle(t, explore(START_FEN));
  await settle(t, explore(START_FEN));
  assert.equal(calls.length, 1, 'Relevé du jour réutilisé.');
  t.mock.timers.tick(DAY + 1);
  const old = await settle(t, explore(START_FEN));
  assert.deepEqual([old.white, old.at, isFresh(old), source.failure.code], [60, first.at, false, 'offline']);
  t.mock.timers.tick(60000);
  const renewed = await settle(t, explore(START_FEN));
  assert.deepEqual([renewed.white, isFresh(renewed), source.failure], [70, true, null]);
});

test('O5 · l’ancien cache sans date est gardé, un cache abîmé est ignoré', async t => {
  const kept = new Map();
  globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) };
  t.after(() => { delete globalThis.localStorage; });
  clock(t);
  const key = `lichess|${posKey(START_FEN)}|1400,1600|blitz,rapid,classical|15`;
  kept.set('cc.explorer.cache.v1', JSON.stringify({ [key]: { ...e4, moves: [{ uci: 'e2e4', san: 'e4', ...count(60, 10, 30) }] }, faux: 3 }));
  const { peek, isFresh, explore } = await fresh();
  const entry = peek(START_FEN);
  assert.deepEqual([entry?.white, entry?.at, isFresh(entry)], [60, undefined, false]);
  provider(t, 'coupure');
  assert.equal((await settle(t, explore(START_FEN))).white, 60);
  for (const raw of ['null', '[]', '{', '"x"']) {
    kept.set('cc.explorer.cache.v1', raw);
    assert.equal((await fresh()).peek(START_FEN), null, raw);
  }
});

test('O5 · une étude interrompue par une panne n’annonce pas une fin de théorie', async t => {
  clock(t);
  const { buildStudy, allNodes } = await import('../src/study.js');
  provider(t, { ...count(500, 0, 500), moves: [{ san: 'e4', ...count(500, 0, 500) }] },
    { ...count(500, 0, 500), moves: [{ san: 'e4', ...count(500, 0, 500) }] }, 503);
  const root = await settle(t, buildStudy(START_FEN, 'w', { depth: 4 }, () => {}, () => false));
  assert.match(root.error, /503/);
  assert.deepEqual(allNodes(root).map(n => n.state), ['done', 'failed']);
});

test('O5 · un relevé incohérent garde son total et ne classe aucun coup', async t => {
  clock(t);
  const { explore, candidates, total } = await fresh();
  provider(t, { ...count(10), moves: [{ san: 'e4', ...count(30) }, { san: 'd4', ...count(5) }] });
  const data = await settle(t, explore(START_FEN));
  assert.equal(total(data), 10);
  assert.equal(data.anomalies, 1);
  assert.deepEqual(candidates(data, 'w'), []);
  assert.equal(legalTable(START_FEN, data).consistent, false);
});
