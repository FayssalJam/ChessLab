import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { START_FEN, posKey } from '../src/core.js';
import { GameSession } from '../src/game-session.js';
import { snapshot, readGame, previewBackup } from '../src/backup.js';
import { blankWork, canonical, gameKey, isBlank, mergeGames, mergeWork, revertWork, sameGame } from '../src/merge.js';

const e4 = posKey(START_FEN);
const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const file = work => ({ format: 'ChessLab', version: 1, ...work });
const pgn = (text, side = 'w') => snapshot(GameSession.fromPgn(text), side);
const valid = work => previewBackup(JSON.stringify(file(work))).counts;
const total = report => Object.values(report).reduce((sum, r) => ({
  source: sum.source + r.source, added: sum.added + r.added, same: sum.same + r.same, different: sum.different + r.different,
}), { source: 0, added: 0, same: 0, different: 0 });

function account() {
  return { ...blankWork(),
    game: pgn('[White "A"]\n[Black "B"]\n\n1. d4 d5 *'),
    repertoire: { w: {
      [e4]: { fen: START_FEN, mine: { uci: 'e2e4', san: 'e4', note: 'Compte' } },
      [posKey(afterE4)]: { fen: afterE4, replies: [{ uci: 'e7e5', san: 'e5', share: 0.4, games: 900 }] },
    }, b: {} },
    srs: { 'w:e2e4 e7e5': { box: 3, due: 5000 } },
    exstats: { 'pin#0': { ok: 2, ko: 1, last: 10, lastOk: true } },
  };
}
function device() {
  return { ...blankWork(),
    game: pgn('1. e4 c5 (1... e5 {Privée}) *', 'b'),
    repertoire: { w: {
      [e4]: { fen: START_FEN, mine: { uci: 'd2d4', san: 'd4', note: 'Appareil' } },
      [posKey(afterE4)]: { fen: afterE4, replies: [{ uci: 'c7c5', san: 'c5', share: 0.3 }, { uci: 'e7e5', san: 'e5', share: 0.5 }] },
    }, b: { [e4]: { fen: START_FEN, replies: [{ uci: 'g1f3', san: 'Nf3' }] } } },
    srs: { 'w:e2e4 e7e5': { box: 1, due: 90 }, 'w:d2d4': { box: 0, due: 0 } },
    study: { sans: ['e4'], me: 'w', name: 'Début', depth: 6 },
    exstats: { 'pin#0': { ok: 2, ko: 1, last: 10, lastOk: true }, 'fork#1': { ok: 1, ko: 0, last: 4, lastOk: true } },
  };
}

test('S2 · chaque entrée reprise a un seul sort et les choix du compte restent en place', () => {
  const base = account(), before = canonical(base);
  const { data, report, displaced } = mergeWork(base, device());
  assert.deepEqual(report, {
    game: { source: 1, added: 0, same: 0, different: 1 },
    repertoire: { source: 4, added: 2, same: 1, different: 1 },
    srs: { source: 2, added: 1, same: 0, different: 1 },
    study: { source: 1, added: 1, same: 0, different: 0 },
    exstats: { source: 2, added: 1, same: 1, different: 0 },
  });
  const sum = total(report);
  assert.equal(sum.source, sum.added + sum.same + sum.different);
  assert.equal(data.repertoire.w[e4].mine.note, 'Compte');
  assert.deepEqual(data.repertoire.w[posKey(afterE4)].replies.map(r => r.uci), ['e7e5', 'c7c5']);
  assert.equal(data.repertoire.w[posKey(afterE4)].replies[0].share, 0.4, 'Une statistique différente ne crée pas un conflit.');
  assert.equal(data.srs['w:e2e4 e7e5'].box, 3);
  assert.deepEqual(data.game, base.game);
  assert.deepEqual(displaced, device().game, 'La partie écartée est rendue à l’appelant.');
  assert.equal(canonical(base), before, 'Les sources restent intactes.');
  valid(data);
});

test('S2 · la préférence explicite remplace les seules entrées différentes', () => {
  const { data, displaced } = mergeWork(account(), device(), 'incoming');
  assert.equal(data.repertoire.w[e4].mine.note, 'Appareil');
  assert.equal(data.srs['w:e2e4 e7e5'].box, 1);
  assert.deepEqual(data.game, device().game);
  assert.deepEqual(displaced, account().game);
  assert.equal(data.exstats['pin#0'].ok, 2, 'Les compteurs ne sont pas additionnés.');
});

