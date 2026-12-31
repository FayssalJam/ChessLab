import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { posKey, START_FEN } from '../../src/core.js';
import { GameSession } from '../../src/game-session.js';
import { LocalData } from '../../src/local-data.js';
import { snapshot, previewBackup, readGame } from '../../src/backup.js';
import { temporaryCluster } from './cluster.mjs';
import { createApi } from '../src/api.ts';
import { openDatabase, ready } from '../src/database.ts';
import { migrate } from '../src/schema.ts';
import { stageCopy, readCopy, removeCopy } from '../src/copies.ts';

// pg consulte aussi process.env même avec une configuration explicite.
// node --test exécute ce fichier dans son propre processus.
for (const key of Object.keys(process.env)) {
  if (key.startsWith('PG')) delete process.env[key];
}

function syntheticExport() {
  const session = GameSession.fromPgn('1. Nf3 (1. g3 d5 2. Nf3 Nf6 3. Bg2 {bis}) 1... d5 2. g3 Nf6 3. Bg2 {principal} *');
  session.select(0, 1);
  session.goto(2);
  const local = new LocalData({ getItem: () => null });
  Object.assign(local.data, {
    game: snapshot(session, 'b'),
    repertoire: { w: { [posKey(START_FEN)]: { fen: START_FEN, mine: { uci: 'e2e4', san: 'e4', note: 'Centre' } } }, b: {} },
    srs: { 'w:e2e4': { box: 2, due: 1700000000000 }, 'w:d2d4': { box: 0, due: 0 } },
    study: { sans: ['e4'], me: 'w', depth: 6 },
    exstats: { 'pin#0': { ok: 1, ko: 0, lastOk: true, last: 1700000000000 } },
  });
  return local.exportFile();
}

