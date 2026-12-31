import { Chess } from 'chess.js';
// Le lecteur PGN livré avec chess.js 1.4 expose aussi les variantes que
// Chess.loadPgn() écarte. Isoler son format interne à la frontière d'import.
import { parse } from 'chess.js/src/pgn.js';
import { START_FEN, moveNumberPrefix, posKey } from './core.js';

export const MAX_PLY = 600;
export const MAX_NODES = 10000;

function makeMove(chess, input, ply) {
  try {
    if (typeof input !== 'string' || input === '--') throw new Error();
    const move = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(input)
      ? chess.move({ from: input.slice(0, 2), to: input.slice(2, 4), promotion: input[4] })
      : chess.move(input);
    return move;
  } catch {
    throw new Error(`Coup illégal au demi-coup ${ply} (${String(input).slice(0, 20)}).`);
  }
}

function occurrence(chess, move, source = {}) {
  const { san, from, to, lan: uci } = move;
  return { fen: chess.fen(), san, uci, from, to, children: [],
    comment: source.comment, suffix: source.suffix?.join(''), nag: source.nag };
}

function importChildren(parent, source, chess, budget, ply = 1, depth = 0) {
  for (const [i, child] of source.variations.entries()) {
    // Les parenthèses PGN introduisent un conteneur sans coup, au même trait.
    if (!child.move) {
      if (depth >= 16 || !child.variations.length) throw new Error('Variante vide ou trop imbriquée.');
      try {
        importChildren(parent, child, chess, budget, ply, depth + 1);
      } catch (error) {
        throw new Error(`Variante ${i} au demi-coup ${ply} — ${error.message}`);
      }
      continue;
    }
    if (ply > MAX_PLY || ++budget.nodes > MAX_NODES) throw new Error('PGN trop long. Découpez la partie.');
    const move = makeMove(chess, child.move, ply);
    const node = occurrence(chess, move, child);
    if (parent.children.some(s => s.uci === node.uci)) {
      throw new Error(`Variante dupliquée au demi-coup ${ply}.`);
    }
    parent.children.push(node);
    importChildren(node, child, chess, budget, ply + 1, depth);
    chess.undo();
  }
}

function note(text) {
  return text ? ' {' + text.replace(/[{}]/g, '') + '}' : '';
}

// Le premier enfant reste la ligne principale, indépendamment de la branche consultée.
export function renderPgn(rootFen, children, headers = {}, rootComment = '') {
  function line(nodes, ply, forceNumber) {
    if (!nodes.length) return '';
    const [main, ...siblings] = nodes;
    const prefix = moveNumberPrefix(rootFen, ply, forceNumber);
    let result = (prefix ? prefix + ' ' : '') + main.san + (main.suffix || '');
    for (const nag of main.nag || []) result += ' $' + nag;
    result += note(main.comment);
    for (const alt of siblings) result += ' (' + line([alt], ply, true) + ')';
    if (main.children.length) result += ' ' + line(main.children, ply + 1, siblings.length > 0);
    return result;
  }

  const tags = { ...headers };
  if (!['1-0', '0-1', '1/2-1/2', '*'].includes(tags.Result)) tags.Result = '*';
  if (rootFen !== START_FEN) Object.assign(tags, { SetUp: '1', FEN: rootFen });
  const head = Object.entries(tags).map(([key, value]) =>
    `[${key} "${value.replace(/[\r\n]/g, ' ')}"]`).join('\n');
  return head + '\n\n' + (note(rootComment) + ' ' + line(children, 0, true)).trim() + ' ' + tags.Result + '\n';
}

export class GameSession {
  constructor(fen = START_FEN, moves = []) {
    let root;
    try { root = new Chess(fen).fen(); } catch { throw new Error('FEN invalide.'); }
    this.root = { fen: root, children: [] };
    this.nodeCount = 0;
    this.headers = {};
    this.line = [this.root];
    this.idx = 0;
    this.visit(moves);
  }

