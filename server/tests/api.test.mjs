import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApi } from '../src/api.ts';
import { databaseConfig } from '../src/database.ts';

test('la connexion doit désigner explicitement une base locale', () => {
  const local = { PGHOST: '127.0.0.1', PGDATABASE: 'chesslab', PGUSER: 'app' };
  const config = databaseConfig(local);
  assert.equal(config.database, 'chesslab');
  assert.equal(config.port, 5432);
  assert.ok(config.connectionTimeoutMillis > 0);
  assert.ok(config.statement_timeout > 0);
  for (const change of [{ PGHOST: '' }, { PGHOST: 'db.example.org' }, { PGUSER: '' },
    { PGDATABASE: '' }, { PGPORT: '123x' }, { PGPORT: '0' }, { PGPORT: '65536' }]) {
    assert.throws(() => databaseConfig({ ...local, ...change }));
  }
});

test('API locale · santé, erreur sans détail privé, reprise et routes fermées', async t => {
  let checks = 0;
  const server = createApi(async () => {
    checks++;
    if (checks === 1) throw new Error('détail confidentiel');
    return true;
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const call = (path, method = 'GET') => fetch('http://127.0.0.1:' + server.address().port + path, { method });
  assert.equal((await call('/v1/health')).status, 200);
  assert.equal((await call('/v1/health', 'HEAD')).status, 200);
  assert.equal((await call('/v1/me/migrations', 'POST')).status, 404);
  const post = await call('/v1/ready', 'POST');
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
  assert.equal(checks, 0);
  const failure = await call('/v1/ready');
  assert.equal(failure.status, 503);
  assert.equal(failure.headers.get('cache-control'), 'no-store');
  const error = await failure.json();
  assert.match(error.requestId, /^[0-9a-f-]{36}$/);
  assert.deepEqual(error, { code: 'DATABASE_UNAVAILABLE', requestId: error.requestId, retryable: true });
  assert.equal((await call('/v1/ready')).status, 200);
});

test('les comptes refusent une origine ambiguë ou distante en HTTP', () => {
  for (const origin of ['http://exemple.net', 'https://chesslab.test/path', 'https://chesslab.test/', 'null']) {
    assert.throws(() => createApi(async () => true, { db: {}, origin }));
  }
});
