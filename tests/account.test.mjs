import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

test('ancien profil et secret Lichess retirés sans perdre les réglages ni la partie invitée', async () => {
  const values = new Map([
    ['cc.settings.v1', JSON.stringify({ minGames: 41, token: randomBytes(8).toString('hex') })],
    ['cc.lichess.account', '{}'], ['cc.game.v1', 'partie'],
  ]);
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  const { settings, saveSettings } = await import('../src/settings.js');
  assert.ok(!('token' in settings));
  assert.equal(settings.minGames, 41);
  assert.ok(!('token' in JSON.parse(values.get('cc.settings.v1'))));
  assert.ok(!values.has('cc.lichess.account'));
  assert.equal(values.get('cc.game.v1'), 'partie');
  saveSettings({ token: randomBytes(8).toString('hex') });
  assert.ok(!('token' in JSON.parse(values.get('cc.settings.v1'))));
});

test('les clés de deux espaces restent séparées, une valeur déplacée ou altérée est refusée', async () => {
  const { privateStorage } = await import('../src/storage.js');
  const raw = new Map();
  const disk = {
    getItem: key => raw.get(key) ?? null, setItem: (key, value) => raw.set(key, value),
    removeItem: key => raw.delete(key),
  };
  const key = randomBytes(32).toString('base64');
  const a = privateStorage(disk, 'a', key);
  const b = privateStorage(disk, 'b', randomBytes(32).toString('base64'));
  a.setItem('game', 'étude privée');
  const [name, first] = [...raw][0];
  a.setItem('game', 'étude privée');
  assert.ok(first !== raw.get(name) && !first.includes('étude'));
  assert.equal(privateStorage(disk, 'a', key).getItem('game'), 'étude privée');
  assert.equal(b.getItem('game'), null);
  b.setItem('game', 'autre partie');
  a.setItem('study', 'suite');
  for (const other of [...raw.keys()].slice(1)) raw.set(other, first);
  assert.throws(() => b.getItem('game'));
  assert.throws(() => a.getItem('study'));
  a.removeItem('game');
  assert.equal(a.getItem('game'), null);
});

test('un retour OAuth échu, détourné ou associé à une autre session ne peut être échangé', async t => {
  const { handleRedirect } = await import('../src/lichess.js');
  const redirect = 'https://chesslab.test/';
  const state = randomBytes(32).toString('base64url');
  const pending = { state, redirect, context: 'guest', expires: Date.now() + 60000 };
  globalThis.location = new URL(redirect);
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('appel inattendu'); });
  for (const change of [{ expires: 0 }, { redirect: redirect + 'ailleurs' }, { context: 'autre' }, { state: '' }]) {
    let saved = JSON.stringify({ ...pending, ...change });
    globalThis.sessionStorage = { getItem: () => saved, removeItem: () => { saved = null; } };
    const q = new URLSearchParams({ state, code: randomBytes(8).toString('hex') });
    await assert.rejects(handleRedirect(q), /invalide ou expiré/);
    assert.ok(!saved && !q.has('code') && !q.has('state'));
  }
  assert.equal(network.mock.callCount(), 0);
});
