// Exécuter après le build avec Playwright installé à part (docs/TESTING_STRATEGY.md).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { Chess } from 'chess.js';

const require = createRequire(import.meta.url);
const playwright = require('playwright');
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const promotion = '1r5k/P7/8/8/8/8/8/7K w - - 0 1';

try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
    const browser = await playwright[name].launch({ timeout: 15000 });
    console.log(name, browser.version());
    try {
      console.time(name);
      await run(browser);
      console.timeEnd(name);
    } finally { await browser.close(); }
  }
} finally { server.httpServer.close(); }

async function run(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(4000);
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  // Une ligne synthétique dans le stockage éphémère, sans requête Lichess.
  const sample = new Chess();
  const rep = {};
  for (const san of ['e4', 'e5', 'Nf3']) {
    const fen = sample.fen(), key = fen.split(' ').slice(0, 4).join(' ');
    const move = sample.move(san);
    const choice = { san, uci: move.lan };
    rep[key] = move.color === 'w' ? { fen, mine: choice } : { fen, replies: [{ ...choice, share: 1 }] };
  }
  await page.addInitScript(rep => localStorage.setItem('cc.repertoire.v1', JSON.stringify({ w: rep, b: {} })), rep);
  await page.goto(origin);
  await page.waitForSelector('#board cg-board');
  await page.click('[data-tab="lessons"]');
  const load = fen => page.evaluate(fen => window.app.load(fen), fen);
  const position = () => page.evaluate(() => [app.fen(), app.idx, app.session.toPgn()]);
  const key = k => page.keyboard.press(k);

  // Viser des pixels du damier, indépendamment du nom des cases accessibles.
  async function point(square) {
    const rect = await page.locator('#board cg-board').boundingBox();
    const white = await page.evaluate(() => app.board.orientationColor === 'w');
    const file = square.charCodeAt(0) - 97, row = 8 - Number(square[1]);
    return [rect.x + rect.width * ((white ? file : 7 - file) + .5) / 8,
      rect.y + rect.height * ((white ? row : 7 - row) + .5) / 8];
  }
  async function click(square) { await page.mouse.click(...await point(square)); }

  await load(promotion);
  const before = await position();
  await click('a7');
  await click('b8');
  await page.waitForSelector('#promo-dlg[open]');
  await key('Escape');
  await page.waitForSelector('#promo-dlg', { state: 'hidden' });
  assert.deepEqual(await position(), before, 'Échap ne doit ni promouvoir ni créer de variante');
  assert.equal(await page.evaluate(() => app.board.cg.getFen()), promotion.split(' ')[0]);

  const input = page.locator('#move-input');
  const grid = page.getByRole('grid', { name: /Échiquier/ });
  const square = sq => grid.locator('[data-square="' + sq + '"]');
  const status = () => page.textContent('#board-status');
  const focus = () => page.evaluate(() => document.activeElement.dataset.square || document.activeElement.id);
  const waitPly = n => page.waitForFunction(n => app.idx === n, n);
  const start = new Chess().fen();
  const castle = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  const ep = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2';
  const blocked = '4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1';
  const enter = async text => { await input.fill(text); await key('Enter'); };

  await load(start);
  assert.equal(await grid.getByRole('gridcell').count(), 64);
  assert.equal(await grid.locator('[tabindex="0"]').count(), 1);
  assert.equal(await page.evaluate(() => app.board.cg.state.animation.enabled), false);
  await click('e2');
  await key('Escape');
  assert.equal(await grid.locator('[aria-pressed=true]').count(), 0);
  await click('e2');
  await key('ArrowUp');
  await key('ArrowUp');
  await key('Enter');
  await waitPly(1);
  assert.equal(await focus(), 'e4');
  await load(start);
  await square('e2').focus();
  await key('Space');
  assert.match(await square('e4').getAttribute('aria-label'), /vide, destination possible/);
  await key('Escape');
  assert.equal(await grid.locator('[aria-pressed=true]').count(), 0);
  await key('Tab');
  assert.equal(await focus(), 'move-input');
  await key('Shift+Tab');
  assert.equal(await focus(), 'e2');
  await key('f');
  assert.equal(await focus(), 'e2');
  await key('ArrowLeft');
  assert.equal(await focus(), 'f2');
  await key('f');
  await page.click('#board-help');
  await key('f');
  await key('ArrowLeft');
  await key('Escape');
  assert.equal(await focus(), 'board-help');
  assert.equal(await page.evaluate(() => app.board.orientationColor), 'w');

  async function gesture(mode, from, to, white) {
    if (mode === 'keys') {
      await square(from).focus();
      await key('Enter');
      const dx = (to.charCodeAt(0) - from.charCodeAt(0)) * (white ? 1 : -1);
      const dy = (to[1] - from[1]) * (white ? 1 : -1);
      for (let i = 0; i < Math.abs(dx); i++) await key(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      for (let i = 0; i < Math.abs(dy); i++) await key(dy > 0 ? 'ArrowUp' : 'ArrowDown');
      assert.equal(await focus(), to);
      await key('Space');
    } else if (mode === 'drag') {
      await page.mouse.move(...await point(from));
      await page.mouse.down();
      await page.mouse.move(...await point(to), { steps: 6 });
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await page.mouse.up();
    } else if (mode === 'tap') {
      for (const sq of [from, to]) await page.touchscreen.tap(...await point(sq));
    } else {
      await click(from);
      await click(to);
    }
  }

  for (const white of [true, false]) {
    if (!white) await page.click('#flip');
    assert.equal(await grid.locator('button').first().getAttribute('data-square'), white ? 'a8' : 'h1');
    for (const mode of ['click', 'drag', 'keys', 'tap']) {
      const mobile = mode === 'tap';
      await page.setViewportSize(mobile ? { width: white ? 390 : 320, height: 844 } : { width: 1280, height: 900 });
      await page.locator('#board').scrollIntoViewIfNeeded();
      for (const [fen, uci] of [[start, 'e2e4'], [castle, 'e1g1'], [castle.replace(' w ', ' b '), 'e8c8'],
        [ep, 'e5d6'], [promotion, 'a7b8n'], ['7k/8/8/8/8/8/p7/1R5K b - - 0 1', 'a2a1r']]) {
        await load(fen);
        await gesture(mode, uci.slice(0, 2), uci.slice(2, 4), white);
        if (uci[4]) {
          await page.waitForSelector('#promo-dlg[open]');
          assert.equal(await page.locator('#promo-dlg button[data-p]').count(), 4);
          const btn = page.locator('#promo-dlg [data-p="' + uci[4] + '"]');
          if (mode === 'keys') {
            for (let i = 0; i < 'qrbn'.indexOf(uci[4]); i++) await key('Tab');
            assert.equal(await page.evaluate(() => document.activeElement.dataset.p), uci[4]);
            await key('Enter');
          } else if (mobile) await btn.tap();
          else await btn.click();
        }
        await waitPly(1);
        const expected = new Chess(fen).move(uci).after;
        assert.equal((await position())[0], expected, mode + ' ' + uci);
        assert.equal(await page.evaluate(() => app.board.cg.getFen()), expected.split(' ')[0]);
        if (mode === 'keys') assert.equal(await focus(), uci.slice(2, 4));
        if (uci[4]) assert.match(await status(), /Promotion en (cavalier|tour)/);
      }
      await load(blocked);
      const unchanged = await position();
      await gesture(mode, 'e1', 'g1', white);
      assert.deepEqual(await position(), unchanged);
      assert.equal(await page.evaluate(() => app.board.cg.getFen()), blocked.split(' ')[0]);
    }
  }

  await load(start);
  await page.mouse.move(...await point('d4'));
  await page.mouse.down({ button: 'right' });
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await page.mouse.up({ button: 'right' });
  await page.waitForFunction(() => app.board.cg.state.drawable.shapes.some(s => s.orig === 'd4'));
  assert.equal((await position())[1], 0);
  await enter('e2e5');
  assert.equal(await input.getAttribute('aria-invalid'), 'true');
  await enter('e4');
  await enter('e7e5');
  await enter('Nf3');
  await waitPly(3);
  await key('ArrowLeft');
  assert.equal((await position())[1], 3);
  await page.click('#nav-prev');
  await key('ArrowLeft');
  await waitPly(1);
  await enter('c5');
  assert.match((await position())[2], /e5.*c5/);

  await load(promotion);
  await enter('a7a8');
  await page.click('#promo-cancel');
  assert.deepEqual(await position(), before);
  assert.equal(await focus(), 'move-input');
  await enter('axb8');
  const staleButton = await page.locator('#promo-dlg [data-p=q]').elementHandle();
  await load(start);
  await staleButton.evaluate(b => b.click());
  assert.equal((await position())[0], start);
  assert.equal(await page.locator('#promo-dlg').isVisible(), false);
  await page.evaluate(() => app.load(undefined, Array(4).fill(['Nf3', 'Nf6', 'Ng1', 'Ng8']).flat()));
  assert.match(await status(), /répétition quintuple/);
  assert.equal(await input.isEditable(), false);
  await page.evaluate(() => app.load(undefined, ['f3', 'e5', 'g4', 'Qh4#']));
  assert.match(await status(), /Échec et mat/);
  assert.equal(await grid.getAttribute('aria-readonly'), 'true');
  assert.equal(await input.isEditable(), false);
  await load('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.match(await status(), /pat/);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole('button', { name: /intermédiaires et sous-promotion/ }).press('Enter');
  await page.locator('.ex-btn').press('Enter');
  await enter('exf2+');
  assert.equal(await input.isEditable(), false);
  assert.equal(await page.isDisabled('#nav-prev'), true);
  await page.waitForFunction(() => app.session.current.san === 'Ke2');
  await enter('f2g1');
  await key('Escape');
  assert.equal(await page.evaluate(() => localStorage.getItem('cc.exstats.v1')), null);
  await enter('fxg1=N+');
  assert.match(await page.textContent('#ls-status'), /Réussi/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage['cc.exstats.v1'])['underpromo#0'].ok), 1);

  await page.click('[data-tab=repertoire]');
  await page.click('#rp-drill');
  await enter('e4');
  assert.equal(await input.isEditable(), false);
  await waitPly(2);
  assert.equal(await page.evaluate(() => localStorage.getItem('cc.srs.v1')), null);
  await gesture('keys', 'g1', 'f3', true);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage['cc.srs.v1'])['w:e2e4 e7e5 g1f3'].box), 1);

  await page.click('[data-tab=training]');
  await page.click('#reset');
  await page.click('#tr-gstart');
  await enter('e2e4');
  assert.equal(await input.isEditable(), false);
  await waitPly(2);
  assert.equal(await input.isEditable(), true);
  await page.click('#tr-gstop');
  await page.click('[data-tab=analysis]');
  assert.equal(await grid.getAttribute('aria-readonly'), 'false');
  if (browser.browserType().name() === 'chromium') {
    await load(start);
    await checkAccessibility(page);
    await load(start);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#board').scrollIntoViewIfNeeded();
    const cdp = await page.context().newCDPSession(page);
    async function touch(type, sq) {
      const [x, y] = await point(sq);
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    }
    await touch('touchStart', 'e2');
    await touch('touchMove', 'e4');
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await touch('touchEnd', 'e4');
    await waitPly(1);
    assert.equal((await position())[0], new Chess().move('e4').after);
  }
  assert.deepEqual(errors, []);
}