test('S2 · une seconde reprise identique n’ajoute rien', () => {
  const first = mergeWork(blankWork(), device());
  assert.equal(total(first.report).added, total(first.report).source);
  assert.deepEqual(first.data, device());
  const second = mergeWork(first.data, device());
  assert.equal(total(second.report).same, total(second.report).source);
  assert.equal(canonical(second.data), canonical(first.data));
  assert.equal(second.displaced, null);
  assert.deepEqual(total(mergeWork(account(), blankWork()).report), { source: 0, added: 0, same: 0, different: 0 });
});

test('S2 · l’annulation retire la reprise et garde le travail fait ensuite', () => {
  const before = account();
  const { data: after } = mergeWork(before, device(), 'incoming');
  assert.deepEqual(revertWork(after, before, after), { data: before, restored: 8, kept: 0 });
  const current = structuredClone(after);
  current.srs['w:d2d4'] = { box: 1, due: 99 };
  current.exstats['new#0'] = { ok: 1, ko: 0, last: 1, lastOk: true };
  current.game.idx = 0;
  const result = revertWork(current, before, after);
  assert.equal(result.kept, 1, 'Une échéance révisée depuis la reprise est conservée.');
  assert.deepEqual(result.data.srs, { 'w:e2e4 e7e5': { box: 3, due: 5000 }, 'w:d2d4': { box: 1, due: 99 } });
  assert.ok(result.data.exstats['new#0'] && !result.data.exstats['fork#1']);
  assert.deepEqual(result.data.game, before.game, 'Un simple déplacement du curseur ne bloque pas le retour.');
  assert.deepEqual(result.data.repertoire, before.repertoire);
  assert.equal(result.data.study, null);
  valid(result.data);
});

test('T2 · même partie, variantes réunies sans doublon et curseur préféré conservé', () => {
  const head = '[White "A"]\n[Black "B"]\n\n';
  const a = GameSession.fromPgn(head + '1. e4 e5 (1... c5 2. Nf3) 2. Nf3 *');
  a.select(1, 1);
  a.goto(2);
  const first = snapshot(a, 'b');
  const second = pgn(head + '1. e4 {Centre} e5 (1... c5 2. Nf3 d6) (1... e6) 2. Nf3 *');
  assert.equal(gameKey(first), gameKey(second));
  const { game, differs } = mergeGames(first, second);
  assert.equal(differs, false);
  const merged = readGame(game);
  assert.equal(merged.nodeCount, 7);
  assert.deepEqual([merged.idx, merged.current.san, merged.line.at(-1).san, game.orientation], [2, 'c5', 'd6', 'b']);
  assert.equal(merged.root.children[0].comment, 'Centre');
  assert.ok(sameGame(mergeGames(game, second).game, game));
  const other = pgn(head + '1. e4 {Autre avis} e5 2. Nf3 *');
  assert.equal(mergeGames(second, other).differs, true);
  assert.equal(readGame(mergeGames(second, other).game).root.children[0].comment, 'Centre');
});

test('T2 · deux parties distinctes ne sont jamais confondues', () => {
  const base = pgn('[White "A"]\n[Round "1"]\n\n1. e4 e5 *');
  for (const text of ['[White "A"]\n[Round "2"]\n\n1. e4 e5 *', '[White "A"]\n[Round "1"]\n\n1. e4 e5 2. Nf3 *',
    '[White "A"]\n[Round "1"]\n\n1. e4 e5 1-0', '[White "C"]\n[Round "1"]\n\n1. e4 e5 *']) {
    assert.notEqual(gameKey(pgn(text)), gameKey(base), text);
  }
  assert.ok(isBlank('game', snapshot(new GameSession(), 'b')) && isBlank('game', null));
  assert.ok(!isBlank('game', snapshot(new GameSession(afterE4), 'w')), 'Une FEN choisie est une donnée.');
});

test('T2 · la réunion refuse de dépasser la limite de coups', () => {
  // Deux versions de 1. e4 e5 sous la limite, avec des variantes légales différentes.
  function part(keep) {
    const session = GameSession.fromPgn('1. e4 e5 *');
    const first = new Chess().moves({ verbose: true });
    for (const [i, a] of first.entries()) {
      if (i % 2 !== keep) continue;
      for (const b of new Chess(a.after).moves({ verbose: true })) {
        for (const c of new Chess(b.after).moves({ verbose: true })) {
          session.visit([a.lan, b.lan, c.lan, ...keep ? new Chess(c.after).moves().slice(0, 1) : []]);
        }
      }
    }
    return snapshot(session, 'w');
  }
  const [a, b] = [part(0), part(1)];
  assert.ok(a.moves.length < 10000 && b.moves.length < 10000 && a.moves.length + b.moves.length > 10400);
  assert.throws(() => mergeGames(a, b), /trop longue/);
});
