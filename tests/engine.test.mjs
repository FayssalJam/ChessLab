import test from 'node:test';
import assert from 'node:assert/strict';
import { Engine, engine, fmtScore, scoreCp, winChance } from '../src/engine.js';
import { GameSession, historyAt } from '../src/game-session.js';
import { START_FEN } from '../src/core.js';
import { ExerciseRunner, exStats } from '../src/exercise.js';
import { analysisPanel } from '../src/panels/analysis-panel.js';
import { trainingPanel } from '../src/panels/training-panel.js';

class TestWorker {
  commands = [];
  postMessage(command) { this.commands.push(command); }
  terminate() { this.terminated = true; }
  emit(data) { this.onmessage?.({ data }); }
  ready() { this.emit('uciok'); this.emit('readyok'); }
}

function fixture(t) {
  const workers = [];
  const client = new Engine(() => {
    const worker = new TestWorker();
    workers.push(worker);
    return worker;
  });
  t.after(() => client.stop());
  return { client, workers };
}

const info = 'info depth 8 multipv 1 score cp 35 pv e2e4 e7e5';

test('Stockfish reçoit uniquement le chemin actif, même avec une suite en mémoire', async t => {
  const session = new GameSession(START_FEN, ['Nf3', 'Nf6', 'g3']);
  session.goto(1);
  const { client, workers } = fixture(t);
  const task = client.analyze(session.current.fen, historyAt(session.line, session.idx));
  const worker = workers[0];
  assert.deepEqual(worker.commands, ['uci']);
  worker.ready();
  assert.ok(worker.commands.includes(`position fen ${START_FEN} moves g1f3`));
  worker.emit('info depth 16 score cp -31 pv g8f6');
  worker.emit('bestmove g8f6');
  assert.deepEqual((await task).lines[0].score, { cp: 31 });
});

test('arrêt avant readyok et remplacement en cours de recherche, même sur la même FEN', async t => {
  const { client, workers } = fixture(t);
  const updates = [];
  const start = () => client.analyze(START_FEN, {}, lines => updates.push(lines));
  const loading = start();
  client.stop();
  workers[0].ready();
  assert.equal(await loading, null);
  assert.ok(!workers[0].commands.some(cmd => cmd.startsWith('go ')));

  const previous = start();
  const old = workers.at(-1);
  old.ready();
  const late = old.onmessage;
  const error = old.onerror;
  const current = start();
  assert.equal(await previous, null);
  const active = workers.at(-1);
  active.ready();
  late({ data: info });
  late({ data: 'bestmove e2e4' });
  error({});
  assert.deepEqual(updates, []);
  active.emit('info depth 9 score cp 0 pv d2d4');
  active.emit('bestmove d2d4');
  assert.equal((await current).bestmove, 'd2d4');
  assert.equal(updates.length, 1);
  assert.equal(scoreCp(updates[0][0].score), 0);
});

test('aucune PV tronquée, y compris après le douzième demi-coup, aucun score ou rang fictif', async t => {
  const { client, workers } = fixture(t);
  const updates = [];
  const task = client.analyze(START_FEN, {}, lines => updates.push(lines));
  const w = workers[0];
  w.ready();
  for (const invalid of [
    'e2e4 e7e4', 'e2e4q', 'e2e4xyz', 'e2e4 e7e5 0000', '',
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4a8',
  ]) w.emit('info depth 8 score cp 50 pv ' + invalid);
  for (const bad of ['cp NaN', 'cp 1.5', 'cp', 'cp 5 lowerbound', 'mate 0', 'pawn 100']) {
    w.emit(`info depth 8 score ${bad} pv e2e4`);
  }
  for (const rank of ['0', '2', '1.2', '99999999']) w.emit(info.replace('multipv 1', 'multipv ' + rank));
  w.emit(info.replace('depth 8', 'depth -1'));
  w.emit('bestmove e2e4');
  await assert.rejects(task);
  assert.deepEqual(updates, []);
  assert.equal(scoreCp(null), null);
  assert.equal(winChance(null), null);
});

test('MultiPV garde la ligne principale, rejoue les promotions et signe les mats côté blanc', async t => {
  const { client, workers } = fixture(t);
  for (const mate of [3, -2]) {
    const task = client.analyze('7k/8/8/8/8/8/p7/7K b - - 0 1', { multipv: 3 });
    const w = workers.at(-1);
    w.ready();
    w.emit(`info depth 9 multipv 1 score mate ${mate} pv a2a1q h1g2`);
    w.emit('info depth 9 multipv 2 score cp 0 pv a2a1');
    w.emit('info depth 9 multipv 3 score cp 10 pv a2a1n');
    w.emit('bestmove a2a1q ponder h1g2');
    const { lines } = await task;
    assert.deepEqual(lines.map(l => l.multipv), [1, 3]);
    assert.deepEqual(lines[0].san, ['a1=Q+', 'Kg2']);
    assert.equal(lines[0].score.mate, -mate);
    assert.equal(fmtScore(lines[0].score), mate > 0 ? '#-3' : '#2');
    assert.equal(lines[1].score.cp, -10);
  }
});

test('refuse un bestmove illégal et ne remplace jamais le premier choix par le deuxième', async t => {
  const { client, workers } = fixture(t);
  for (const best of ['e2e5', '(none)', '0000', 'e2e4 suite', 'e2e4']) {
    const task = client.analyze(START_FEN, { multipv: 2 });
    const w = workers.at(-1);
    w.ready();
    if (best !== 'e2e4') w.emit(info);
    w.emit('info depth 8 multipv 2 score cp 15 pv d2d4');
    w.emit('bestmove ' + best);
    await assert.rejects(task);
  }
});

