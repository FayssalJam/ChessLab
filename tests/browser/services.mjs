// Version compilée, API et PostgreSQL réels, pour les parcours avec compte.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { createApi } from '../../server/src/api.ts';
import { openDatabase, ready } from '../../server/src/database.ts';
import { migrate } from '../../server/src/schema.ts';
import { temporaryCluster } from '../../server/tests/cluster.mjs';

export const require = createRequire(import.meta.url);

export async function withServices(run) {
  const playwright = require('playwright');
  const cleanup = [];
  const cluster = temporaryCluster({ after: fn => cleanup.push(fn) });
  const db = openDatabase(cluster.env);
  cleanup.push(() => db.end());
  try {
    await migrate(db, 'up');
    const options = { db, origin: 'http://127.0.0.1' };
    const api = createApi(() => ready(db), options);
    api.listen(0, '127.0.0.1');
    await once(api, 'listening');
    cleanup.push(() => new Promise(resolve => { api.close(resolve); api.closeAllConnections(); }));
    process.env.CHESSLAB_API_PORT = String(api.address().port);
    const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
    cleanup.push(() => server.httpServer.close());
    const origin = options.origin = 'http://127.0.0.1:' + server.httpServer.address().port;
    for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) {
      const browser = await playwright[name].launch({ timeout: 15000 });
      try {
        console.log(name, browser.version());
        console.time(name);
        await run({ browser, origin, name, db, cluster });
        console.timeEnd(name);
      } finally { await browser.close(); }
    }
  } finally { for (const close of cleanup.reverse()) await close(); }
}

// Erreurs de page. WebKit consigne aussi une requête externe coupée par un
// rechargement, même si l'application en capte l'échec. L'explorateur est ici bloqué.
export function collectErrors(context, name) {
  const errors = [];
  context.on('weberror', err => {
    const { message } = err.error();
    if (name === 'webkit' && /^\/+explorer\.lichess\.org\/.* due to access control checks\.$/.test(message)) return;
    errors.push(message);
  });
  return errors;
}

export async function expectPlayer(page, username) {
  await page.waitForFunction(user => window.app && !document.body.inert &&
    document.querySelector('#account-btn').textContent === 'Compte · ' + user, username);
}

// Au clavier. En bas de page, un panneau de droite qui change de hauteur déplace la
// colonne du plateau et peut faire manquer un clic.
export const press = (page, selector) => page.press(selector, 'Enter');

export async function connect(page, username, password, register) {
  await press(page, '#account-btn');
  if (register) await page.click('#toggle-register');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('#chesslab-auth button[type=submit]');
  await expectPlayer(page, username);
}
export async function load(page, pgn) {
  await press(page, '#load-btn');
  await page.fill('#load-txt', pgn);
  await page.click('#load-ok');
}
export async function copy(page) {
  await press(page, '#backup-btn');
  const [file] = await Promise.all([page.waitForEvent('download'), press(page, '#backup-export')]);
  const raw = await readFile(await file.path(), 'utf8');
  await page.click('#backup-cancel');
  return JSON.parse(raw);
}
export async function restore(page, data) {
  await press(page, '#backup-btn');
  await page.setInputFiles('#backup-file', { name: 'copie.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
  await page.waitForSelector('#backup-restore:visible');
  await Promise.all([page.waitForEvent('load'), page.click('#backup-restore')]);
}
export async function accessible(page, selector) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const found = await page.evaluate(async s => (await axe.run(s)).violations.map(v => `${v.id} · ${v.nodes[0].html}`), selector);
  assert.deepEqual(found, []);
  assert.ok(await page.locator(selector).evaluate(d => d.scrollWidth <= d.clientWidth), selector + ' déborde');
}

/* --- Appareils et synchronisation --- */

// Un contexte isolé représente un appareil. `outage` coupe l'API, `lose` laisse le
// serveur traiter une requête puis perd sa réponse.
export async function device({ browser, origin, name }, outage = false) {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  context.setDefaultTimeout(7500);
  const self = { context, sent: [], errors: collectErrors(context, name), outage, lose: false };
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith('/v1/')) return route.continue();
    if (self.outage) return route.abort();
    self.sent.push(`${route.request().method()} ${url.pathname}`);
    if (self.lose && url.pathname === '/v1/sync') {
      self.lose = false;
      await route.fetch();
      return route.abort();
    }
    return route.continue();
  });
  self.page = await context.newPage();
  await self.page.goto(origin);
  await expectPlayer(self.page, 'Invité');
  return self;
}
export const position = page => page.evaluate(() =>
  [app.idx, app.line.map(n => n.san ?? ''), app.board.orientationColor, app.session.toPgn()]);
export const status = (page, text) =>
  page.waitForFunction(t => document.querySelector('#sync-bar').textContent.includes(t), text);
export const settled = page =>
  page.waitForFunction(() => document.querySelector('#sync-status').textContent === 'Synchronisé');
export const wake = (page, event) => page.evaluate(e => window.dispatchEvent(new Event(e)), event);
export const reloadBy = (page, selector) => Promise.all([page.waitForEvent('load'), press(page, selector)]);
export async function library(page) {
  await press(page, '#library-btn');
  await page.waitForFunction(() => document.querySelector('#library-list')?.children.length ||
    document.querySelector('#library-empty:not([hidden])'));
  const items = await page.locator('#library-list li b').allTextContents();
  await page.click('#library-close');
  return items;
}
export async function play(page, san) {
  await page.fill('#move-input', san);
  await page.press('#move-input', 'Enter');
}