test('PostgreSQL isolé · schéma, migration de copie, panne et retour arrière', async t => {
  const cluster = temporaryCluster(t);
  const db = openDatabase(cluster.env);
  await db.query('CREATE ROLE probe LOGIN');
  const probe = openDatabase({ ...cluster.env, PGUSER: 'probe' });
  const api = createApi(() => ready(probe));
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  const status = async () => (await fetch('http://127.0.0.1:' + api.address().port + '/v1/ready')).status;
  t.after(async () => {
    await new Promise(resolve => api.close(resolve));
    await Promise.all([db.end(), probe.end()]);
  });
  const a = randomUUID(), b = randomUUID(), source = randomUUID();
  const raw = syntheticExport();
  const { data, counts } = previewBackup(raw);
  assert.deepEqual(counts, { moves: 10, comments: 2, positions: 1, lines: 1, notes: 1,
    reminders: 2, orphans: 1, studies: 1, exercises: 1 });
  const batches = async () => (await db.query('SELECT count(*)::int AS n FROM chesslab.migration_batches')).rows[0].n;

  await t.test('Schéma absent, double installation concurrente et version inconnue', async () => {
    assert.equal(await status(), 503);
    await db.query('CREATE TABLE public.original AS SELECT $1::text AS content', [raw]);
    await Promise.all([migrate(db, 'up'), migrate(db, 'up')]);
    assert.equal(await status(), 503);
    await db.query('GRANT USAGE ON SCHEMA chesslab TO probe; GRANT SELECT ON chesslab.schema_migrations TO probe');
    assert.equal(await status(), 200);
    await assert.rejects(migrate(db, 'inconnu'));
    await db.query('UPDATE chesslab.schema_migrations SET version = 99');
    assert.equal(await status(), 503);
    await assert.rejects(migrate(db, 'down'));
    await assert.rejects(migrate(db, 'up'));
    await assert.rejects(stageCopy(db, a, source, raw), /schéma/i);
    await assert.rejects(removeCopy(db, a, randomUUID()), /schéma/i);
    await db.query('UPDATE chesslab.schema_migrations SET version = 1');
  });

  await t.test('S2 · champ hors périmètre, coup illégal et interruption au milieu du lot', async () => {
    await assert.rejects(stageCopy(db, a, source, JSON.stringify({ ...data, settings: {} })));
    await assert.rejects(stageCopy(db, a, source, raw.replace('g2g3', 'g2g5')));
    assert.equal(await batches(), 0);
    await db.query("ALTER TABLE chesslab.migration_domains ADD CONSTRAINT interruption CHECK (domain <> 'srs')");
    await assert.rejects(stageCopy(db, a, source, raw), { code: '23514' });
    assert.equal(await batches(), 0);
    await db.query('ALTER TABLE chesslab.migration_domains DROP CONSTRAINT interruption');
  });

  await t.test('T2 et S2 · reprise concurrente, conflit et relecture des deux ordres de coups', async () => {
    const [first, second] = await Promise.all([stageCopy(db, a, source, raw), stageCopy(db, a, source, raw)]);
    assert.deepEqual(first, second);
    assert.deepEqual(first.counts, counts);
    const reordered = Object.fromEntries(Object.entries(data).reverse());
    assert.deepEqual(await stageCopy(db, a, source, JSON.stringify(reordered)), first);
    assert.equal(await batches(), 1);
    await assert.rejects(stageCopy(db, a, source, raw.replace('Centre', 'Autre')), /conflit/i);
    const copy = await readCopy(db, a, first.batchId);
    assert.deepEqual(copy, data);
    assert.equal(readGame(copy.game).toPgn(), readGame(data.game).toPgn());
    assert.equal(readGame(copy.game).idx, 2);
    assert.equal(await removeCopy(db, b, first.batchId), false);
    assert.equal(await readCopy(db, b, first.batchId), null);
  });

  await t.test('S2 · domaines vides et détection d’une copie altérée', async () => {
    const empty = { ...data, game: null, study: null, repertoire: { w: {}, b: {} }, srs: {}, exstats: {} };
    const { batchId } = await stageCopy(db, a, randomUUID(), JSON.stringify(empty));
    assert.deepEqual(await readCopy(db, a, batchId), empty);
    await db.query("UPDATE chesslab.migration_domains SET content = $1 WHERE batch_id = $2 AND domain = 'srs'",
      [JSON.stringify(data.srs), batchId]);
    await assert.rejects(readCopy(db, a, batchId), /empreinte/i);
    assert.equal(await removeCopy(db, a, batchId), true);
  });

  const first = await stageCopy(db, a, source, raw);
  const other = await stageCopy(db, b, source, raw);
  await t.test('S1 · même source, deux propriétaires, référence croisée refusée', async () => {
    assert.notEqual(first.batchId, other.batchId);
    assert.equal(await batches(), 2);
    await assert.rejects(readCopy(probe, a, first.batchId), { code: '42501' });
    await assert.rejects(removeCopy(probe, a, first.batchId), { code: '42501' });
    await assert.rejects(db.query(
      'UPDATE chesslab.migration_domains SET owner_id = $1 WHERE owner_id = $2', [b, a]), { code: '23503' });
    await assert.rejects(migrate(db, 'down'));
    // Même si psql continue après une erreur, le fichier seul doit refuser le retrait.
    const down = fileURLToPath(new URL('../migrations/001_copies.down.sql', import.meta.url));
    const direct = spawnSync('psql', ['-X', '-f', down], { env: cluster.env, encoding: 'utf8' });
    assert.match(direct.stderr, /Des lots restent présents/);
    assert.equal(await batches(), 2);
    assert.equal(await status(), 200);
  });

  await t.test('API · arrêt et redémarrage de PostgreSQL sans relancer Node', async () => {
    cluster.stop();
    assert.equal(await status(), 503);
    cluster.start();
    assert.equal(await status(), 200);
  });

  await t.test('S2 · restauration isolée, annulation ciblée et retour au schéma initial', async () => {
    const restored = openDatabase(cluster.restore());
    try {
      assert.deepEqual(await readCopy(restored, a, first.batchId), data);
      assert.equal(await removeCopy(restored, a, first.batchId), true);
      assert.equal(await readCopy(restored, a, first.batchId), null);
      assert.deepEqual(await readCopy(restored, b, other.batchId), data);
      assert.equal(await removeCopy(restored, b, other.batchId), true);
      await restored.query('CREATE TABLE chesslab.unmanaged (id integer)');
      await assert.rejects(migrate(restored, 'down'), { code: '2BP01' });
      assert.equal(await ready(restored), true);
      await restored.query('DROP TABLE chesslab.unmanaged');
      await migrate(restored, 'down');
      await migrate(restored, 'down');
      assert.equal((await restored.query("SELECT to_regnamespace('chesslab') AS name")).rows[0].name, null);
      assert.equal((await restored.query('SELECT content FROM public.original')).rows[0].content, raw);
      await migrate(restored, 'up');
      assert.equal(await ready(restored), true);
      assert.equal(await batches(), 2);
    } finally { await restored.end(); }
  });
});