test('une nouvelle profondeur ne reprend aucune ligne de la précédente', async t => {
  const { client, workers } = fixture(t);
  const results = [];
  const task = client.analyze(START_FEN, { multipv: 2 }, lines => results.push(lines));
  const w = workers[0];
  w.ready();
  w.emit(info);
  w.emit('info depth 8 multipv 2 score cp 10 pv d2d4');
  w.emit('info depth 9 multipv 1 score cp 41 pv g1f3');
  w.emit('info depth 9 multipv 2 score cp 20 pv d2d4 e7e1');
  w.emit(info);
  w.emit('bestmove g1f3');
  const { lines } = await task;
  assert.deepEqual(results.map(group => group.map(l => l.depth)), [[8, 8], [9]]);
  assert.deepEqual(lines, results.at(-1));
});

test('silence au démarrage ou après une PV, panne et reprise sur un Worker neuf', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { client, workers } = fixture(t);
  for (const fault of ['loading', 'silent', 'error', 'messageerror']) {
    const task = client.analyze(START_FEN);
    const w = workers.at(-1);
    if (fault !== 'loading') { w.ready(); w.emit(info); }
    if (fault.endsWith('error')) w['on' + fault]({});
    else t.mock.timers.tick(60_000);
    await assert.rejects(task);
    assert.equal(w.terminated, true);
  }
  const retry = client.analyze(START_FEN);
  const w = workers.at(-1);
  w.ready();
  w.emit(info);
  w.emit('bestmove e2e4');
  assert.equal((await retry).bestmove, 'e2e4');
});

test('la création et les envois peuvent échouer sans bloquer la prochaine tentative', async () => {
  let count = 0;
  const worker = new TestWorker();
  const client = new Engine(() => {
    if (++count === 1) throw Error('création');
    if (count === 2) return { postMessage() { throw Error('envoi'); }, terminate() {} };
    return worker;
  });
  await assert.rejects(client.analyze(START_FEN));
  await assert.rejects(client.analyze(START_FEN));
  const retry = client.analyze(START_FEN);
  worker.ready();
  worker.emit(info);
  worker.emit('bestmove e2e4');
  assert.equal((await retry).bestmove, 'e2e4');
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

test('une panne de revue efface le bilan précédent et libère le moteur', async t => {
  const session = new GameSession(START_FEN, ['e4', 'e5']);
  const panel = Object.create(analysisPanel);
  const app = {
    line: session.line, claimEngine(owner) { this.engineOwner = owner; }, toast() {},
  };
  const elements = {};
  panel.mount({ querySelector: id => elements[id] ||= { style: {} } }, app);
  panel.review = { line: session.line, mistakes: [] };
  t.mock.method(engine, 'analyze', async () => { throw Error('panne'); });
  await panel.runReview('both');
  assert.equal(app.engineOwner, null);
  assert.equal(panel.review, null);
  assert.match(elements['#an-review-out'].textContent, /indisponible/i);
  assert.equal(elements['#an-review'].disabled, false);
});

test('panne pendant un exercice sans résultat enregistré ni coup adverse laissé au joueur', async t => {
  t.mock.method(engine, 'analyze', async () => { throw Error('panne'); });
  for (const type of ['play', 'best']) {
    const session = new GameSession();
    const app = {
      session, claimEngine() {}, load() {}, refresh() {}, fen: () => session.current.fen,
      board: { setOrientation() {} }, play: move => session.play(move),
    };
    let status;
    const runner = new ExerciseRunner(app, { onStatus: message => { status = message; } });
    const id = 'panne-' + type;
    runner.start({ id, type, goal: 'win' });
    await runner.onMove('e2e4');
    assert.match(status, /indisponible/i);
    await runner.onMove('e7e5');
    assert.equal(session.idx, type === 'play' ? 1 : 0);
    assert.equal(exStats[id], undefined);
    runner.stop();
  }
});

test('partie coachée, reprise du même trait après panne et réponse ignorée après abandon', async t => {
  const session = new GameSession();
  const panel = Object.create(trainingPanel);
  const retry = {};
  let message;
  panel.gmsg = html => { message = html; };
  panel.el = { querySelector: () => retry };
  panel.app = {
    session, fen: () => session.current.fen, play: move => session.play(move),
  };
  panel.game = { color: 'b', elo: 1500 };
  let resolve;
  const analyze = t.mock.method(engine, 'analyze', async () => { throw Error('panne'); });
  await panel.engineMove();
  assert.match(message, /indisponible/i);
  assert.equal(panel.game.thinking, false);
  assert.equal(session.idx, 0);
  analyze.mock.mockImplementation(() => new Promise(done => { resolve = done; }));
  const task = retry.onclick();
  panel.game = null;
  resolve({ bestmove: 'e2e4' });
  await task;
  assert.equal(session.idx, 0);
});

test('une réponse différée ne joue pas dans le prochain exercice', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const moves = [];
  const runner = new ExerciseRunner({
    play: move => moves.push(move), claimEngine() {}, load() {}, fen: () => START_FEN,
    board: { setOrientation() {} },
  }, {});
  const exercise = { type: 'line', solution: ['e4', 'e5', 'Nf3'] };
  runner.start(exercise);
  runner.onLineMove({ san: 'e4' });
  runner.start(exercise);
  t.mock.timers.tick(550);
  assert.deepEqual(moves, ['e4']);
  assert.equal(runner.i, 0);
});
