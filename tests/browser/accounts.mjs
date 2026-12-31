// Version compilée et PostgreSQL réels. Seul le fournisseur externe est simulé.
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { Chess } from 'chess.js';
import * as ui from './services.mjs';

await ui.withServices(run);

async function run({ browser, origin, name, db }) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  context.setDefaultTimeout(7500);
  const page = await context.newPage();
  const a = name + '-a', b = name + '-b';
  const password = randomBytes(24).toString('hex');
  const errors = ui.collectErrors(context, name);
  let outage = false;
  const provider = fakeLichess(origin);
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      if (outage && url.pathname.startsWith('/v1/')) return route.abort();
      return route.continue();
    }
    if (url.origin === 'https://lichess.org') return provider.respond(route, url);
    return route.abort();
  });

  const expectPlayer = (username, tab = page) => ui.expectPlayer(tab, username);
  const connect = (username, register) => ui.connect(page, username, password, register);
  async function quit() {
    await page.click('#account-btn');
    await page.click('#sign-out');
    await expectPlayer('Invité');
  }
  const game = () => page.evaluate(() => app.session.toPgn());
  const play = pgn => ui.load(page, pgn);
  const copy = () => ui.copy(page);

  await page.goto(origin);
  await expectPlayer('Invité');
  if (name === 'chromium') {
    await page.setViewportSize({ width: 320, height: 660 });
    await page.click('#account-btn');
    await page.click('#toggle-register');
    await ui.accessible(page, '#account-dlg');
    await page.click('#account-close');
    await page.setViewportSize({ width: 1280, height: 840 });
  }
  await play('1. e4 {Invité} *');
  const guest = await copy();
  await connect(a, true);
  assert.ok(!(await game()).includes('Invité'));
  assert.ok((await context.cookies()).some(c => c.httpOnly && c.sameSite === 'Lax'));
  await play('1. Nf3 {Confidentiel} d5 (1... Nf6) *');
  await page.click('#settings-btn');
  assert.equal(await page.locator('#s-token').count(), 0);
  await page.fill('#s-min', '56');
  await page.click('#s-ok');
  const alice = await copy();
  const fen = new Chess().fen(), key = fen.split(' ').slice(0, 4).join(' ');
  alice.exstats = { 'underpromo#0': { ok: 1, ko: 0, last: 1, lastOk: true } };
  alice.repertoire.w[key] = { fen, mine: { uci: 'e2e4', san: 'e4', note: 'Privée' } };
  alice.srs = { 'w:e2e4': { box: 1, due: 12345 } };
  alice.study = { sans: ['e4'], me: 'w', name: 'Début', depth: 6 };
  await ui.restore(page, alice);
  await expectPlayer(a);
  assert.deepEqual(await copy(), alice);
  assert.ok(await page.evaluate(() => !/Confidentiel|Privée/.test(JSON.stringify(localStorage))));
  const tab = await context.newPage();
  await tab.goto(origin);
  await expectPlayer(a, tab);
  // L’historique ne doit pas rendre le contenu privé après déconnexion.
  await page.goto(origin + '/?autre');
  await expectPlayer(a);
  await quit();
  await page.goBack();
  await expectPlayer('Invité');
  assert.ok(!(await page.content()).includes('Confidentiel'));
  await expectPlayer('Invité', tab);
  assert.ok(!(await tab.content()).includes('Confidentiel'));
  await tab.close();
  assert.deepEqual(await copy(), guest);
  await connect(b, true);
  const fresh = await copy();
  assert.equal(fresh.game, null);
  assert.deepEqual(fresh.exstats, {});
  assert.deepEqual(fresh.srs, {});
  assert.deepEqual(fresh.repertoire.w, {});
  assert.equal(fresh.study, null);
  await page.click('#settings-btn');
  assert.equal(await page.inputValue('#s-min'), '30');
  await page.click('#s-ok');
  await play('1. c4 {Autre} *');
  await quit();
  await connect(a, false);
  assert.deepEqual(await copy(), alice);
  await page.click('#settings-btn');
  assert.equal(await page.inputValue('#s-min'), '56');
  await page.click('#s-ok');

  await page.setViewportSize({ width: 320, height: 660 });
  await page.click('#account-btn');
  assert.ok(await page.locator('#account-dlg').evaluate(d => d.scrollWidth <= d.clientWidth));
  await page.click('#link');
  await page.waitForSelector('#unlink');
  assert.equal(page.url(), origin + '/');
  assert.ok(await provider.clean(page));
  assert.equal(provider.exchanges, 1);
  await page.click('#unlink');
  await page.waitForSelector('#link-status:text("révoquée")');
  assert.equal(provider.revoked, 1);
  await page.click('#account-close');
  await expectPlayer(a);
  await page.goto(provider.callback);
  await page.waitForSelector('#link-status:text("invalide")');
  assert.equal(provider.exchanges, 1);
  await page.click('#link');
  await page.waitForSelector('#unlink');
  provider.reject = true;
  await page.click('#unlink');
  await page.waitForSelector('#link-status:text("non confirmée")');
  assert.equal(provider.revoked, 1);
  await page.click('#account-close');
  await page.reload();
  await expectPlayer(a);
  assert.deepEqual(await copy(), alice);

  outage = true;
  await page.click('#account-btn');
  await page.click('#sign-out');
  await page.waitForSelector('#account-error:text("non confirmée")');
  outage = false;
  await page.click('#sign-out');
  await expectPlayer('Invité');
  outage = true;
  await page.reload();
  await expectPlayer('Invité');
  await page.click('#account-btn');
  await page.waitForSelector('#retry-account');
  await page.click('#account-close');
  assert.deepEqual(await copy(), guest);
  outage = false;
  await page.reload();
  await expectPlayer('Invité');
  await connect(b, false);
  assert.ok((await game()).includes('Autre'));
  await db.query("UPDATE chesslab.sessions SET expires_at = now() - interval '1 minute'");
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expectPlayer('Invité');
  assert.deepEqual(await copy(), guest);
  assert.deepEqual(errors, []);
  await context.close();
}

