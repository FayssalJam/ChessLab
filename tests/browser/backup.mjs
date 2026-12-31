// Même environnement éphémère que board.mjs, après npm run build.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { Chess } from 'chess.js';

const playwright = createRequire(import.meta.url)('playwright');
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
    const browser = await playwright[name].launch({ timeout: 15000 });
    try {
      console.log(name, browser.version());
      console.time(name);
      await run(browser);
      console.timeEnd(name);
    } finally { await browser.close(); }
  }
} finally { server.httpServer.close(); }

async function run(browser) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  const errors = [], sent = [];
  context.on('request', req => {
    if (req.url().startsWith('https://explorer.lichess.org/')) sent.push(req.url());
  });
  context.on('weberror', err => errors.push(err.error().message));
  context.setDefaultTimeout(5000);
  let page = await context.newPage();
  const fen = new Chess().fen();
  const key = fen.split(' ').slice(0, 4).join(' ');
  await page.goto(origin);
  await page.waitForSelector('#board cg-board');
  await page.evaluate(({ fen, key }) => {
    localStorage.setItem('cc.repertoire.v1', JSON.stringify({
      w: { [key]: { fen, mine: { uci: 'e2e4', san: 'e4', note: 'Prendre le centre' } } }, b: {},
    }));
    localStorage.setItem('cc.study.v1', JSON.stringify({ sans: ['e4'], me: 'w', name: 'Début', depth: 6 }));
    localStorage.setItem('cc.exstats.v1', JSON.stringify({ 'underpromo#0': { ok: 1, ko: 0, last: 1, lastOk: true } }));
    localStorage.setItem('cc.settings.v1', JSON.stringify({ minGames: 42 }));
    localStorage.setItem('cc.tab', 'lessons');
  }, { fen, key });
  await page.reload();
  await page.waitForSelector('#board cg-board');
  const position = () => page.evaluate(() => [app.fen(), app.idx, app.line.map(n => n.san),
    app.session.toPgn(), app.board.orientationColor, app.board.cg.getFen()]);
  const reopen = async () => {
    await page.close();
    page = await context.newPage();
    await page.goto(origin);
    await page.waitForSelector('#board cg-board');
  };
  await page.click('#load-btn');
  await page.fill('#load-txt', '1. Nf3 d5 (1... Nf6 $1 {Essai} 2. g3 d5 3. Bg2) 2. g3 Nf6 3. Bg2 *');
  await page.click('#load-ok');
  await page.locator('#branches button').getByText('Nf6').click();
  await page.click('#nav-prev'); // le choix de la suite est au-delà du curseur
  await page.click('#flip');
  const expected = await position();
  assert.equal(expected[1], 1);
  assert.equal(expected[2][2], 'Nf6');
  await reopen();
  assert.deepEqual(await position(), expected, 'La fermeture doit préserver la variante et le curseur.');
  await page.click('#nav-next');
  assert.equal(await page.textContent('#line-comment'), 'Essai');
  const active = await position();
  const read = key => page.evaluate(k => localStorage.getItem(k), key);
  const game = await read('cc.game.v1');
  const enter = async san => {
    await page.fill('#move-input', san);
    await page.press('#move-input', 'Enter');
  };
  await page.click('[data-tab=repertoire]');
  await page.click('#rp-drill');
  await enter('e4');
  const srs = await read('cc.srs.v1');
  assert.equal(JSON.parse(srs)['w:e2e4'].box, 1);
  assert.equal(await read('cc.game.v1'), game, 'Une révision ne remplace pas la partie.');
  await reopen();
  assert.deepEqual(await position(), active);
  const download = async id => {
    const event = page.waitForEvent('download');
    await page.click(id);
    return readFile(await (await event).path(), 'utf8');
  };
  const upload = raw => page.setInputFiles('#backup-file', {
    name: 'copie.json', mimeType: 'application/json', buffer: Buffer.from(raw),
  });
  const restore = async raw => {
    await page.click('#backup-btn');
    await upload(raw);
    await page.waitForSelector('#backup-restore:visible');
    await Promise.all([page.waitForEvent('load'), page.click('#backup-restore')]);
    await page.waitForSelector('#board cg-board');
  };
  await page.click('#backup-btn');
  const copy = await download('#backup-export');
  const parsed = JSON.parse(copy);
  assert.deepEqual(Object.keys(parsed).sort(), ['exstats', 'format', 'game', 'repertoire', 'srs', 'study', 'version']);
  assert.equal(parsed.repertoire.w[key].mine.note, 'Prendre le centre');
  assert.deepEqual(parsed.srs, JSON.parse(srs));
  assert.equal(parsed.exstats['underpromo#0'].ok, 1);
  assert.equal(parsed.study.name, 'Début');
  await page.click('#backup-cancel');
  await page.click('#reset');
  await page.locator('#panel-repertoire summary').click();
  page.once('dialog', d => d.accept());
  await page.click('#rp-clear');
  await page.evaluate(() => {
    for (const k of ['cc.srs.v1', 'cc.study.v1', 'cc.exstats.v1']) localStorage.removeItem(k);
    localStorage.setItem('cc.settings.v1', JSON.stringify({ minGames: 77 }));
  });
  await reopen();
  assert.equal(await page.isDisabled('#rp-drill'), true);
  const before = await position();
  const stored = () => page.evaluate(() => ({ ...localStorage }));
  const cleared = await stored();
  await page.setViewportSize({ width: 320, height: 740 });
  await page.click('#backup-btn');
  await upload('{');
  await page.waitForSelector('#backup-error:not(:empty)');
  assert.equal(await page.isVisible('#backup-restore'), false);
  await upload(copy);
  await page.waitForSelector('#backup-restore:visible');
  const row = label => page.locator('#backup-compare tr').filter({ hasText: label }).locator('td').allTextContents();
  assert.deepEqual(await row('Notes'), ['0', '1']);
  assert.deepEqual(await row('Échéances'), ['0', '1']);
  assert.deepEqual(await row('Curseur'), ['Départ', '1... Nf6']);
  assert.ok(await page.evaluate(() => {
    const d = document.querySelector('#backup-dlg');
    return d.scrollWidth === d.clientWidth && d.getBoundingClientRect().right <= innerWidth;
  }));
  if (browser.browserType().name() === 'chromium') {
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    assert.deepEqual(await page.evaluate(async () => (await axe.run('#backup-dlg')).violations.map(v => v.id)), []);
  }
  const bad = JSON.parse(copy);
  bad.game.moves.at(-1).uci = 'a1a8';
  await upload(JSON.stringify(bad));
  await page.waitForSelector('#backup-error:not(:empty)');
  assert.equal(await page.isVisible('#backup-restore'), false);
  await upload(copy);
  await page.waitForSelector('#backup-restore:visible');
  await page.click('#backup-cancel');
  assert.deepEqual(await position(), before);
  assert.deepEqual(await stored(), cleared, 'Aperçu et annulation sans aucune écriture.');
  await restore(copy);
  assert.deepEqual(await position(), active);
  assert.equal(await read('cc.srs.v1'), srs);
  assert.equal(JSON.parse(await read('cc.settings.v1')).minGames, 77);
  assert.equal(await page.isEnabled('#rp-drill'), true);
  assert.match(await page.textContent('#rp-tree'), /Prendre le centre/);
  assert.match(await download('#rp-pgn'), /e4 \{Prendre le centre\}/);
  const restored = await stored();
  await restore(copy);
  assert.deepEqual(await stored(), restored, 'Seconde restauration sans doublon.');
  await page.click('#backup-btn');
  assert.deepEqual(JSON.parse(await download('#backup-export')), parsed);
  await page.click('#backup-cancel');

  // Saturer réellement le stockage du contexte jetable, sans toucher à un profil existant.
  await page.evaluate(() => {
    let n = 0;
    for (let size = 1024 * 1024; size; size = Math.floor(size / 2)) {
      const value = 'x'.repeat(size);
      try { while (n < 128) localStorage.setItem('test.' + n++, value); }
      catch (e) { if (e.name !== 'QuotaExceededError') throw e; }
    }
  });
  await enter('c4'); // nouvelle branche, plus volumineuse
  const unsaved = await position();
  assert.equal(unsaved[1], 3);
  assert.match(await page.textContent('#save-status'), /Espace/);
  assert.equal(await read('cc.game.v1'), game);
  await page.click('#backup-btn');
  const rescue = await download('#backup-export');
  assert.equal(JSON.parse(rescue).game.idx, 3);
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('test.')) localStorage.removeItem(k);
  });
  await page.click('#backup-retry');
  await page.click('#backup-cancel');
  await reopen();
  assert.deepEqual(await position(), unsaved);
  await page.evaluate(() => localStorage.setItem('cc.game.v1', '{'));
  await reopen();
  assert.match(await page.textContent('#save-status'), /illisibles/);
  await enter('d4');
  assert.equal(await read('cc.game.v1'), '{');
  await restore(rescue);
  assert.deepEqual(await position(), unsaved);
  assert.equal(await read('cc.srs.v1'), srs);
  await page.evaluate(() => localStorage.setItem('cc.tab', 'explorer'));
  sent.length = 0;
  await reopen();
  await page.waitForSelector('#panel-analysis.active');
  assert.deepEqual(await position(), unsaved);
  assert.equal(sent.length, 0, 'Aucune position restaurée ne doit partir vers Lichess au démarrage.');
  assert.deepEqual(errors, []);
  await context.close();
}
