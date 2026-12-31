import test from 'node:test';
import assert from 'node:assert/strict';
import { START_FEN, posKey } from '../src/core.js';
import { GameSession } from '../src/game-session.js';
import { snapshot, readGame, previewBackup } from '../src/backup.js';
import { LocalData } from '../src/local-data.js';

const key = posKey(START_FEN);
const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 23';
function sample() {
  const game = GameSession.fromPgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n{Départ} 23... h6! $1 {fuite} (23... g6 24. Rd8+ (24. Rd7)) 24. Rd7 *`);
  game.select(0, 1);
  game.select(1, 1);
  game.goto(0);
  return {
    format: 'ChessLab', version: 1, game: snapshot(game, 'b'),
    repertoire: {
      w: { [key]: { fen: START_FEN, mine: { uci: 'e2e4', san: 'e4', note: 'Centre' } } },
      b: { [posKey(fen)]: { fen, mine: { san: 'h6', uci: 'h7h6' } } },
    },
    srs: { ['b:' + fen + ':h7h6']: { box: 2, due: 1700000000000 }, 'w:d2d4': { box: 0, due: 0 } },
    study: { startFen: fen, sans: ['h6'], name: 'Position personnalisée', me: 'b', depth: 6 },
    exstats: { 'underpromo#0': { ok: 1, ko: 0, lastOk: true, last: 1700000000000 } },
  };
}

test('T2 · FEN noire, sous-variante, annotations, suite au-delà du curseur et répétition', () => {
  const { game } = sample();
  const restored = readGame(JSON.parse(JSON.stringify(game)));
  assert.equal(restored.idx, 0);
  assert.deepEqual(restored.line.slice(1).map(n => n.san), ['g6', 'Rd7']);
  assert.match(restored.toPgn(), /\{Départ\} 23\.\.\. h6! \$1 \{fuite\}/);
  assert.deepEqual(snapshot(restored, 'b'), game);
  const loop = new GameSession(START_FEN, Array(2).fill(['Nf3', 'Nf6', 'Ng1', 'Ng8']).flat());
  assert.equal(readGame(snapshot(loop, 'w')).status().count, 3);
});

test('S2 · aperçu, notes et échéances, y compris les rappels sans ligne actuelle', () => {
  const data = sample();
  const result = previewBackup(JSON.stringify(data));
  assert.deepEqual(result.data, data);
  assert.deepEqual(result.counts, { moves: 5, comments: 2, positions: 2, lines: 2, notes: 1,
    reminders: 2, orphans: 1, studies: 1, exercises: 1 });
});

test('S2 · un seul champ inconnu, chemin ou compteur invalide empêche la restauration', () => {
  assert.throws(() => previewBackup('{'));
  for (const change of [
    d => d.version++, d => delete d.repertoire, d => d.settings = {}, d => d.game.idx = 10,
    d => d.game.moves[0].uci = 'e2e4', d => d.game.moves[0].parent = 1,
    d => d.game.moves.push(d.game.moves[0]), d => d.game.leaf = 0,
    d => d.repertoire.w[key].mine.san = '<b>', d => d.repertoire.w[key].mine.extra = {},
    d => d.repertoire.w[key].mine.uci = 'e2e5', d => d.repertoire.w[key].fen = fen,
    d => d.srs['w:d2d4'].box = 6, d => d.srs['w:d2d4'].due = -1,
    d => d.srs['w:e2e5'] = { box: 0, due: 1 }, d => d.study.sans = ['e4'],
    d => d.exstats['underpromo#0'].ok = -1,
  ]) {
    const data = sample();
    change(data);
    assert.throws(() => previewBackup(JSON.stringify(data)), String(change));
  }
});

class Storage extends Map {
  getItem(key) { return this.get(key) ?? null; }
  setItem(key, value) {
    if (this.block === key) throw new DOMException('Quota', 'QuotaExceededError');
    this.set(key, value);
  }
  removeItem(key) { this.delete(key); }
}

test('S2 · les autres clés sont hors sauvegarde, restauration identique sans doublon', () => {
  const external = ['cc.settings.v1', 'cc.lichess.account', 'cc.oauth.pending', 'cc.explorer.cache.v1', 'autre'];
  const store = new Storage(external.map(k => [k, 'hors périmètre']));
  const data = sample();
  new LocalData(store).replace(data);
  const reloaded = new LocalData(store);
  assert.deepEqual(JSON.parse(reloaded.exportFile()), data);
  const before = [...store];
  reloaded.replace(data);
  assert.deepEqual([...store], before);
  for (const key of external) assert.equal(store.getItem(key), 'hors périmètre');
});

test('S2 · une panne en milieu de restauration restitue toutes les valeurs précédentes', () => {
  const store = new Storage([['cc.game.v1', JSON.stringify(snapshot(new GameSession(), 'w'))]]);
  const before = [...store];
  const local = new LocalData(store);
  store.block = 'cc.srs.v1';
  assert.throws(() => local.replace(sample()));
  assert.deepEqual([...store], before);
  store.block = null;
  local.replace(sample());
  assert.deepEqual(JSON.parse(new LocalData(store).exportFile()), sample());
});

test('S2 · quota puis nouvelle tentative, secours en mémoire et protection contre un autre onglet', () => {
  const store = new Storage();
  const local = new LocalData(store);
  const other = new LocalData(store);
  store.block = 'cc.game.v1';
  local.save('game', sample().game);
  assert.match(local.warning, /espace|plein/i);
  assert.deepEqual(JSON.parse(local.exportFile()).game, sample().game);
  store.block = null;
  local.retry();
  assert.equal(local.warning, '');
  other.save('game', snapshot(new GameSession(), 'w'));
  assert.match(other.warning, /onglet/);
  assert.throws(() => other.replace(sample()));
  assert.deepEqual(new LocalData(store).data.game, sample().game);
});

test('S2 · une clé illisible reste intacte, les autres données restent disponibles', () => {
  const store = new Storage([['cc.game.v1', '{'], ['cc.repertoire.v1', JSON.stringify(sample().repertoire)]]);
  const local = new LocalData(store);
  assert.match(local.warning, /partie/i);
  assert.deepEqual(local.data.repertoire, sample().repertoire);
  local.save('game', sample().game);
  local.retry();
  assert.equal(store.getItem('cc.game.v1'), '{');
  local.replace(sample());
  assert.equal(new LocalData(store).warning, '');
});

test('S2 · une fermeture entre deux écritures revient au lot précédent au redémarrage', () => {
  const store = new Storage();
  const data = sample();
  new LocalData(store).replace(data);
  const old = store.getItem('cc.game.v1');
  store.delete('cc.exstats.v1');
  store.setItem('cc.restore.v1', JSON.stringify({ game: old, exstats: null, srs: store.getItem('cc.srs.v1') }));
  store.setItem('cc.game.v1', 'null');
  store.setItem('cc.exstats.v1', JSON.stringify(data.exstats));
  const local = new LocalData(store);
  assert.equal(local.warning, '');
  assert.deepEqual(local.data.game, data.game);
  assert.deepEqual(local.data.srs, data.srs);
  assert.equal(store.has('cc.exstats.v1'), false);
  assert.equal(store.has('cc.restore.v1'), false);
});

test('S2 · en cas de quota, le dernier rappel reste lisible et le nouveau reste exportable', () => {
  const data = sample();
  const store = new Storage();
  new LocalData(store).replace(data);
  const local = new LocalData(store);
  store.block = 'cc.srs.v1';
  local.data.srs['w:d2d4'].box = 1;
  local.save('srs', local.data.srs);
  local.save('game', snapshot(new GameSession(), 'w'));
  assert.ok(local.warning);
  assert.equal(JSON.parse(local.exportFile()).srs['w:d2d4'].box, 1);
  assert.equal(new LocalData(store).data.srs['w:d2d4'].box, 0);
  store.block = null;
  local.retry();
  assert.equal(new LocalData(store).data.srs['w:d2d4'].box, 1);
});

test('S2 · le cache de l’explorateur cède sa place au travail du joueur', () => {
  const store = new Map([['cc.explorer.cache.v1', 'x'.repeat(900)]]);
  const size = () => [...store.values()].reduce((sum, v) => sum + v.length, 0);
  const data = new LocalData({
    getItem: k => store.get(k) ?? null, removeItem: k => store.delete(k),
    setItem(k, v) {
      if (size() - (store.get(k)?.length ?? 0) + v.length > 1000) throw new DOMException('Quota', 'QuotaExceededError');
      store.set(k, v);
    },
  });
  data.save('study', { name: 'n'.repeat(300), sans: ['e4'], me: 'w', depth: 6 });
  assert.equal(data.pending.size, 0);
  assert.equal(store.has('cc.explorer.cache.v1'), false);
  assert.equal(JSON.parse(store.get('cc.study.v1')).sans[0], 'e4');
  data.save('study', { name: 'n'.repeat(3000), sans: ['e4'], me: 'w', depth: 6 });
  assert.equal(data.pending.size, 1, 'Sans place possible, la modification reste signalée.');
});

test('S2 · un refus de lecture permet de travailler en mémoire sans écraser les données', () => {
  const store = new Storage();
  store.getItem = () => { throw new DOMException('Refus', 'SecurityError'); };
  const local = new LocalData(store);
  local.save('game', sample().game);
  assert.match(local.warning, /inaccessible/);
  assert.deepEqual(JSON.parse(local.exportFile()).game, sample().game);
  assert.throws(() => local.replace(sample()));
  assert.equal(store.size, 0);
});

test('T2 · une partie relue applique encore la limite de taille sans ajout partiel', () => {
  const restored = readGame(sample().game);
  assert.equal(restored.nodeCount, 5);
  const initial = new GameSession();
  const imported = GameSession.fromPgn('1. e4 (1. d4) *');
  assert.equal(imported.nodeCount, 2);
  initial.nodeCount = 9999;
  assert.throws(() => initial.visit(['e4', 'e5']), /trop/);
  assert.equal(initial.root.children.length, 0);
  initial.play('e4');
  initial.goto(0);
  assert.throws(() => initial.play('d4'), /trop/);
  initial.play('e4');
  assert.equal(initial.nodeCount, 10000);
});

test('S2 · la restauration distingue les deux chemins vers la même position', () => {
  const g = GameSession.fromPgn('1. Nf3 d5 (1... Nf6 2. g3 d5 3. Bg2) 2. g3 Nf6 3. Bg2 *');
  g.select(1, 1);
  g.goto(4);
  const expected = g.history();
  const data = sample();
  data.game = snapshot(g, 'w');
  const storage = new Storage();
  new LocalData(storage).replace(data);
  const result = new LocalData(storage);
  assert.deepEqual(result.session.history(), expected);
  assert.equal(result.session.toPgn(), g.toPgn());
  assert.equal(result.session.line.at(-1).san, 'Bg2');
  result.session.select(1, 0);
  assert.equal(result.session.line.at(-1).san, 'Bg2');
});
