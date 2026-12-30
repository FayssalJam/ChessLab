import test from 'node:test';
import assert from 'node:assert/strict';
import { Engine, engine } from '../src/engine.js';
import { GameSession, historyAt } from '../src/game-session.js';
import { START_FEN } from '../src/core.js';
import { ExerciseRunner } from '../src/exercise.js';
import { analysisPanel } from '../src/panels/analysis-panel.js';

test('Stockfish reçoit uniquement le chemin actif, même avec une suite en mémoire', () => {
  const session = new GameSession(START_FEN, ['Nf3', 'Nf6', 'g3']);
  session.goto(1);
  const worker = new Engine();
  const commands = [];
  worker.send = command => commands.push(command);
  worker.pending = { fen: session.current.fen, opts: historyAt(session.line, session.idx) };
  worker._start();
  assert.ok(commands.includes(`position fen ${START_FEN} moves g1f3`));
});

test('la revue annulée ne reprend pas le moteur et ne publie aucun résultat', async t => {
  const session = new GameSession(START_FEN, ['e4', 'e5']);
  const panel = Object.create(analysisPanel);
  const app = {
    line: session.line, setShapes() {}, claimEngine(owner) { this.engineOwner = owner; },
  };
  panel.mount({ querySelector: () => ({ style: {} }) }, app);
  let resolve;
  t.mock.method(engine, 'analyze', () => new Promise(done => { resolve = done; }));
  const pending = panel.runReview('both');
  panel.hide();
  assert.equal(app.engineOwner, null);
  app.claimEngine('exercise');
  resolve(null);
  await pending;
  assert.equal(app.engineOwner, 'exercise');
  assert.equal(panel.review, null);
});

test('une réponse différée ne joue pas dans le prochain exercice', () => {
  const moves = [];
  const runner = new ExerciseRunner({
    play: move => moves.push(move), claimEngine() {}, load() {}, fen: () => START_FEN,
    board: { setOrientation() {} },
  }, {});
  const exercise = { type: 'line', solution: ['e4', 'e5', 'Nf3'] };
  runner.start(exercise);
  runner.onLineMove({ san: 'e4' });
  runner.start(exercise);
  return new Promise(resolve => setTimeout(resolve, 550)).then(() => {
    assert.deepEqual(moves, ['e4']);
    assert.equal(runner.i, 0);
  });
});
