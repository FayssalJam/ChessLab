// Onglet « Ouvertures » avec un explorateur Lichess simulé. Exécuter après le build.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { accessible, collectErrors, press, require } from './services.mjs';

const playwright = require('playwright');
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Authorization' };
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const board = fen => fen.split(' ').slice(0, 2).join(' ');
const stat = (san, n) => ({ san, uci: 'xxxx', white: n / 2, draws: 0, black: n / 2, averageRating: 1500 });
const relevé = moves => ({ white: 5000, draws: 0, black: 5000, opening: null, moves });
// Chiffres synthétiques de frontière, sans rapport avec Lichess.
const samples = {
  [board(START)]: relevé([stat('e4', 6000), stat('d4', 3000)]),
  [board(E4)]: relevé(['e5', 'c5', 'e6', 'c6', 'd5', 'd6', 'Nf6', 'Nc6', 'g6', 'b6', 'a6', 'h6', 'f5', 'f6', 'g5'].map((san, i) => stat(san, 1200 - i * 80))),
};

async function open(browser, name, answer) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale: 'fr-FR' });
  context.setDefaultTimeout(6000);
  const page = await context.newPage();
  const self = { page, context, answer, asked: [], errors: collectErrors(context, name) };
  await page.clock.install({ time: new Date('2026-12-31T12:00:00Z') });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return url.pathname.startsWith('/v1/') ? route.abort() : route.continue();
    if (url.origin === 'https://lichess.org' && self.link) return self.link(route, url);
    if (url.origin !== 'https://explorer.lichess.org') return route.abort();
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const fen = url.searchParams.get('fen');
    self.asked.push(board(fen));
    const reply = await self.answer(board(fen), route.request().headers().authorization);
    if (reply === 'coupure') return route.abort();
    if (typeof reply === 'number') return route.fulfill({ status: reply, headers, body: '' });
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(reply) });
  });
  await page.goto(origin);
  await page.waitForFunction(() => window.app && document.querySelector('#panel-explorer.active .xp-now'));
  return self;
}
const play = async (page, san) => { await page.fill('#move-input', san); await page.press('#move-input', 'Enter'); };
const legal = page => page.locator('#xp-now .legal button').evaluateAll(all => all.map(b => [b.dataset.san, b.querySelector('span')?.textContent ?? '']));
const says = (page, text) => page.waitForFunction(t => document.querySelector('#xp-source').textContent.includes(t), text);
const shows = (page, text) => page.waitForFunction(t => document.querySelector('#xp-now').textContent.includes(t), text);
const arrows = page => page.locator('#board cg-container svg.cg-shapes g > g, #board .cg-shapes line').count();
// La file espace les demandes. L'horloge de la page est simulée, il faut l'avancer.
async function until(page, promise) {
  let done = false;
  promise.then(() => { done = true; }, () => { done = true; });
  for (let i = 0; i < 200 && !done; i++) {
    await page.clock.runFor(300);
    await new Promise(resolve => setTimeout(resolve, 15));
  }
  return promise;
}

