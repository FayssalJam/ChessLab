import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { GameSession } from '../src/game-session.js';
import { legalDests, matchingMoves, playableMoves } from '../src/board-input.js';

test('T1 · les cases, la SAN et l’UCI donnent les mêmes coups, sans jouer sur la position source', () => {
  const start = new Chess();
  const positions = [start.fen(), ...start.moves({ verbose: true }).map(m => m.after),
    'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1',
    '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2',
    '4k3/8/8/1B6/8/8/8/K3R3 b - - 0 1',
    '1r5k/P7/8/8/8/8/8/7K w - - 0 1', '7k/8/8/8/8/8/p7/1R5K b - - 0 1'];
  for (const fen of positions) {
    const chess = new Chess(fen);
    const moves = playableMoves(chess);
    const dests = legalDests(moves);
    const bySquare = [];
    for (const [from, squares] of dests) {
      assert.equal(squares.length, new Set(squares).size);
      for (const to of squares) bySquare.push(...matchingMoves(moves, from + to).map(m => m.lan));
    }
    const expected = chess.moves({ verbose: true });
    assert.deepEqual(bySquare.sort(), expected.map(m => m.lan).sort());
    for (const m of expected) {
      for (const text of [m.lan, m.san, m.san.replace(/[+#]$/, '')]) {
        assert.deepEqual(matchingMoves(moves, text).map(choice => choice.lan), [m.lan]);
      }
    }
    assert.equal(chess.fen(), fen);
  }
});

test('T1 · les saisies ambiguës, illégales ou incomplètes ne forcent aucun coup', () => {
  const moves = playableMoves(new Chess());
  for (const text of ['', '--', 'e2e4q', 'e5', 'e4+', 'e4 e5', 'e2', 'e7e5', 'nf3', 'Nf3??']) {
    assert.deepEqual(matchingMoves(moves, text), []);
  }
  const knights = playableMoves(new Chess('7k/8/8/8/8/8/8/1N2KN2 w - - 0 1'));
  assert.deepEqual(matchingMoves(knights, 'Nd2'), []);
  assert.equal(matchingMoves(knights, ' Nbd2 ')[0].lan, 'b1d2');
  const castle = playableMoves(new Chess('4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1'));
  assert.deepEqual(matchingMoves(castle, 'e1g1'), []);
  assert.equal(matchingMoves(castle, '0-0-0')[0].lan, 'e1c1');
  const promotions = playableMoves(new Chess('1r5k/P7/8/8/8/8/8/7K w - - 0 1'));
  for (const text of ['a7a8', 'a8', 'axb8', 'a7b8']) {
    assert.equal(matchingMoves(promotions, text).map(m => m.promotion).sort().join(''), 'bnqr');
  }
});

test('T1 · lecture seule, camp imposé et nulle réclamable ou automatique', () => {
  const start = new Chess();
  for (const interactive of [false, 'b']) assert.deepEqual(playableMoves(start, { interactive }), []);
  assert.equal(playableMoves(start, { interactive: 'w' }).length, 20);
  const late = new GameSession('7k/8/8/8/8/8/8/R6K w - - 100 51');
  assert.ok(playableMoves(late.position(), { over: late.status().over }).length);
  const loop = ['Nf3', 'Nf6', 'Ng1', 'Ng8'];
  const game = new GameSession(undefined, Array(4).fill(loop).flat());
  assert.deepEqual(playableMoves(new Chess(game.current.fen), { over: game.status().over }), []);
  assert.deepEqual(playableMoves(new Chess('7k/8/8/8/8/8/8/N6K w - - 0 1')), []);
});
