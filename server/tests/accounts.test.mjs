import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { temporaryCluster } from './cluster.mjs';
import { createApi } from '../src/api.ts';
import { openDatabase, ready } from '../src/database.ts';
import { migrate } from '../src/schema.ts';

test('S1 · comptes réels dans un cluster éphémère, sans fournisseur externe', async t => {
  const cluster = temporaryCluster(t);
  const admin = openDatabase(cluster.env);
  const db = openDatabase({ ...cluster.env, PGUSER: 'player_api' });
  const origin = 'https://chesslab.test';
  const api = createApi(() => ready(db), { db, origin });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  t.after(async () => {
    await new Promise(resolve => api.close(resolve));
    await Promise.all([db.end(), admin.end()]);
  });
  const call = (path, method = 'GET', body, cookie = '', headers = {}) =>
    fetch('http://127.0.0.1:' + api.address().port + '/v1/' + path, {
      method, body: body && JSON.stringify(body),
      headers: { origin, host: 'chesslab.test', cookie, 'content-type': 'application/json', 'x-chesslab': '1', ...headers },
    });
  const me = cookie => call('me', 'GET', undefined, cookie);
  const a = { username: 'Cavalier', password: randomBytes(24).toString('hex') };
  const b = { username: 'Fou', password: randomBytes(24).toString('hex') };

  await t.test('installation sur 1.5 et droits de service restreints', async () => {
    await admin.query(await readFile(new URL('../migrations/001_copies.up.sql', import.meta.url), 'utf8'));
    assert.equal(await ready(admin), false);
    await migrate(admin, 'up');
    await admin.query('CREATE ROLE player_api LOGIN');
    await admin.query(`GRANT USAGE ON SCHEMA chesslab TO player_api;
      GRANT SELECT ON chesslab.schema_migrations TO player_api;
      GRANT SELECT, INSERT ON chesslab.users TO player_api;
      GRANT SELECT, INSERT, DELETE ON chesslab.sessions TO player_api`);
    assert.equal(await ready(db), true);
    await assert.rejects(db.query('SELECT * FROM chesslab.migration_domains'), { code: '42501' });
    await assert.rejects(db.query('DELETE FROM chesslab.users'), { code: '42501' });
  });

  await t.test('un profil public, un compte choisi dans le corps ou une origine tierce ne donnent aucun droit', async () => {
    assert.equal((await me()).status, 401);
    for (const body of [{ username: a.username }, { ...a, owner: 'other' }, { ...a, password: 'court' }]) {
      assert.equal((await call('accounts', 'POST', body)).status, 422);
    }
    for (const headers of [{ origin: 'https://autre.test' }, { origin: '' }, { 'x-chesslab': '' }]) {
      assert.equal((await call('accounts', 'POST', a, '', headers)).status, 403);
    }
    assert.equal((await call('sessions', 'POST', a, '', { 'content-type': 'text/plain' })).status, 415);
    assert.equal((await call('sessions', 'POST', { padding: 'x'.repeat(5000) })).status, 413);
  });

  async function connect(path, body, previous = '') {
    const res = await call(path, 'POST', body, previous);
    assert.equal(res.status, path === 'accounts' ? 201 : 200);
    const cookie = res.headers.get('set-cookie');
    for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) assert.ok(cookie.includes(flag));
    return cookie.split(';')[0];
  }
  let first, second, alice, bob;
  await t.test('deux comptes, renouvellement, refus sans fuite et mot de passe distinct du jeton', async () => {
    first = await connect('accounts', a);
    const response = await me(first);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    alice = await response.json();
    assert.equal(alice.username, 'cavalier');
    assert.deepEqual(Object.keys(alice).sort(), ['expiresAt', 'id', 'localKey', 'sessionId', 'username']);
    assert.equal((await call('accounts', 'POST', { ...a, username: 'cavalier' })).status, 409);
    const denied = await call('sessions', 'POST', { ...a, password: b.password });
    assert.equal(denied.status, 401);
    assert.equal((await denied.json()).code, 'INVALID_CREDENTIALS');
    assert.equal((await call('sessions', 'POST', b)).status, 401);
    second = await connect('accounts', b, first);
    assert.equal((await me(first)).status, 401);
    bob = await (await me(second)).json();
    assert.ok(alice.id !== bob.id && alice.localKey !== bob.localKey);
    const rows = await admin.query('SELECT * FROM chesslab.users CROSS JOIN chesslab.sessions');
    assert.ok(!JSON.stringify(rows.rows).includes(a.password));
    assert.ok(!JSON.stringify(rows.rows).includes(second.split('=')[1]));
    await assert.rejects(migrate(admin, 'down'), { code: '55006' });
  });
  await t.test('révocation, reconnexion et expiration en base', async () => {
    const next = await connect('sessions', a);
    const current = await (await me(next)).json();
    assert.ok(current.localKey === alice.localKey && current.sessionId !== alice.sessionId);
    assert.equal((await call('sessions/current', 'DELETE', undefined, next, { origin: '' })).status, 403);
    assert.equal((await call('sessions/current', 'DELETE', undefined, next)).status, 204);
    assert.equal((await me(next)).status, 401);
    assert.equal((await me(second)).status, 200);
    await admin.query("UPDATE chesslab.sessions SET expires_at = now() - interval '1 minute'");
    assert.equal((await me(second)).status, 401);
  });
  await t.test('temporisation des échecs', async () => {
    for (let i = 0; i < 6; i++) {
      const result = await call('sessions', 'POST', { ...b, username: 'inconnu' });
      assert.equal(result.status, i < 5 ? 401 : 429);
      if (i === 5) assert.ok(+result.headers.get('retry-after') > 0);
    }
  });
});
