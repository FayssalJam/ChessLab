// Deux contextes isolés représentent deux appareils du même joueur.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { START_FEN, posKey } from '../../src/core.js';
import {
  withServices, device, expectPlayer, press, connect, load, copy, restore, accessible,
  position, status, settled, wake, reloadBy, library, play,
} from './services.mjs';

await withServices(async services => {
  const { name } = services;
  const password = randomBytes(24).toString('hex'), alice = name + '-alice', bob = name + '-bob';
  const cells = (page, label) => page.locator('#sync-dlg tbody tr').filter({ hasText: label }).locator('td').allTextContents();
  // Appareil 1, travail en invité.
  const one = await device(services);
  const key = posKey(START_FEN);
  await load(one.page, '[White "Alice"]\n[Black "Bruno"]\n\n1. e4 e5 (1... c5 {Confidentiel} 2. Nf3 d6) 2. Nf3 *');
  await one.page.locator('#branches button').getByText('c5').click();
  await press(one.page, '#nav-next');
  await press(one.page, '#flip');
  const guest = { ...await copy(one.page),
    repertoire: { w: { [key]: { fen: START_FEN, mine: { uci: 'e2e4', san: 'e4', note: 'Centre' } } }, b: {} },
    srs: { 'w:e2e4': { box: 2, due: 1700000000000 } }, exstats: { 'underpromo#0': { ok: 1, ko: 0, last: 1, lastOk: true } } };
  await restore(one.page, guest);
  await expectPlayer(one.page, 'Invité');
  const expected = await position(one.page);
  assert.deepEqual(expected.slice(0, 3), [3, ['', 'e4', 'c5', 'Nf3', 'd6'], 'b']);
  await press(one.page, '#library-btn');
  assert.match(await one.page.textContent('#library-dlg'), /demande un compte/);
  await one.page.click('#library-close');

  // Compte vide, accord explicite, puis aperçu sans envoi.
  await connect(one.page, alice, password, true);
  assert.equal(await one.page.isVisible('#sync-bar'), false, 'Aucune synchronisation sans accord.');
  assert.equal((await copy(one.page)).game, null);
  await press(one.page, '#account-btn');
  await one.page.click('#sync-enable');
  await one.page.waitForSelector('#sync-import');
  if (name === 'chromium') {
    await one.page.setViewportSize({ width: 320, height: 660 });
    await accessible(one.page, '#account-dlg');
  }
  await one.page.click('#sync-import');
  await one.page.waitForSelector('#import-apply');
  if (name === 'chromium') {
    await accessible(one.page, '#sync-dlg');
    await one.page.setViewportSize({ width: 1280, height: 840 });
  }
  assert.deepEqual(await cells(one.page, 'Partie'), ['1', '1', '0', '0']);
  assert.deepEqual(await cells(one.page, 'Échéances'), ['1', '1', '0', '0']);
  assert.ok(!one.sent.includes('POST /v1/me/migrations'), 'L’aperçu reste dans le navigateur.');
  await one.page.check('#import-mine');
  assert.equal(await one.page.isDisabled('#import-apply'), true, 'Le camp reste à confirmer.');
  await one.page.check('#sync-dlg [name=side][value=b]');
  await one.page.click('#import-apply');
  await one.page.waitForSelector('#sync-reload');
  await reloadBy(one.page, '#sync-reload');
  await expectPlayer(one.page, alice);
  await settled(one.page);
  assert.deepEqual(await position(one.page), expected);
  assert.deepEqual(await copy(one.page), guest, 'Les cinq domaines sont repris à l’identique.');
  assert.deepEqual(await library(one.page), ['Alice – Bruno']);

  // Appareil 2, même compte. Partie, curseur et variante retrouvés sans import manuel.
  const two = await device(services);
  await connect(two.page, alice, password);
  await settled(two.page);
  assert.deepEqual(await position(two.page), expected);
  assert.deepEqual(await copy(two.page), guest);
  await press(two.page, '#library-btn');
  await two.page.waitForSelector('#library-list li');
  assert.match(await two.page.textContent('#library-list'), /Camp : Noirs/);
  if (name === 'chromium') {
    await two.page.setViewportSize({ width: 320, height: 660 });
    await accessible(two.page, '#library-dlg');
    await two.page.setViewportSize({ width: 1280, height: 840 });
  }
  await two.page.check('#library-save [value=b]');
  await two.page.click('#library-save button');
  await two.page.waitForSelector('#library-status:text("Aucun doublon")');
  assert.equal(await two.page.locator('#library-list li').count(), 1);
  await two.page.click('#library-close');

  // Une suite jouée sur le deuxième appareil arrive sur le premier.
  await press(two.page, '#nav-end');
  await play(two.page, 'd4');
  await status(two.page, 'À synchroniser');
  await settled(two.page);
  await wake(one.page, 'focus');
  await status(one.page, 'plus récentes');
  assert.deepEqual(await position(one.page), expected, 'Rien ne change sous les yeux du joueur.');
  await reloadBy(one.page, '#sync-action');
  await expectPlayer(one.page, alice);
  assert.deepEqual(await position(one.page), await position(two.page));

  // Hors ligne d'un côté, modification de l'autre, puis choix explicite.
  one.outage = true;
  await load(one.page, '1. d4 {Hors ligne} d5 *');
  await status(one.page, 'Hors ligne');
  await load(two.page, '1. c4 {En ligne} e5 *');
  await settled(two.page);
  one.outage = false;
  await wake(one.page, 'online');
  await status(one.page, 'Modifications différentes');
  assert.match((await position(one.page))[3], /Hors ligne/);
  await one.page.click('#sync-action');
  assert.deepEqual(await cells(one.page, 'Partie'), ['1', '0', '0', '1']);
  await one.page.check('#sync-dlg [name=prefer][value=device]');
  if (name === 'chromium') await accessible(one.page, '#sync-dlg');
  await reloadBy(one.page, '#conflict-apply');
  await expectPlayer(one.page, alice);
  await settled(one.page);
  assert.match((await position(one.page))[3], /Hors ligne/);
  assert.deepEqual(await library(one.page), ['1. c4 e5', 'Alice – Bruno'], 'La version écartée reste accessible.');

  // Ouvrir une partie de la bibliothèque au bon embranchement.
  await press(one.page, '#library-btn');
  one.page.once('dialog', d => d.accept());
  await one.page.getByRole('button', { name: 'Ouvrir Alice – Bruno' }).click();
  await one.page.waitForFunction(() => app.line.some(n => n.comment === 'Confidentiel'));
  assert.deepEqual(await position(one.page), expected);
  await settled(one.page);

  // Seconde reprise identique, puis annulation. Le travail fait depuis est conservé.
  await press(one.page, '#account-btn');
  await one.page.click('#sync-import');
  await one.page.waitForSelector('#sync-dlg [role=status]:text("contient déjà")');
  assert.equal(await one.page.isDisabled('#import-apply'), true);
  await one.page.click('#sync-cancel');
  await press(one.page, '#account-btn');
  await one.page.click('#sync-undo');
  await one.page.waitForSelector('#sync-reload');
  await reloadBy(one.page, '#sync-reload');
  await expectPlayer(one.page, alice);
  await settled(one.page);
  const undone = await copy(one.page);
  assert.deepEqual([undone.srs, undone.exstats, undone.repertoire], [{}, {}, { w: {}, b: {} }]);

  // Second joueur sur le premier appareil, puis retour à l'invité intact.
  await press(one.page, '#account-btn');
  await one.page.click('#sign-out');
  await expectPlayer(one.page, 'Invité');
  assert.deepEqual(await copy(one.page), guest, 'La reprise laisse les données invitées en place.');
  await connect(one.page, bob, password, true);
  assert.equal(await one.page.isVisible('#sync-bar'), false);
  assert.deepEqual(await library(one.page), []);
  assert.equal((await copy(one.page)).game, null);
  assert.ok(!(await one.page.content()).includes('Confidentiel'));

  // Arrêt de la synchronisation depuis l'autre appareil.
  await press(two.page, '#account-btn');
  await two.page.locator('#account-dlg summary').click();
  two.page.once('dialog', d => d.accept());
  await two.page.click('#sync-disable');
  await two.page.waitForSelector('#sync-enable');
  await two.page.click('#account-close');
  assert.equal(await two.page.isVisible('#sync-bar'), false);
  assert.match((await position(two.page))[3], /En ligne/);
  assert.deepEqual([one.errors, two.errors], [[], []]);
  await one.context.close();
  await two.context.close();
});
