import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes, randomUUID } from 'node:crypto';
import { temporaryCluster } from './cluster.mjs';
import { createApi } from '../src/api.ts';
import { openDatabase, ready } from '../src/database.ts';
import { migrate } from '../src/schema.ts';
import { GameSession } from '../../src/game-session.js';
import { snapshot } from '../../src/backup.js';
import { blankWork, canonical, mergeWork } from '../../src/merge.js';
import { START_FEN, posKey } from '../../src/core.js';

const pgn = (text, side = 'w', idx) => {
  const session = GameSession.fromPgn(text);
  if (idx !== undefined) session.goto(idx);
  return JSON.parse(JSON.stringify(snapshot(session, side)));
};
const file = work => ({ format: 'ChessLab', version: 1, ...blankWork(), ...work });
const line = (uci, san, note) => ({ w: { [posKey(START_FEN)]: { fen: START_FEN, mine: { uci, san, note } } }, b: {} });

test('1.7 · bibliothèque et synchronisation sur PostgreSQL éphémère', async t => {
  const cluster = temporaryCluster(t);
  const admin = openDatabase(cluster.env);
  const db = openDatabase({ ...cluster.env, PGUSER: 'player_api' });
  const origin = 'https://chesslab.test';
  const api = createApi(() => ready(db), { db, origin });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  t.after(async () => {
    await new Promise(resolve => { api.close(resolve); api.closeAllConnections(); });
    await Promise.all([db.end(), admin.end()]);
  });
  await migrate(admin, 'up');
  await admin.query('CREATE ROLE player_api LOGIN');
  await admin.query(`GRANT USAGE ON SCHEMA chesslab TO player_api;
    GRANT SELECT ON chesslab.schema_migrations TO player_api;
    GRANT SELECT, INSERT ON chesslab.users TO player_api;
    GRANT SELECT, INSERT, DELETE ON chesslab.sessions TO player_api;
    GRANT SELECT, INSERT, UPDATE, DELETE ON chesslab.sync_spaces, chesslab.sync_documents,
      chesslab.imports, chesslab.games TO player_api`);

  const send = async (path, method, body, headers) => {
    const res = await fetch('http://127.0.0.1:' + api.address().port + '/v1/' + path, {
      method, body: body && JSON.stringify(body),
      headers: { origin, host: 'chesslab.test', 'content-type': 'application/json', 'x-chesslab': '1', ...headers },
    });
    const text = await res.text();
    return { status: res.status, data: text ? JSON.parse(text) : null, headers: res.headers };
  };
  // Chaque connexion représente un appareil distinct du même joueur.
  async function device(user, register) {
    const { status, headers } = await send(register ? 'accounts' : 'sessions', 'POST', user);
    assert.equal(status, register ? 201 : 200);
    const cookie = headers.get('set-cookie').split(';')[0];
    const { sessionId } = (await send('me', 'GET', undefined, { cookie })).data;
    const call = (path, method = 'GET', body, extra) =>
      send(path, method, body, { cookie, 'x-chesslab-session': sessionId, ...extra });
    call.sessionId = sessionId;
    call.cookie = cookie;
    return call;
  }
  const alice = { username: 'cavalier', password: randomBytes(24).toString('hex') };
  const bob = { username: 'fou', password: randomBytes(24).toString('hex') };
  const a1 = await device(alice, true), a2 = await device(alice), b = await device(bob, true);
  const exchange = (call, space, base = {}, changes = {}) => call('sync', 'POST', { space, base, changes });
  const titles = async call => (await call('games')).data.games;

  await t.test('S1 · session exigée, onglet resté sur un autre compte refusé, origine contrôlée', async () => {
    for (const [path, method] of [['games', 'GET'], ['sync', 'PUT'], ['me/migrations', 'GET'], ['games/' + randomUUID(), 'DELETE']]) {
      assert.equal((await send(path, method)).status, 401);
      const swapped = await a1(path, method, undefined, { 'x-chesslab-session': b.sessionId });
      assert.deepEqual([swapped.status, swapped.data.code], [401, 'SESSION_CHANGED']);
      assert.equal((await a1(path, method, undefined, { origin: 'https://autre.test' })).status, 403);
    }
    assert.equal((await a1('games', 'PATCH')).status, 405);
    assert.equal((await a1('games/pas-un-uuid')).status, 404);
    assert.equal((await a1('me?x=1')).status, 404);
    assert.equal((await a1('games?after=1')).status, 422);
  });

  const text = '[White "Alice"]\n[Black "Bruno"]\n[Date "2026.12.30"]\n[Result "1-0"]\n\n1. e4 e5 (1... c5 {Sicilienne} 2. Nf3) 2. Nf3 1-0';
  let id;
  await t.test('T2 · même partie dédoublonnée, camp et embranchement retrouvés sur l’autre appareil', async () => {
    const game = pgn(text, 'b');
    game.leaf = 4; // 1... c5 2. Nf3
    game.idx = 2;
    const results = await Promise.all([a1, a2].map(call => call('games', 'POST', { game, side: 'b' })));
    assert.deepEqual(results.map(r => r.status).sort(), [200, 201]);
    id = results[0].data.id;
    assert.equal(results[1].data.id, id);
    const [entry, ...others] = await titles(a2);
    assert.equal(others.length, 0);
    assert.deepEqual([entry.white, entry.black, entry.result, entry.date, entry.plies, entry.moves, entry.side, entry.start],
      ['Alice', 'Bruno', '1-0', '2026.12.30', 3, 5, 'b', '1. e4 e5 2. Nf3']);
    const { data } = await a2('games/' + id);
    assert.deepEqual(data.content, game);
  });

  await t.test('T2 · une variante s’ajoute, une note contradictoire demande un choix, une révision périmée est refusée', async () => {
    const more = pgn(text.replace('(1... c5', '(1... e6) (1... c5'));
    const added = await a1('games', 'POST', { game: more, side: null });
    assert.equal(added.data.outcome, 'completed');
    const stored = (await a1('games/' + id)).data;
    assert.deepEqual([stored.content.moves.length, stored.side], [6, 'b']);
    const other = pgn(text.replace('Sicilienne', 'Autre avis'));
    const refused = await a2('games', 'POST', { game: other, side: 'w' });
    assert.deepEqual([refused.status, refused.data.code, refused.data.id], [409, 'GAME_DIFFERS', id]);
    assert.equal((await a2('games/' + id, 'PUT', { game: other, side: 'w', revision: stored.revision - 1 })).status, 412);
    assert.equal((await a2('games/' + id, 'PUT', { game: pgn('1. d4 *'), side: 'w', revision: stored.revision })).status, 422);
    assert.equal((await a2('games/' + id, 'PUT', { game: other, side: 'w', revision: stored.revision })).status, 200);
    const final = (await a1('games/' + id)).data;
    assert.deepEqual([final.side, final.content.moves.length], ['w', 6]);
    assert.ok(JSON.stringify(final.content).includes('Autre avis'));
  });

  await t.test('T2 · refus sans écriture, liste paginée et suppression', async () => {
    const valid = pgn('1. c4 *');
    for (const body of [{ game: { ...valid, idx: 9 }, side: 'w' }, { game: null, side: 'w' }, { game: valid, side: 'x' },
      { game: valid }, { game: valid, side: 'w', owner: b.sessionId }, { game: pgn('*'), side: 'w' }]) {
      assert.equal((await a1('games', 'POST', body)).status, 422);
    }
    assert.equal((await a1('games', 'POST', { game: { ...valid, comment: 'x'.repeat(5e6) }, side: 'w' })).status, 413);
    assert.equal((await titles(a1)).length, 1);
    for (let i = 0; i < 24; i++) {
      assert.equal((await a1('games', 'POST', { game: pgn(`[Round "${i}"]\n\n1. c4 *`), side: '-' })).status, 201);
    }
    const first = (await a1('games')).data;
    const rest = (await a1('games?after=' + first.next)).data;
    assert.deepEqual([first.games.length, rest.games.length, rest.next], [20, 5, null]);
    assert.equal(new Set([...first.games, ...rest.games].map(g => g.id)).size, 25);
    // Le repère de page reste valable si sa partie disparaît sur un autre appareil.
    assert.equal((await a2('games/' + first.games.at(-1).id, 'DELETE')).status, 204);
    assert.equal((await a1('games?after=' + first.next)).data.games.length, 5);
    first.games.pop();
    for (const game of [...first.games, ...rest.games]) {
      if (game.id !== id) assert.equal((await a2('games/' + game.id, 'DELETE')).status, 204);
    }
  });

  await t.test('S1 · aucun accès croisé, y compris avec l’identifiant exact', async () => {
    assert.deepEqual(await titles(b), []);
    const { content, revision } = (await a1('games/' + id)).data;
    assert.equal((await b('games/' + id)).status, 404);
    assert.equal((await b('games/' + id, 'PUT', { game: content, side: 'w', revision })).status, 404);
    assert.equal((await b('games/' + id, 'DELETE')).status, 404);
    const { rows: [{ cursor }] } = await admin.query(`SELECT (extract(epoch FROM updated_at) * 1000000 + 1)::bigint || '_' || id AS cursor
      FROM chesslab.games WHERE id = $1`, [id]);
    assert.deepEqual([(await a1('games?after=' + cursor)).data.games.length, (await b('games?after=' + cursor)).data.games.length], [1, 0]);
    assert.equal((await b('games', 'POST', { game: content, side: 'w' })).status, 201, 'La même partie peut exister chez deux joueurs.');
    assert.equal((await titles(a1)).length, 1);
  });

  let space;
  const srs = { 'w:e2e4': { box: 1, due: 10 } };
  await t.test('S2 · accord préalable, révisions par domaine et conflit sans écrasement', async () => {
    assert.deepEqual([(await exchange(a1, null)).status, (await exchange(a1, null)).data.code], [409, 'SYNC_DISABLED']);
    assert.equal((await a1('sync', 'PUT')).status, 204);
    ({ space } = (await exchange(a1, null)).data);
    const game = pgn('1. e4 e5 *', 'w', 1);
    const pushed = (await exchange(a1, space, {}, { game, srs })).data;
    assert.deepEqual(pushed, { space, documents: { game: { revision: 1 }, srs: { revision: 1 } }, conflicts: [] });
    const pulled = (await exchange(a2, null)).data;
    assert.deepEqual(pulled.documents, { game: { revision: 1, content: game }, srs: { revision: 1, content: srs } });
    // Deux appareils modifient des domaines différents, puis le même.
    const other = { 'w:e2e4': { box: 2, due: 20 } };
    assert.equal((await exchange(a2, space, { game: 1, srs: 1 }, { srs: other })).data.documents.srs.revision, 2);
    const late = (await exchange(a1, space, { game: 1, srs: 1 }, { srs: { 'w:e2e4': { box: 5, due: 1 } }, exstats: {} })).data;
    assert.deepEqual([late.conflicts, late.documents.srs, late.documents.exstats, late.documents.game],
      [['srs'], { revision: 2, content: other }, { revision: 1 }, { revision: 1 }]);
    assert.deepEqual((await exchange(a1, space, { game: 1, srs: 2, exstats: 1 })).data.documents,
      { game: { revision: 1 }, srs: { revision: 2 }, exstats: { revision: 1 } });
    // Écritures simultanées avec la même base, une seule passe.
    const race = await Promise.all([a1, a2].map((call, i) =>
      exchange(call, space, { srs: 2 }, { srs: { 'w:e2e4': { box: i, due: 30 } } })));
    assert.equal(race.filter(r => r.data.conflicts.length).length, 1);
    for (const changes of [{ srs: { 'w:e2e5': { box: 0, due: 1 } } }, { settings: {} }, { game: { ...game, idx: 7 } }]) {
      assert.equal((await exchange(a1, space, {}, changes)).status, 422);
    }
    assert.deepEqual([(await exchange(b, space)).status, (await exchange(b, null)).data.code], [409, 'SYNC_DISABLED']);
  });

  const sourceId = randomUUID();
  const local = file({
    game: pgn('1. d4 {Invité} d5 *', 'b'), repertoire: line('d2d4', 'd4', 'Appareil'),
    srs: { 'w:d2d4': { box: 0, due: 5 }, 'w:e2e4': { box: 4, due: 40 } }, exstats: { 'pin#0': { ok: 1, ko: 0, last: 3, lastOk: true } },
  });
  const versions = async call => {
    const { space, documents } = (await exchange(call, null)).data;
    return { space, base: Object.fromEntries(Object.entries(documents).map(([name, d]) => [name, d.revision])) };
  };
  const bring = async (call, extra = {}) => call('me/migrations', 'POST',
    { sourceId, side: 'b', prefer: 'account', ...await versions(call), file: local, ...extra });
  const state = async call => {
    const { documents } = (await exchange(call, null)).data;
    const work = Object.fromEntries(Object.entries(documents).map(([name, d]) => [name, d.content]));
    return canonical([{ ...blankWork(), ...work }, await titles(call)]);
  };
  await t.test('S2 · reprise unique et conforme à l’aperçu, annulation complète', async () => {
    const before = await state(a1);
    const seen = await versions(a1);
    const work = (await exchange(a1, null)).data.documents;
    // Même calcul que l’aperçu du navigateur.
    const preview = mergeWork({ ...blankWork(), ...Object.fromEntries(Object.entries(work).map(([n, d]) => [n, d.content])) }, local);
    assert.deepEqual(preview.report, {
      game: { source: 1, added: 0, same: 0, different: 1 }, repertoire: { source: 1, added: 1, same: 0, different: 0 },
      srs: { source: 2, added: 1, same: 0, different: 1 }, study: { source: 0, added: 0, same: 0, different: 0 },
      exstats: { source: 1, added: 1, same: 0, different: 0 },
    });
    for (const stale of [{ base: { ...seen.base, srs: 1 } }, { space: randomUUID() }]) {
      assert.equal((await bring(a1, stale)).data.code, 'ACCOUNT_CHANGED');
    }
    assert.equal(await state(a1), before);
    const applied = await Promise.all([a1, a2].map(call => bring(call, seen)));
    assert.deepEqual(applied.map(r => r.status).sort(), [200, 201], 'Deux confirmations simultanées créent un seul lot.');
    assert.equal(applied[0].data.id, applied[1].data.id);
    const taken = applied.find(r => r.status === 201).data;
    assert.deepEqual(taken.report, { ...preview.report, library: 1 });
    const after = await state(a2);
    assert.ok(after.includes('Appareil') && after.includes('"box":4') === false);
    const saved = (await titles(a2)).find(g => g.start === '1. d4 d5');
    assert.equal(saved.side, 'b');
    assert.equal((await bring(a1)).data.repeated, true);
    assert.equal(await state(a1), after);
    assert.equal((await b('me/migrations/' + taken.id, 'DELETE')).data.code, 'SYNC_DISABLED');
    assert.equal((await b('sync', 'PUT')).status, 204);
    assert.equal((await b('me/migrations/' + taken.id, 'DELETE')).status, 404);
    assert.deepEqual((await b('me/migrations')).data.imports, []);
    assert.equal((await a2('me/migrations')).data.imports[0].id, taken.id);
    const undone = (await a2('me/migrations/' + taken.id, 'DELETE')).data;
    assert.deepEqual(undone, { restored: 3, kept: 0, games: 1, gamesKept: 0 });
    assert.equal(await state(a1), before);
    assert.equal((await a2('me/migrations/' + taken.id, 'DELETE')).status, 404);
  });

  await t.test('S2 · préférence de l’appareil, partie du compte mise à l’abri, travail ultérieur conservé', async () => {
    const { id: batch } = (await bring(a1, { prefer: 'device' })).data;
    const names = (await titles(a1)).map(g => [g.start, g.side]);
    assert.ok(names.some(([start, side]) => start === '1. e4 e5' && side === null), 'Camp de la partie écartée à confirmer.');
    const { documents } = (await exchange(a1, space)).data;
    assert.equal(documents.game.content.comment, undefined);
    assert.equal(documents.srs.content['w:e2e4'].box, 4);
    const changed = { ...documents.srs.content, 'w:d2d4': { box: 1, due: 77 } };
    await exchange(a2, space, { srs: documents.srs.revision }, { srs: changed });
    const undone = (await a1('me/migrations/' + batch, 'DELETE')).data;
    assert.equal(undone.kept, 1);
    const final = (await exchange(a1, space)).data.documents;
    assert.deepEqual(final.srs.content['w:d2d4'], { box: 1, due: 77 });
    assert.notEqual(final.srs.content['w:e2e4'].box, 4);
    assert.equal(final.game.content.moves[0].uci, 'e2e4');
  });

  await t.test('S2 · annuler une reprise ne détruit ni la partie du compte ni une partie enregistrée depuis', async () => {
    const play = async (call, game) => {
      const { documents } = (await exchange(call, space)).data;
      const { data } = await exchange(call, space, { game: documents.game?.revision ?? 0 }, { game });
      assert.deepEqual(data.conflicts, []);
    };
    const starts = async () => (await titles(a1)).map(g => g.start);
    // La partie du compte n'existe que sur le plateau. La reprise l'écarte, puis le joueur continue.
    await play(a1, pgn('1. g3 {Seule copie} *'));
    const first = (await bring(a1, { prefer: 'device' })).data;
    assert.ok((await starts()).includes('1. g3'));
    await play(a1, pgn('1. d4 {Invité} d5 2. c4 *', 'b'));
    const undone = (await a1('me/migrations/' + first.id, 'DELETE')).data;
    assert.ok((await starts()).includes('1. g3'), 'La seule copie reste dans la bibliothèque.');
    assert.equal(undone.gamesKept, 1);
    // Plateau remis en place, la copie de la bibliothèque n'a plus lieu d'être.
    await play(a1, pgn('1. b3 *'));
    const second = (await bring(a1, { prefer: 'device' })).data;
    assert.equal((await a1('me/migrations/' + second.id, 'DELETE')).data.gamesKept, 0);
    assert.ok(!(await starts()).includes('1. b3'));
    // Le joueur enregistre lui-même la partie reprise. Elle lui appartient désormais.
    const third = (await bring(a1)).data;
    assert.equal((await a1('games', 'POST', { game: local.game, side: 'b' })).data.outcome, 'known');
    assert.equal((await a1('me/migrations/' + third.id, 'DELETE')).data.gamesKept, 1);
    assert.ok((await starts()).includes('1. d4 d5'));
    for (const game of await titles(a1)) if (['1. g3', '1. d4 d5'].includes(game.start)) await a1('games/' + game.id, 'DELETE');
  });

  await t.test('S2 · refaire la même reprise avec un autre choix a un effet, puis s’annule', async () => {
    const before = await state(a1);
    const first = (await bring(a1)).data;
    const middle = await state(a1);
    assert.equal((await bring(a1)).data.repeated, true);
    const second = await bring(a1, { prefer: 'device' });
    assert.deepEqual([second.status, second.data.repeated], [201, false]);
    assert.equal((await exchange(a1, space)).data.documents.srs.content['w:e2e4'].box, 4);
    assert.equal((await a1('me/migrations')).data.imports[0].id, second.data.id);
    await a1('me/migrations/' + second.data.id, 'DELETE');
    assert.equal(await state(a1), middle);
    // Partie retirée de la bibliothèque entre-temps, la reprise la remet.
    const { id: gone } = (await titles(a1)).find(g => g.start === '1. d4 d5');
    await a1('games/' + gone, 'DELETE');
    const again = (await bring(a1)).data;
    assert.equal(again.repeated, false);
    assert.ok((await titles(a1)).some(g => g.start === '1. d4 d5'));
    for (const { id } of [again, first]) assert.equal((await a1('me/migrations/' + id, 'DELETE')).status, 200);
    assert.equal(await state(a1), before);
  });

  await t.test('S2 · lot invalide ou interrompu sans effet', async () => {
    const before = await state(a1);
    for (const extra of [{ file: { ...local, settings: { token: 'x' } } }, { sourceId: 'x' }, { prefer: 'x' }, { base: { srs: -1 } },
      { file: { ...local, srs: { 'w:e2e5': { box: 0, due: 0 } } } }]) {
      assert.equal((await bring(a1, extra)).status, 422);
    }
    await admin.query("ALTER TABLE chesslab.sync_documents ADD CONSTRAINT interruption CHECK (domain <> 'exstats' OR content::text NOT LIKE '%pin#0%')");
    assert.equal((await bring(a1)).status, 503);
    await admin.query('ALTER TABLE chesslab.sync_documents DROP CONSTRAINT interruption');
    assert.equal(await state(a1), before);
  });

  await t.test('S1 et S2 · arrêt effaçant la copie en ligne, nouvel accord distinct et retrait du schéma refusé', async () => {
    const count = (await titles(a1)).length;
    assert.equal((await a1('sync', 'DELETE')).status, 204);
    assert.equal((await exchange(a2, space)).data.code, 'SYNC_DISABLED');
    const { id: owner } = (await a1('me')).data;
    for (const table of ['sync_spaces', 'sync_documents', 'imports']) {
      assert.equal((await admin.query(`SELECT FROM chesslab.${table} WHERE owner_id = $1`, [owner])).rowCount, 0);
    }
    assert.equal((await titles(a1)).length, count, 'La bibliothèque se vide partie par partie.');
    await a1('sync', 'PUT');
    await exchange(a1, (await exchange(a1, null)).data.space, {}, { srs });
    // Même numéro de révision qu'avant, mais un autre espace. Le contenu est renvoyé.
    const { data } = await exchange(a2, space, { srs: 1 });
    assert.ok(data.space !== space && data.documents.srs.content);
    await assert.rejects(migrate(admin, 'down'), { code: '55006' });
    assert.equal(await ready(admin), true);
  });
});

test('1.7 · migration 003 ajoutée puis retirée sans toucher aux comptes', async t => {
  const cluster = temporaryCluster(t);
  const db = openDatabase(cluster.env);
  t.after(() => db.end());
  await migrate(db, 'up');
  await db.query("INSERT INTO chesslab.schema_migrations VALUES (5)");
  await assert.rejects(migrate(db, 'down'));
  await db.query('DELETE FROM chesslab.schema_migrations WHERE version = 5');
  await db.query('ALTER TABLE chesslab.games RENAME TO moved');
  assert.equal(await ready(db), false);
  await db.query('ALTER TABLE chesslab.moved RENAME TO games');
  await db.query(`INSERT INTO chesslab.users (username, salt, password_hash, local_key)
    VALUES ('tour', $1, $2, $2)`, [randomBytes(16), randomBytes(32)]);
  // Le retrait complet échoue sur le compte. La transaction unique garde alors les trois versions.
  await assert.rejects(migrate(db, 'down'), { code: '55006' });
  assert.equal(await ready(db), true);
});