async function run(browser, name) {
  const step = text => console.log('  ·', text);

  // Sans réseau. Les 20 réponses à 1. e4 restent là, se jouent et n'affichent aucun chiffre.
  let s = await open(browser, name, () => 'coupure');
  let { page } = s;
  await until(page, says(page, 'Lichess ne répond pas'));
  await play(page, 'e4');
  await until(page, shows(page, 'Après 1. e4'));
  let moves = await legal(page);
  assert.equal(moves.length, 20);
  assert.ok(moves.every(([, info]) => info === ''));
  assert.equal(await page.locator('#xp-now .legal[open]').count(), 1);
  assert.equal(await page.locator('#xp-now .bubble').count(), 0);
  if (name === 'chromium') {
    await accessible(page, '#xp-now');
    await accessible(page, '#xp-source');
  }
  await page.setViewportSize({ width: 320, height: 720 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.ok(await page.locator('.legal button').evaluateAll(all => all.every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.left >= 0 && r.right <= innerWidth; })));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('.legal [data-san=Nf6]').press('Enter');
  await until(page, shows(page, 'Après 1... ♞f6'));
  assert.deepEqual(await page.evaluate(() => app.line.map(n => n.san)), [null, 'e4', 'Nf6'].map((x, i) => i ? x : undefined));
  await page.evaluate(() => app.load('1r5k/P7/8/8/8/8/8/7K w - - 0 1'));
  await until(page, shows(page, 'Position personnalisée'));
  assert.equal((await legal(page)).filter(([san]) => /^(a8|axb8)=/.test(san)).length, 8);
  await page.evaluate(() => app.load('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'));
  await until(page, shows(page, 'Partie terminée'));
  // Le réseau revient. La lecture reprend seule.
  await page.evaluate(() => app.load(new URLSearchParams('f=rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').get('f')));
  s.answer = fen => samples[fen] ?? relevé([]);
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await until(page, page.waitForSelector('.bubble[data-san=e4]'));
  assert.deepEqual(s.errors, []);
  await s.context.close();
  step('hors ligne, 20 réponses, promotions, fin de partie et retour du réseau');

  // Source partielle, puis position sans aucune partie.
  s = await open(browser, name, fen => samples[fen] ?? { white: 0, draws: 0, black: 0, moves: [] });
  ({ page } = s);
  await play(page, 'e4');
  await until(page, page.waitForSelector('.bubble[data-san=e5]'));
  await page.click('.legal summary');
  moves = await legal(page);
  assert.equal(moves.length, 20);
  assert.deepEqual(moves.filter(([, info]) => info === 'non communiqué').map(([san]) => san).sort(), ['Na6', 'Nh6', 'a5', 'b5', 'h5']);
  assert.ok(!moves.some(([, info]) => info.startsWith('0 ')));
  assert.match(await page.textContent('.legal'), /15 sur 20/);
  assert.match(await page.textContent('#xp-source'), /relevé du 31 déc\. 2026/);
  await play(page, 'h5');
  await until(page, shows(page, 'Aucune partie dans ce filtre'));
  assert.equal(await page.locator('#xp-source.attention').count(), 0, 'Zéro partie n’est pas une panne.');
  // La liste repliée ou ouverte par le joueur le reste.
  assert.equal(await page.locator('.legal[open]').count(), 1);
  await s.context.close();
  step('coups non communiqués et position sans partie');

  // Accès refusé, liaison demandée, sans insister à chaque coup.
  for (const [status, text, action] of [[401, 'demande une liaison', 'Lier Lichess'], [403, 'refuse l’accès', 'Réessayer'], [503, 'panne (erreur 503)', 'Réessayer']]) {
    s = await open(browser, name, () => status);
    ({ page } = s);
    await until(page, says(page, text));
    const before = s.asked.length;
    assert.equal(before, 1);
    await play(page, 'e4');
    await until(page, shows(page, 'Après 1. e4'));
    assert.equal((await legal(page)).length, 20);
    await page.clock.runFor(3000);
    assert.equal(s.asked.length, before, String(status));
    assert.equal(await page.textContent('#xp-source button'), action);
    if (status === 401) {
      await page.click('#xp-source button');
      await page.waitForSelector('#account-dlg[open]');
      await page.keyboard.press('Escape');
      await page.click('[data-v=levels]');
      await page.waitForFunction(() => document.querySelectorAll('.lv-table td').length === 9);
      assert.equal(await page.locator('.lv-wait').count(), 0, 'Aucune attente sans fin.');
    } else {
      s.answer = fen => samples[fen] ?? relevé([]);
      await page.click('#xp-source button');
      await until(page, page.waitForSelector('.bubble[data-san=e5]'));
      assert.equal(await page.locator('#xp-source.attention').count(), 0);
    }
    await s.context.close();
  }
  step('401, 403 et 503, action proposée et aucune insistance');

  // Liaison réussie. Le refus reçu sans jeton, avant ou après elle, ne bloque plus rien.
  for (const late of [false, true]) {
    const waiting = [];
    let linked = false;
    s = await open(browser, name, async (fen, token) => {
      if (token) return samples[fen] ?? relevé([]);
      if (late && linked) await new Promise(resolve => waiting.push(resolve));
      return 401;
    });
    ({ page } = s);
    const refused = s;
    s.link = async (route, url) => {
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (url.pathname === '/oauth') {
        linked = true;
        const back = url.searchParams.get('redirect_uri') + '?code=essai&state=' + url.searchParams.get('state');
        return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(back)})</script>` });
      }
      if (url.pathname === '/api/account') return route.fulfill({ headers, json: { username: 'Externe', perfs: {} } });
      const before = refused.asked.length;
      // Le jeton n'arrive qu'après la première demande de l'explorateur.
      for (let i = 0; i < 200 && refused.asked.length === before && !waiting.length; i++) await new Promise(resolve => setTimeout(resolve, 10));
      if (!late) await new Promise(resolve => setTimeout(resolve, 200));
      return route.fulfill({ headers, json: { access_token: 'jeton-d-essai' } });
    };
    await until(page, says(page, 'demande une liaison'));
    await page.click('#xp-source button');
    await page.click('#link');
    await page.waitForFunction(() => document.querySelector('#account-dlg[open]')?.textContent.includes('Lichess est lié'));
    waiting.forEach(resolve => resolve());
    await until(page, page.waitForSelector('.bubble[data-san=e4]'));
    assert.equal(await page.locator('#xp-source.attention').count(), 0);
    assert.deepEqual(s.errors.filter(e => !/401/.test(e)), []);
    await s.context.close();
  }
  step('liaison réussie pendant le premier chargement');

  // 429. Une minute sans requête, puis une reprise automatique.
  s = await open(browser, name, () => 429);
  ({ page } = s);
  await until(page, says(page, 'Lichess demande une pause. Reprise à'));
  s.answer = fen => samples[fen] ?? relevé([]);
  await play(page, 'e4');
  await page.clock.runFor(50000);
  assert.equal(s.asked.length, 1);
  assert.equal(await page.locator('#xp-source button').isVisible(), false);
  await until(page, page.waitForSelector('.bubble[data-san=e5]'));
  await s.context.close();
  step('429, pause respectée puis reprise');

  // Relevé de la veille, actualisation en échec, puis rechargement hors ligne.
  s = await open(browser, name, fen => samples[fen] ?? relevé([]));
  ({ page } = s);
  await play(page, 'e4');
  await until(page, page.waitForSelector('.bubble[data-san=e5]'));
  await page.clock.runFor(20000);
  s.answer = () => 'coupure';
  await page.clock.setSystemTime(new Date('2027-01-02T12:00:00Z'));
  await press(page, '#nav-prev');
  await press(page, '#nav-next');
  await until(page, says(page, 'Lichess ne répond pas'));
  assert.match(await page.textContent('#xp-source'), /relevé du 31 déc\. 2026/);
  assert.equal(await page.locator('.bubble[data-san=e5]').count(), 1);
  await s.context.close();
  step('relevé ancien, daté et conservé');

  // Réponse tardive après navigation, puis après changement d'onglet.
  let release;
  const late = async () => {
    for (let i = 0; i < 100 && !release; i++) { await page.clock.runFor(100); await new Promise(r => setTimeout(r, 10)); }
    assert.ok(release, 'Une demande est en cours.');
  };
  s = await open(browser, name, fen => samples[fen] ?? relevé([]));
  ({ page } = s);
  await until(page, page.waitForSelector('.bubble[data-san=e4]'));
  await page.clock.runFor(20000);
  assert.ok(await arrows(page) > 0, 'Témoin, les flèches existent dans l’onglet.');
  s.answer = () => new Promise(resolve => { release = () => resolve(relevé([stat('h6', 9000)])); });
  await play(page, 'a3');
  await late();
  await press(page, '#nav-prev');
  s.answer = fen => samples[fen] ?? relevé([]);
  release();
  await page.clock.runFor(20000);
  await shows(page, 'Position de départ');
  assert.equal(await page.locator('.bubble[data-san=h6]').count(), 0);
  release = null;
  s.answer = () => new Promise(resolve => { release = () => resolve(relevé([stat('Nf3', 5000), stat('d4', 5000)])); });
  await play(page, 'h3');
  await play(page, 'a6');
  await late();
  await page.click('[data-tab=lessons]');
  const before = s.asked.length;
  release();
  await page.clock.runFor(5000);
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(await arrows(page), 0, 'Aucune flèche ne s’invite dans un autre onglet.');
  assert.equal(s.asked.length, before, 'Le chargement de fond s’arrête.');
  assert.deepEqual(s.errors, []);
  await s.context.close();
  step('réponses tardives ignorées');

  // Étude interrompue par une panne, puis reprise sans fausse fin de théorie.
  let budget = 3;
  s = await open(browser, name, fen => budget-- > 0 ? samples[fen] ?? relevé([stat('Nf3', 5000), stat('d4', 5000)]) : 503);
  ({ page } = s);
  await page.click('[data-tab=lessons]');
  budget = 3;
  await page.evaluate(() => { app.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ['e4']); });
  await page.click('[data-tab=explorer]');
  await page.click('[data-v=study]');
  await page.selectOption('#st-pick', 'here');
  await until(page, page.waitForSelector('#st-body [role=alert]'));
  assert.doesNotMatch(await page.textContent('#st-body'), /fin de la théorie|Fin de la théorie|analyse…|Pas assez de parties/);
  budget = Infinity;
  await page.click('[data-v=tree]');
  await page.click('[data-v=study]');
  await page.click('#xp-source button').catch(() => {});
  await until(page, page.waitForSelector('#st-body .st-tree .st-me'));
  await until(page, page.waitForFunction(() => !document.querySelector('.st-progress')));
  assert.equal(await page.locator('#st-body [role=alert]').count(), 0);
  assert.match(await page.textContent('#st-body'), /relevé le plus ancien du/);
  assert.deepEqual(s.errors, []);
  await s.context.close();
  step('étude interrompue puis reprise');
}

try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
    const browser = await playwright[name].launch({ timeout: 15000 });
    console.log(name, browser.version());
    try {
      console.time(name);
      await run(browser, name);
      console.timeEnd(name);
    } finally { await browser.close(); }
  }
} finally { server.httpServer.close(); }
