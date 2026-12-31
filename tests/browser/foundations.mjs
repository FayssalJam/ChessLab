// Validation de la phase 1 : de l'import à la restauration, pannes et retour arrière compris.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { START_FEN, posKey } from '../../src/core.js';
import {
  withServices, device, expectPlayer, press, connect, load, copy, restore,
  position, status, settled, wake, reloadBy, library, play,
} from './services.mjs';

await withServices(async services => {
  const { origin, name, db, cluster } = services;
  const password = randomBytes(24).toString('hex'), alice = name + '-alice', bob = name + '-bob';
  const step = text => console.log('  ·', text);

  // 1. Sans serveur, comme avec le lanceur Mac.
  const one = await device(services, true);
  const { page } = one;
  const fen = '4k3/8/8/8/8/8/4P3/4K2R b K - 0 23';
  await load(page, `[SetUp "1"]\n[FEN "${fen}"]\n[White "Alice"]\n[Black "Bruno"]\n\n23... Kd7 (23... Kf7 {Vers le pion} 24. O-O+ (24. Rh7+)) 24. e4 *`);
  const imported = await position(page);
  await press(page, '#load-btn');
  await page.fill('#load-txt', '1. e4 e5 2. Ke3 *');
  await page.click('#load-ok');
  await page.waitForSelector('#load-error:not(:empty)');
  assert.match(await page.textContent('#load-error'), /demi-coup 3/);
  await page.click('#load-cancel');
  assert.deepEqual(await position(page), imported, 'Une erreur laisse la partie intacte.');
  await page.locator('#branches button').getByText('Kf7').click();
  await page.locator('#branches button').getByText('Rh7+').click();
  await play(page, 'Kg6');
  await press(page, '#nav-prev');
  const game = await position(page);
  assert.deepEqual(game.slice(0, 2), [2, ['', 'Kf7', 'Rh7+', 'Kg6']]);
  await page.waitForFunction(() => app.lastEval?.lines.length && /prof\./.test(document.querySelector('#eval-text').textContent), null, { timeout: 15000 });
  step('import, variante, coup refusé et analyse Stockfish sans serveur');

  // 2. Les cinq panneaux gardent la partie.
  for (const tab of ['explorer', 'repertoire', 'analysis', 'lessons', 'training']) {
    await page.click(`[data-tab=${tab}]`);
    await page.waitForFunction(id => document.querySelector('#panel-' + id + '.active')?.textContent.trim().length > 60, tab);
    assert.deepEqual(await position(page), game, tab);
  }
  await page.reload();
  await expectPlayer(page, 'Invité');
  assert.deepEqual(await position(page), game);
  const key = posKey(START_FEN);
  const guest = { ...await copy(page),
    repertoire: { w: { [key]: { fen: START_FEN, mine: { uci: 'e2e4', san: 'e4', note: 'Centre' } } }, b: {} },
    srs: { 'w:e2e4': { box: 2, due: 1700000000000 } }, study: { sans: ['e4'], me: 'w', name: 'Début', depth: 6 },
    exstats: { 'underpromo#0': { ok: 1, ko: 0, last: 1, lastOk: true } } };
  await restore(page, guest);
  await expectPlayer(page, 'Invité');
  assert.deepEqual(await copy(page), guest);
  step('cinq panneaux, reprise après rechargement et restauration JSON');

  // 3. Le service revient. Compte, accord, reprise et bibliothèque.
  one.outage = false;
  await page.reload();
  await expectPlayer(page, 'Invité');
  await connect(page, alice, password, true);
  await press(page, '#account-btn');
  await page.click('#sync-enable');
  await page.click('#sync-import');
  await page.check('#sync-dlg [name=side][value=w]');
  await page.check('#import-mine');
  await page.click('#import-apply');
  await reloadBy(page, '#sync-reload');
  await expectPlayer(page, alice);
  await settled(page);
  assert.deepEqual(await copy(page), guest);
  const two = await device(services);
  await connect(two.page, alice, password);
  await settled(two.page);
  assert.deepEqual(await copy(two.page), guest);
  assert.deepEqual([await library(page), await library(two.page)], [['Alice – Bruno'], ['Alice – Bruno']]);
  step('reprise consentie et même partie sur un second appareil');

  // 4. Réponse perdue après enregistrement, puis nouveau coup. Aucun faux conflit.
  one.lose = true;
  await press(page, '#nav-end');
  await play(page, 'e4');
  await status(page, 'Hors ligne');
  await play(page, 'Kxh7');
  await settled(page);
  one.lose = true;
  await press(page, '#nav-prev');
  await status(page, 'Hors ligne');
  await press(page, '#nav-start');
  await wake(page, 'online');
  await settled(page);
  await two.page.reload();
  await expectPlayer(two.page, alice);
  assert.equal((await position(two.page))[0], 0);

  // PostgreSQL s'arrête pendant le travail, puis revient.
  cluster.stop();
  await press(page, '#nav-next');
  await status(page, 'Hors ligne');
  await page.reload();
  await expectPlayer(page, 'Invité');
  assert.deepEqual(await copy(page), guest, 'Sans service, l’espace invité reste utilisable.');
  cluster.start();
  await page.reload();
  await expectPlayer(page, alice);
  await settled(page);
  assert.equal((await position(page))[0], 1, 'Le coup joué pendant la panne est conservé.');

  // Onglet fermé avant l'envoi. L'ouverture suivante termine la synchronisation.
  one.outage = true;
  await press(page, '#nav-next');
  await page.close();
  one.outage = false;
  one.page = await one.context.newPage();
  await one.page.goto(origin);
  await expectPlayer(one.page, alice);
  await settled(one.page);
  await two.page.reload();
  await expectPlayer(two.page, alice);
  assert.equal((await position(two.page))[0], 2);
  step('réponse perdue, arrêt de PostgreSQL et fermeture avant envoi');

  // 5. Stockage plein à la réception, sans perte de la copie locale.
  await load(one.page, '1. d4 d5 2. c4 *');
  await settled(one.page);
  const known = await position(two.page);
  await two.page.addInitScript(() => {
    if (sessionStorage.getItem('plein')) {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (/\.cc\.(game|restore)\.v1$/.test(k)) throw new DOMException('Quota', 'QuotaExceededError');
        return write.call(this, k, v);
      };
    }
  });
  await two.page.evaluate(() => sessionStorage.setItem('plein', '1'));
  await two.page.reload();
  await expectPlayer(two.page, alice);
  await status(two.page, 'suspendue');
  assert.deepEqual(await position(two.page), known);
  await two.page.evaluate(() => sessionStorage.removeItem('plein'));
  await two.page.reload();
  await expectPlayer(two.page, alice);
  await settled(two.page);
  assert.deepEqual(await position(two.page), await position(one.page));

  // Espace plein pendant le travail. Une modification non écrite n'est pas annoncée « Synchronisé ».
  await two.page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (/\.cc\.game\.v1$/.test(k)) throw new DOMException('Quota', 'QuotaExceededError');
      return write.call(this, k, v);
    };
    window.freeSpace = () => { Storage.prototype.setItem = write; };
  });
  await press(two.page, '#nav-prev');
  await wake(two.page, 'focus');
  await status(two.page, 'suspendue');
  await two.page.evaluate(() => window.freeSpace());
  await press(two.page, '#nav-next');
  await settled(two.page);

  // Serveur remis sur une ancienne sauvegarde. Le travail récent n'est pas remplacé en silence.
  // Sa partie est déjà dans la bibliothèque, avec une autre note et une variante en moins.
  const old = structuredClone(guest.game);
  old.moves.find(m => m.comment === 'Vers le pion').comment = 'Autre note';
  old.moves.push({ parent: 0, uci: 'e8d8' });
  await db.query(`UPDATE chesslab.sync_documents SET revision = 1, content = $1
    WHERE domain = 'game' AND owner_id = (SELECT id FROM chesslab.users WHERE username = $2)`, [JSON.stringify(old), alice]);
  await wake(one.page, 'focus');
  await status(one.page, 'Modifications différentes');
  assert.match((await position(one.page))[3], /2\. c4/);
  await press(one.page, '#sync-action');
  // L'espace en ligne change pendant que la fenêtre est ouverte. L'ancien choix est refusé.
  await db.query(`UPDATE chesslab.sync_spaces SET id = gen_random_uuid()
    WHERE owner_id = (SELECT id FROM chesslab.users WHERE username = $1)`, [alice]);
  await Promise.all([one.page.waitForResponse(/\/v1\/sync$/), wake(one.page, 'focus')]);
  await one.page.click('#conflict-apply');
  await one.page.waitForSelector('#sync-error:text("a changé")');
  await one.page.click('#sync-cancel');
  await press(one.page, '#sync-action');
  await one.page.check('#sync-dlg [name=prefer][value=device]');
  await reloadBy(one.page, '#conflict-apply');
  await expectPlayer(one.page, alice);
  await settled(one.page);
  assert.match((await position(one.page))[3], /2\. c4/);
  const { rows: [sheltered] } = await db.query(`SELECT content FROM chesslab.games
    WHERE owner_id = (SELECT id FROM chesslab.users WHERE username = $1) AND summary->>'white' = 'Alice'`, [alice]);
  assert.ok(sheltered.content.moves.some(m => m.uci === 'e8d8'), 'La variante de la partie écartée rejoint la bibliothèque.');
  assert.ok(sheltered.content.moves.some(m => m.comment === 'Vers le pion'), 'La note déjà enregistrée reste.');
  // Même contenu sur l'autre appareil, sa révision se réaligne sans question.
  await two.page.reload();
  await expectPlayer(two.page, alice);
  await settled(two.page);
  step('stockage plein et serveur restauré sur une version ancienne');

  // 6. Deux onglets, puis changement de compte depuis l'un d'eux.
  const tab = await one.context.newPage();
  await tab.goto(origin);
  await expectPlayer(tab, alice);
  await play(tab, 'e6');
  await settled(tab);
  await press(one.page, '#account-btn');
  // L'aperçu d'une reprise ne se calcule pas sur des données dépassées par l'autre onglet.
  await one.page.click('#sync-import');
  await one.page.waitForSelector('#account-dlg [role=alert]:text("autre onglet")');
  await one.page.click('#sign-out');
  await expectPlayer(one.page, 'Invité');
  await expectPlayer(tab, 'Invité');
  await connect(one.page, bob, password, true);
  await expectPlayer(tab, bob);
  for (const p of [one.page, tab]) {
    assert.ok(!(await p.content()).includes('Vers le pion'));
    assert.equal((await copy(p)).game, null);
  }
  await tab.close();
  assert.deepEqual(await library(one.page), []);
  await press(one.page, '#account-btn');
  await one.page.click('#sign-out');
  await expectPlayer(one.page, 'Invité');
  await connect(one.page, alice, password);
  await settled(one.page);
  assert.match((await position(one.page))[3], /2\. c4 e6/);
  step('deux onglets et changement de compte');

  // 7. Restauration JSON dans le compte, retrouvée ailleurs, puis retour arrière.
  await restore(one.page, guest);
  await expectPlayer(one.page, alice);
  await settled(one.page);
  await two.page.reload();
  await expectPlayer(two.page, alice);
  assert.deepEqual(await copy(two.page), guest);
  await press(one.page, '#account-btn');
  await one.page.click('#sync-undo');
  await reloadBy(one.page, '#sync-reload');
  await expectPlayer(one.page, alice);
  await settled(one.page);
  const undone = await copy(one.page);
  assert.deepEqual([undone.game, undone.srs, undone.study], [null, {}, null]);
  await press(one.page, '#account-btn');
  await one.page.locator('#account-dlg summary').click();
  one.page.once('dialog', d => d.accept());
  await one.page.click('#sync-disable');
  await one.page.waitForSelector('#sync-enable');
  await one.page.click('#sign-out');
  await expectPlayer(one.page, 'Invité');
  one.outage = true;
  await one.page.reload();
  await expectPlayer(one.page, 'Invité');
  assert.deepEqual(await copy(one.page), guest, 'Sans serveur, l’invité retrouve ses données d’origine.');
  step('restauration, annulation, arrêt et retour au mode local');
  assert.deepEqual([one.errors, two.errors], [[], []]);
  await one.context.close();
  await two.context.close();
});