async function checkAccessibility(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => (await axe.run('.board-col')).violations.map(v => v.id));
  assert.deepEqual(violations, []);
  const source = readFileSync(require.resolve('@guidepup/virtual-screen-reader/browser.js'), 'utf8');
  const log = await page.evaluate(async code => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const { virtual } = await import(url);
    URL.revokeObjectURL(url);
    await virtual.start({ container: document.querySelector('.board-col') });
    for (const [direction, button] of [['next', 'button, e2, pion blanc'], ['previous', 'button, e4, vide, destination possible']]) {
      for (let i = 0; i < 300 && !(await virtual.lastSpokenPhrase()).includes(button); i++) await virtual[direction]();
      if (!(await virtual.lastSpokenPhrase()).includes(button)) throw Error('Case inaccessible : ' + button);
      await virtual.act();
    }
    const log = await virtual.spokenPhraseLog();
    await virtual.stop();
    return log;
  }, source);
  assert.ok(log.includes('polite: e2 sélectionnée'));
  assert.ok(log.some(line => /polite: e2 .* e4 · Noirs au trait/.test(line)));
  assert.equal(await page.evaluate(() => app.session.current.san), 'e4');

  await page.emulateMedia({ forcedColors: 'active' });
  await page.locator('[data-square=e7]').focus();
  await page.keyboard.press('ArrowDown');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.equal(outline, 'solid');
  await page.emulateMedia({ forcedColors: 'none' });
}
