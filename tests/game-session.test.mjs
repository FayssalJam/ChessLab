import test from 'node:test';
import assert from 'node:assert/strict';
import { GameSession } from '../src/game-session.js';
import { START_FEN } from '../src/core.js';

const lineA = 'Nf3 d5 g3 Nf6 Bg2'.split(' ');
const lineB = 'Nf3 Nf6 g3 d5 Bg2'.split(' ');
const pgn = '1. Nf3 d5 (1... Nf6 2. g3 d5 3. Bg2) 2. g3 Nf6 3. Bg2 *';

test('A1 · bifurquer, revenir et exporter les deux occurrences sans écraser la principale', () => {
  const game = new GameSession(START_FEN, lineA);
  game.goto(1);
  for (const san of lineB.slice(1)) game.play(san);
  assert.deepEqual(game.line.slice(1).map(n => n.san), lineB);
  assert.equal(game.line[1].children.length, 2);
  game.select(1, 0);
  assert.equal(game.idx, 2);
  assert.deepEqual(game.line.slice(1).map(n => n.san), lineA);
  game.visit(lineB);
  game.visit(lineA);
  assert.equal(game.line[1].children.length, 2);
  const loaded = GameSession.fromPgn(game.toPgn());
  assert.equal(loaded.toPgn(), GameSession.fromPgn(pgn).toPgn());
  loaded.select(1, 1);
  assert.deepEqual(loaded.line.slice(1).map(n => n.san), lineB);
});

test('A3 · historique complet, retour arrière, changement de branche et FEN isolé', () => {
  const game = new GameSession();
  const loop = 'Nf3 Nf6 Ng1 Ng8'.split(' ');
  for (const m of [...loop, ...loop]) game.play(m);
  assert.equal(game.position().isThreefoldRepetition(), true);
  assert.equal(new GameSession(game.current.fen).position().isThreefoldRepetition(), false);
  assert.equal(game.status().claimable, true);
  game.goto(7);
  assert.equal(game.status().claimable, false);
  game.play('d5');
  assert.equal(game.position().isThreefoldRepetition(), false);
  game.select(7, 0);
  for (const m of [...loop, ...loop]) game.play(m);
  assert.equal(game.status().over, true);
  assert.equal(game.status().count, 5);
  assert.throws(() => game.play('e4'), /terminée/);
});

test('T2 · chemins invalides rejetés sans modifier la position ni ajouter un préfixe', () => {
  const game = new GameSession(START_FEN, ['e4', 'e5']);
  const before = game.toPgn();
  assert.throws(() => game.visit(['d4', 'e6', 'e7']), /demi-coup 3/);
  assert.throws(() => game.play('d8d1'));
  assert.equal(game.toPgn(), before);
  assert.equal(game.idx, 2);
  assert.throws(() => GameSession.fromPgn('1. e4 e5 (1... e4) *'), /demi-coup 2/);
  assert.throws(() => GameSession.fromPgn('1. e4 (1. d4 *'));
  assert.throws(() => new GameSession('invalid'), /FEN/);
  assert.throws(() => GameSession.fromPgn('1. e4 (1. e4) *'), /dupliquée/);
  assert.throws(() => GameSession.fromPgn(' '.repeat(2 ** 21 + 1)), /volumineux/);
});

test('T2 · racine noire, commentaires, NAG, variantes imbriquées et numérotation', () => {
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 23';
  const game = GameSession.fromPgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n23... h6 $1 {fuite} (23... g6 24. Rd8+ (24. Rd7)) 24. Rd7 *`);
  const text = game.toPgn();
  assert.match(text, /23\.\.\. h6 \$1 \{fuite\}/);
  assert.match(text, /\(24\. Rd7\)/);
  assert.equal(GameSession.fromPgn(text).toPgn(), text);
});

test('T1 · promotions, roque sous attaque, prise en passant, mat, pat et compteurs', () => {
  for (const piece of 'qrbn') {
    const game = new GameSession('7k/P7/8/8/8/8/8/7K w - - 0 1');
    assert.equal(game.play('a7a8' + piece).promotion, piece);
    const capture = new GameSession('1r5k/P7/8/8/8/8/8/7K w - - 0 1');
    assert.equal(capture.play('a7b8' + piece).promotion, piece);
    assert.equal(GameSession.fromPgn(capture.toPgn()).current.fen, capture.current.fen);
  }
  assert.throws(() => new GameSession('k4r2/8/8/8/8/8/8/4K2R w K - 0 1').play('O-O'));
  const ep = new GameSession(START_FEN, ['e4', 'a6', 'e5', 'd5']);
  assert.ok(ep.play('exd6').isEnPassant());
  const expired = new GameSession(START_FEN, ['e4', 'a6', 'e5', 'd5', 'a3', 'h6']);
  assert.throws(() => expired.play('exd6'));
  const pinned = new GameSession('4r2k/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
  assert.throws(() => pinned.play('exd6'));
  assert.ok(new GameSession(START_FEN, ['f3','e5','g4','Qh4#']).position().isCheckmate());
  assert.ok(new GameSession('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').position().isStalemate());
  const late = new GameSession('7k/8/8/8/8/8/8/R6K w - - 100 51');
  assert.equal(late.status().claimable, true);
  assert.equal(late.status().over, false);
  assert.equal(new GameSession(late.current.fen.replace('100 51','150 76')).status().over, true);
});

test('T1 · 20 coups et 400 suites, roques, échec double et matériel insuffisant', () => {
  const game = new GameSession();
  const first = game.position().moves();
  assert.equal(first.length, 20);
  let total = 0;
  for (const move of first) {
    game.visit([move]);
    total += game.position().moves().length;
  }
  assert.equal(total, 400);
  for (const side of ['O-O', 'O-O-O']) {
    const castle = new GameSession('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    assert.equal(castle.play(side).san, side);
  }
  const check = new GameSession('4k3/8/8/1B6/8/8/8/K3R3 b - - 0 1').position();
  assert.equal(check.attackers('e8', 'w').length, 2);
  assert.ok(check.moves({ verbose: true }).every(m => m.piece === 'k'));
  assert.ok(new GameSession('7k/8/8/8/8/8/8/N6K w - - 0 1').status().over);
});
