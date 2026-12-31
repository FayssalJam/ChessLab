// Le fichier ne contient que les cinq domaines de travail. Aucune copie globale du navigateur.
import { Chess } from 'chess.js';
import { START_FEN, posKey, moveNumberPrefix } from './core.js';
import { GameSession, MAX_NODES, MAX_PLY } from './game-session.js';
import { rootsOf, linesOf, lineId } from './repertoire-tree.js';

export const MAX_BYTES = 16 * 1024 * 1024;
export const domains = ['game', 'repertoire', 'srs', 'study', 'exstats'];

function check(ok) {
  if (!ok) throw new Error('Données invalides.');
}
function fields(obj, allowed) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj));
  if (allowed) check(Object.keys(obj).every(k => allowed.includes(k)));
}
const text = s => typeof s === 'string';
const integer = n => Number.isSafeInteger(n) && n >= 0;
const color = c => c === 'w' || c === 'b';

function position(fen) {
  check(text(fen) && fen.length <= 128);
  const c = new Chess(fen);
  check(c.fen() === fen);
  return c;
}
function play(c, uci) {
  check(text(uci) && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci));
  const move = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  check(move.lan === uci);
  return move;
}

// Par occurrence et non par FEN. L’indice 0 est la racine. La feuille choisie
// mémorise aussi les bifurcations qui suivent le curseur.
export function snapshot(session, orientation) {
  const { root, headers, line, idx } = session;
  const nodes = [root], moves = [];
  for (const [parent, node] of nodes.entries()) {
    for (const child of node.children) {
      const { uci, comment, suffix, nag } = child;
      nodes.push(child);
      const item = { parent, uci };
      if (comment !== undefined) item.comment = comment;
      if (suffix !== undefined) item.suffix = suffix;
      if (nag !== undefined) item.nag = nag;
      moves.push(item);
    }
  }
  const game = { fen: root.fen, headers, moves, leaf: nodes.indexOf(line.at(-1)), idx, orientation };
  if (root.comment !== undefined) game.comment = root.comment;
  return game;
}

export function readGame(game) {
  fields(game, ['fen', 'comment', 'headers', 'moves', 'leaf', 'idx', 'orientation']);
  const { fen, comment, headers, moves, leaf, idx, orientation } = game;
  check(color(orientation) && (comment === undefined || text(comment)));
  fields(headers);
  check(Object.entries(headers).every(([k, v]) => /^[a-zA-Z]+$/.test(k) && text(v)));
  check(Array.isArray(moves) && moves.length <= MAX_NODES);
  const session = new GameSession(fen);
  check(text(fen) && session.root.fen === fen);
  if (headers.FEN) check(new Chess(headers.FEN).fen() === fen);
  session.headers = headers;
  session.root.comment = comment;
  const nodes = [session.root], depths = [0];
  for (const item of moves) {
    fields(item, ['parent', 'uci', 'comment', 'suffix', 'nag']);
    const { parent, uci, comment, suffix, nag } = item;
    check(integer(parent) && parent < nodes.length && depths[parent] < MAX_PLY);
    check(comment === undefined || text(comment));
    check(suffix === undefined || (text(suffix) && /^[!?]{1,2}$/.test(suffix)));
    check(nag === undefined || (Array.isArray(nag) && nag.every(n => text(n) && /^\d+$/.test(n))));
    const prev = nodes[parent];
    check(!prev.children.some(child => child.uci === uci));
    const c = new Chess(prev.fen);
    const { san, from, to } = play(c, uci);
    const node = { fen: c.fen(), uci, san, from, to, comment, suffix, nag, children: [] };
    prev.children.push(node);
    nodes.push(node);
    depths.push(depths[parent] + 1);
  }
  check(integer(leaf) && leaf < nodes.length && !nodes[leaf].children.length);
  check(integer(idx) && idx <= depths[leaf]);
  const path = [];
  for (let i = leaf; i; i = moves[i - 1].parent) path.push(nodes[i]);
  session.follow([session.root, ...path.reverse()]);
  session.nodeCount = moves.length;
  session.goto(idx);
  return session;
}