function fakeLichess(origin) {
  const secret = randomBytes(24).toString('hex');
  let challenge;
  const headers = {
    'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, GET, DELETE, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type',
  };
  return {
    exchanges: 0, revoked: 0, reject: false,
    clean: page => page.evaluate(value => ![document.documentElement.outerHTML, document.cookie, JSON.stringify(localStorage),
      JSON.stringify(sessionStorage), location.href].some(text => text.includes(value)), secret),
    async respond(route, url) {
      const req = route.request();
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (url.pathname === '/oauth') {
        const q = url.searchParams;
        assert.equal(q.get('redirect_uri'), origin + '/');
        assert.equal(q.get('code_challenge_method'), 'S256');
        challenge = q.get('code_challenge');
        this.callback = origin + '/?state=' + q.get('state') + '&code=' + randomBytes(12).toString('hex');
        return route.fulfill({ contentType: 'text/html', body: '<script>location.replace(' + JSON.stringify(this.callback) + ')</script>' });
      }
      if (url.pathname === '/api/token' && req.method() === 'POST') {
        this.exchanges++;
        const params = new URLSearchParams(req.postData());
        assert.ok(createHash('sha256').update(params.get('code_verifier')).digest('base64url') === challenge);
        assert.equal(params.get('redirect_uri'), origin + '/');
        return route.fulfill({ headers, json: { access_token: secret } });
      }
      assert.ok(req.headers().authorization === 'Bearer ' + secret);
      if (url.pathname === '/api/account') return route.fulfill({ headers, json: { username: 'Externe', perfs: {} } });
      if (url.pathname === '/api/token' && req.method() === 'DELETE') {
        if (this.reject) return route.fulfill({ status: 503, headers });
        this.revoked++;
        return route.fulfill({ status: 204, headers });
      }
      return route.abort();
    },
  };
}