  static fromPgn(text) {
    if (text.length > 2 * 1024 * 1024) throw new Error('PGN trop volumineux (2 Mio maximum).');
    let parsed;
    try { parsed = parse(text.trim()); } catch (err) {
      const location = err.location?.start;
      throw new Error(location ? `PGN illisible, ligne ${location.line}, colonne ${location.column}.` : 'PGN illisible.');
    }
    const session = new GameSession(parsed.headers.FEN || START_FEN);
    session.headers = parsed.headers;
    if (parsed.result) session.headers.Result = parsed.result;
    session.root.comment = parsed.root.comment;
    const budget = { nodes: 0 };
    importChildren(session.root, parsed.root, new Chess(session.root.fen), budget);
    session.nodeCount = budget.nodes;
    session.follow([session.root]);
    session.goto(session.line.length - 1);
    return session;
  }

  get current() { return this.line[this.idx]; }

  goto(i) { this.idx = Math.max(0, Math.min(this.line.length - 1, i)); }

  // La ligne active est une projection. L'arbre conserve les frères et leurs propres chemins.
  follow(prefix) {
    this.line = prefix;
    this.idx = prefix.length - 1;
    while (this.line.at(-1).children.length) this.line.push(this.line.at(-1).children[0]);
  }

  select(parentIdx, childIdx) {
    const child = this.line[parentIdx]?.children[childIdx];
    if (!child) throw new Error('Variante introuvable.');
    this.follow([...this.line.slice(0, parentIdx + 1), child]);
  }

  visit(moves) {
    if (moves.length > MAX_PLY) throw new Error('Ligne trop longue.');
    const chess = new Chess(this.root.fen);
    // Tout vérifier avant d'ajouter la première arête.
    const path = moves.map((m, i) => occurrence(chess, makeMove(chess, m, i + 1)));
    const prefix = [this.root];
    for (const [i, step] of path.entries()) {
      const siblings = prefix.at(-1).children;
      const existing = siblings.find(n => n.uci === step.uci);
      if (!existing) {
        // À la première divergence, tout le suffixe sera nouveau.
        if (this.nodeCount + path.length - i > MAX_NODES) throw new Error('Partie trop longue.');
        siblings.push(step);
        this.nodeCount++;
      }
      prefix.push(existing || step);
    }
    this.follow(prefix);
  }

  play(input) {
    if (this.status().over) throw new Error('Partie terminée.');
    if (this.idx >= MAX_PLY) throw new Error('Ligne trop longue.');
    const chess = new Chess(this.current.fen);
    const move = makeMove(chess, input, this.idx + 1);
    if (this.line[this.idx + 1]?.uci === move.lan) this.idx++;
    else {
      const children = this.current.children;
      let index = children.findIndex(child => child.uci === move.lan);
      if (index < 0) {
        if (this.nodeCount >= MAX_NODES) throw new Error('Partie trop longue.');
        index = children.push(occurrence(chess, move)) - 1;
        this.nodeCount++;
      }
      this.select(this.idx, index);
    }
    return move;
  }

  position() {
    const chess = new Chess(this.root.fen);
    for (let i = 1; i <= this.idx; i++) makeMove(chess, this.line[i].uci, i);
    return chess;
  }

  status() { return gameStatus(this.line, this.idx); }
  history() { return historyAt(this.line, this.idx); }
  toPgn() { return renderPgn(this.root.fen, this.root.children, this.headers, this.root.comment); }
}

export function historyAt(line, idx) {
  return { root: line[0].fen, moves: line.slice(1, idx + 1).map(node => node.uci) };
}

export function gameStatus(line, idx) {
  const fen = line[idx].fen;
  const chess = new Chess(fen);
  const key = posKey(fen);
  let count = 0;
  for (let i = idx; i >= 0; i -= 2) if (posKey(line[i].fen) === key) count++;
  const clock = Number(fen.split(' ')[4]);
  const mate = chess.isCheckmate();
  const stalemate = chess.isStalemate();
  const insufficient = chess.isInsufficientMaterial();
  const over = mate || stalemate || insufficient || count >= 5 || clock >= 150;
  const claimable = !over && (count >= 3 || clock >= 100);
  const reason = mate ? '' : stalemate ? 'pat' : insufficient ? 'matériel insuffisant'
    : count >= 5 ? 'répétition quintuple' : clock >= 150 ? '75 coups'
    : count >= 3 ? 'triple répétition' : clock >= 100 ? '50 coups' : '';
  return { count, over, mate, claimable, reason };
}
