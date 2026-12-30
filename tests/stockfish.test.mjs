import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Engine } from '../src/engine.js';
import { GameSession } from '../src/game-session.js';
import { START_FEN } from '../src/core.js';
import { stockfishWorker } from '../scripts/stockfish-worker.mjs';

test('Stockfish réel du validateur et du navigateur, mat noir puis unique coup légal en MultiPV', async t => {
  for (const ext of ['js', 'wasm']) {
    const name = 'stockfish-19-lite-single.' + ext;
    const installed = readFileSync(new URL('../node_modules/stockfish/bin/' + name, import.meta.url));
    const served = readFileSync(new URL('../public/engine/' + name, import.meta.url));
    assert.ok(served.equals(installed), name);
  }
  const client = new Engine(stockfishWorker, { hashMb: 16 });
  t.after(() => client.stop());
  const session = new GameSession(START_FEN, ['f3', 'e5', 'g4']);
  const mate = await client.analyze(session.current.fen, { depth: 6, ...session.history() });
  assert.equal(mate.bestmove, 'd8h4');
  assert.deepEqual(mate.lines[0].score, { mate: -1 });
  assert.deepEqual(mate.lines[0].san, ['Qh4#']);

  const updates = [];
  const forced = await client.analyze('7k/8/5K2/8/8/8/8/7R b - - 0 1',
    { depth: 6, multipv: 3 }, lines => updates.push(lines));
  assert.equal(forced.bestmove, 'h8g8');
  assert.equal(forced.lines.length, 1);
  assert.deepEqual(updates.at(-1), forced.lines);
});
