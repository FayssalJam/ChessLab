import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { START_FEN, posKey } from '../src/core.js';
import * as R from '../src/repertoire.js';
import { compare } from '../src/explorer.js';
import { settings } from '../src/settings.js';
import { GameSession } from '../src/game-session.js';
import { StudyView } from '../src/panels/study-view.js';

function setup(...paths) {
  R.clearRep('w');
  for (const path of paths) {
    const c = new Chess();
    for (const san of path.split(' ')) {
      const fen = c.fen();
      const m = c.move(san);
      if (m.color === 'w') R.setMine('w', fen, m.lan, san);
      else {
        const node = R.rep.w[posKey(fen)] ??= { fen, replies: [] };
        if (!node.replies.some(r => r.san === san)) node.replies.push({ san, uci: m.lan });
      }
    }
  }
}

test('A1 · toutes les lignes et le PGN conservent Bg2 après transposition', () => {
  setup('Nf3 d5 g3 Nf6 Bg2', 'Nf3 Nf6 g3 d5 Bg2');
  const before = JSON.stringify(R.rep.w);
  assert.deepEqual(R.linesOf('w').map(line => line.at(-1).san), ['Bg2', 'Bg2']);
  assert.equal(R.toPgn('w').match(/Bg2/g)?.length, 2);
  const session = GameSession.fromPgn(R.toPgn('w'));
  assert.equal(session.current.san, 'Bg2');
  session.select(1, 1);
  assert.equal(session.line.at(-1).san, 'Bg2');
  assert.equal(JSON.stringify(R.rep.w), before);
});

test('A2 · une racine isolée se consulte, se révise et se réexporte', () => {
  R.clearRep('b');
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 23';
  R.setMine('b', fen, 'h7h6', 'h6');
  assert.deepEqual(R.rootsOf('b'), [fen]);
  assert.match(R.toPgn('b', fen), /23\.\.\. h6/);
  assert.ok(R.toPgn('b', fen).includes(fen));
  assert.equal(GameSession.fromPgn(R.toPgn('b', fen)).current.san, 'h6');
  assert.equal(R.pickLine('b', fen)[0].fen, fen);
  assert.equal(R.srsStats('b', fen).total, 1);
});

test('A2 · Étudier et ajouter une suite jouée depuis une position isolée', () => {
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 23';
  const session = new GameSession(fen, ['h6']);
  const view = Object.create(StudyView.prototype);
  view.app = { line: session.line, idx: 1, board: { orientationColor: 'b' }, toast() {} };
  view.open = study => { view.study = study; };
  view.openHere();
  assert.equal(view.study?.startFen, fen);
  assert.deepEqual(view.study.sans, ['h6']);
  R.clearRep('b');
  view.root = { fen: session.current.fen, children: [] };
  view.addToRepertoire();
  assert.deepEqual(R.rootsOf('b'), [fen]);
  assert.equal(R.mineAt('b', fen).uci, 'h7h6');
});

test('R1 · une répétition termine le chemin de répertoire', () => {
  setup('Nf3 Nf6 Ng1 Ng8');
  assert.equal(R.linesOf('w')[0].length, 4);
  assert.deepEqual(R.rootsOf('w'), [START_FEN]);
});

// Les poids sont des valeurs de frontière synthétiques. Aucun appel réseau.
test('A4 · deux cohortes identiques ne doivent pas doubler le seuil', { todo: 'E03.2' }, async (t) => {
  settings.myRange = settings.targetRange = [3, 4];
  settings.minGames = 30;
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => ({
    white: 20, draws: 0, black: 0, moves: [{ san: 'e4', white: 20, draws: 0, black: 0 }],
  }) }));
  assert.equal((await compare(START_FEN)).best, undefined);
});

test('A5 · une ligne effacée ne doit pas hériter du rappel précédent', { todo: 'E04.4' }, () => {
  setup('e4 e5');
  const id = R.lineId('w', R.linesOf('w')[0]);
  R.srsUpdate(id, true);
  R.clearRep('w');
  assert.equal(R.srsGet(id).box, 0);
});