function repertoire(rep, counts) {
  fields(rep, ['w', 'b']);
  const ids = new Set();
  for (const side of ['w', 'b']) {
    const graph = rep[side];
    fields(graph);
    for (const [key, node] of Object.entries(graph)) {
      fields(node, ['fen', 'mine', 'replies']);
      const c = position(node.fen);
      check(key === posKey(node.fen));
      const mine = c.turn() === side;
      check(mine ? !('replies' in node) : !('mine' in node));
      const moves = mine && 'mine' in node ? [node.mine] : node.replies ?? [];
      check(Array.isArray(moves) && node.replies !== null);
      const seen = new Set();
      for (const m of moves) {
        fields(m, ['uci', 'san', 'note', 'share', 'score', 'games', 'auto', 'myScore', 'highScore']);
        check(!seen.has(m.uci) && play(c, m.uci).san === m.san);
        c.undo();
        seen.add(m.uci);
        check(m.note === undefined || text(m.note));
        check(m.auto === undefined || typeof m.auto === 'boolean');
        check(m.games === undefined || integer(m.games));
        for (const score of [m.share, m.score, m.myScore, m.highScore]) {
          check(score == null || (Number.isFinite(score) && score >= 0 && score <= 1));
        }
        if (m.note) counts.notes++;
      }
      counts.positions++;
    }
    for (const root of rootsOf(graph, side)) {
      for (const line of linesOf(graph, side, root)) ids.add(lineId(side, line));
    }
  }
  counts.lines = ids.size;
  return ids;
}

function reminders(srs, counts, ids) {
  fields(srs);
  for (const [id, value] of Object.entries(srs)) {
    fields(value, ['box', 'due']);
    check(integer(value.box) && value.box <= 5 && integer(value.due));
    const parts = id.split(':');
    check(color(parts.shift()) && (parts.length === 1 || parts.length === 2));
    const c = position(parts.length === 2 ? parts.shift() : START_FEN);
    const moves = parts[0].split(' ');
    check(moves.length <= MAX_PLY);
    for (const uci of moves) play(c, uci);
    counts.reminders++;
    if (ids && !ids.has(id)) counts.orphans++;
  }
}

function study(s) {
  if (s === null) return;
  fields(s, ['startFen', 'sans', 'name', 'eco', 'idea', 'me', 'depth']);
  check(color(s.me) && [4, 6, 8].includes(s.depth));
  check([s.name, s.eco, s.idea].every(v => v == null || text(v)));
  const c = position(s.startFen === undefined ? START_FEN : s.startFen);
  check(Array.isArray(s.sans) && s.sans.length <= MAX_PLY);
  for (const san of s.sans) check(text(san) && c.move(san).san === san);
}

function exercises(stats) {
  fields(stats);
  for (const [id, entry] of Object.entries(stats)) {
    fields(entry, ['ok', 'ko', 'last', 'lastOk']);
    check(/^[\w:#-]+$/.test(id) && !Object.hasOwn(Object.prototype, id));
    check(integer(entry.ok) && integer(entry.ko) && integer(entry.last) && typeof entry.lastOk === 'boolean');
  }
}

const readers = { game: g => g === null ? null : readGame(g), repertoire, srs: reminders, study, exstats: exercises };
export const labels = { game: 'Partie', repertoire: 'Répertoire', srs: 'Échéances', study: 'Étude', exstats: 'Exercices' };

const emptyCounts = () => ({ positions: 0, notes: 0, reminders: 0, orphans: 0 });

export function validateDomain(name, data, counts = emptyCounts(), ids) {
  try { return readers[name](data, counts, ids); }
  catch { throw new Error(labels[name] + ' · données invalides ou coup illégal.'); }
}

export function previewBackup(raw) {
  if (new Blob([raw]).size > MAX_BYTES) throw new Error('Fichier trop volumineux (16 Mio maximum).');
  let file;
  try {
    file = JSON.parse(raw);
    fields(file, ['format', 'version', ...domains]);
    check(file.format === 'ChessLab' && file.version === 1);
  } catch { throw new Error('Fichier illisible ou version de sauvegarde incompatible.'); }
  const counts = emptyCounts();
  const session = validateDomain('game', file.game);
  const ids = validateDomain('repertoire', file.repertoire, counts);
  validateDomain('srs', file.srs, counts, ids);
  validateDomain('study', file.study);
  validateDomain('exstats', file.exstats);
  counts.moves = file.game?.moves.length ?? 0;
  counts.comments = file.game ? [file.game, ...file.game.moves].filter(n => n.comment).length : 0;
  counts.studies = file.study ? 1 : 0;
  counts.exercises = Object.keys(file.exstats).length;
  const cursor = !session ? '—' : !session.idx ? 'Départ'
    : moveNumberPrefix(session.root.fen, session.idx - 1, true) + ' ' + session.current.san;
  return { data: file, counts, cursor };
}
