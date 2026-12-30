// Répertoire d'ouvertures : mes coups (un par position) + réponses adverses les plus fréquentes à mon niveau.
import { Chess } from 'chess.js';
import { renderPgn } from './game-session.js';
import { START_FEN, posKey } from './core.js';
import { compare, explore, total } from './explorer.js';
import { myBands, restore, store } from './settings.js';

const KEY = 'cc.repertoire.v1';

export const rep = restore(KEY, { w: {}, b: {} });
// rep[color][posKey] = { fen, mine?: {uci, san, note}, replies?: [{uci, san, share, score}] }

export function saveRep() { store(KEY, rep); }

export function setMine(color, fen, uci, san, extra = {}) {
  const k = posKey(fen);
  rep[color][k] = { ...(rep[color][k] || {}), fen, mine: { uci, san, ...extra } };
  saveRep();
}
export function removeMine(color, fen) {
  const k = posKey(fen);
  if (rep[color][k]) delete rep[color][k].mine;
  saveRep();
}
export function mineAt(color, fen) {
  const n = rep[color][posKey(fen)];
  return n && n.mine ? n.mine : null;
}
export function clearRep(color) { rep[color] = {}; saveRep(); }

function child(fen, uci) {
  const c = new Chess(fen);
  c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return c.fen();
}

/**
 * Construit automatiquement un répertoire pour `color`.
 * À mon tour : le coup le mieux classé (score aux niveaux supérieurs + à mon niveau).
 * Au tour adverse : les réponses qui couvrent `coverage` des parties à mon niveau.
 */
export async function buildRepertoire(color, opts, onProgress, signal) {
  const { maxPly = 12, coverage = 0.8, minShare = 0.07, maxReplies = 4, maxNodes = 150, startFen = START_FEN, keepExisting = true } = opts;
  const queue = [{ fen: startFen, ply: 0 }];
  const seen = new Set();
  let done = 0;
  while (queue.length && done < maxNodes) {
    if (signal && signal.aborted) break;
    const { fen, ply } = queue.shift();
    const k = posKey(fen);
    if (seen.has(k) || ply >= maxPly) continue;
    seen.add(k);
    const turn = fen.split(' ')[1];
    done++;
    onProgress && onProgress({ done, queued: queue.length, maxNodes, fen });
    if (turn === color) {
      let mine = keepExisting ? mineAt(color, fen) : null;
      if (!mine) {
        const cmp = await compare(fen);
        if (!cmp.best) continue; // plus assez de parties : fin de la ligne
        const b = cmp.best;
        mine = { uci: b.uci, san: b.san, highScore: b.highScore, myScore: b.myScore, auto: true };
        rep[color][k] = { ...(rep[color][k] || {}), fen, mine };
      }
      queue.push({ fen: child(fen, mine.uci), ply: ply + 1 });
    } else {
      const data = await explore(fen, { ratings: myBands() });
      const n = total(data);
      if (!n) continue;
      const replies = [];
      let cum = 0;
      for (const m of data.moves) {
        const share = total(m) / n;
        if (replies.length >= maxReplies || share < minShare || cum >= coverage) break;
        cum += share;
        const opScore = (turn === 'w' ? m.white : m.black) + m.draws / 2;
        replies.push({ uci: m.uci, san: m.san, share, games: total(m), score: opScore / total(m) });
      }
      rep[color][k] = { ...(rep[color][k] || {}), fen, replies };
      for (const r of replies) queue.push({ fen: child(fen, r.uci), ply: ply + 1 });
    }
    saveRep();
  }
  saveRep();
  return done;
}

function choices(color, fen) {
  const node = rep[color][posKey(fen)];
  if (!node) return [];
  if (fen.split(' ')[1] === color) return node.mine ? [node.mine] : [];
  return node.replies || [];
}

// Retrouver aussi les fragments construits depuis une FEN. Le parcours global
// ne sert qu'à repérer les composantes, jamais à élaguer leurs variantes.
export function rootsOf(color) {
  const graph = new Map();
  const incoming = new Set();
  for (const [key, { fen }] of Object.entries(rep[color])) {
    const moves = choices(color, fen);
    if (!moves.length) continue;
    const targets = moves.map(m => posKey(child(fen, m.uci)));
    graph.set(key, targets);
    for (const target of targets) incoming.add(target);
  }
  const roots = [];
  const visited = new Set();
  function addRoot(key) {
    if (!graph.has(key) || visited.has(key)) return;
    roots.push(rep[color][key].fen);
    const stack = [key];
    while (stack.length) {
      const current = stack.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      stack.push(...(graph.get(current) || []));
    }
  }
  addRoot(posKey(START_FEN));
  for (const key of graph.keys()) if (!incoming.has(key)) addRoot(key);
  for (const key of graph.keys()) addRoot(key); // cycles isolés
  return roots;
}

export function treeOf(color, startFen = START_FEN) {
  const ancestors = new Set();
  let nodes = 0;
  function walk(fen) {
    const key = posKey(fen);
    if (ancestors.has(key)) return [];
    const moves = choices(color, fen);
    if (!moves.length) return [];
    if (ancestors.size >= 600 || (nodes += moves.length) > 10000) {
      throw new Error('Cet arbre est trop grand. Sélectionnez une branche plus courte.');
    }
    ancestors.add(key);
    const result = moves.map(info => {
      const after = child(fen, info.uci);
      return { fen, after, san: info.san, uci: info.uci, mine: fen.split(' ')[1] === color,
        info, comment: info.note, children: walk(after) };
    });
    ancestors.delete(key);
    return result;
  }
  return walk(startFen);
}

export function linesOf(color, startFen = START_FEN) {
  const out = [];
  function walk(nodes, path) {
    if (!nodes.length && path.length) out.push(path);
    for (const n of nodes) walk(n.children, [...path, n]);
  }
  walk(treeOf(color, startFen), []);
  return out;
}

export function toPgn(color, startFen = START_FEN) {
  return renderPgn(startFen, treeOf(color, startFen), {
    Event: `Répertoire ${color === 'w' ? 'Blancs' : 'Noirs'} - ChessLab`,
    White: '?', Black: '?', Result: '*',
  });
}
// --- Révision espacée (Leitner) par ligne ---------------------------------
const SRS_KEY = 'cc.srs.v1';
const srs = restore(SRS_KEY, {});
const INTERVAL = [0, 1, 3, 7, 16, 35]; // jours
export function lineId(color, line) {
  const root = line[0]?.fen;
  const scope = root && root !== START_FEN ? root + ':' : '';
  return color + ':' + scope + line.map((n) => n.uci).join(' ');
}
export function srsGet(id) { return srs[id] || { box: 0, due: 0 }; }
export function srsUpdate(id, ok) {
  const s = srsGet(id);
  const box = ok ? Math.min(INTERVAL.length - 1, s.box + 1) : 0;
  srs[id] = { box, due: Date.now() + INTERVAL[box] * 86400000 };
  store(SRS_KEY, srs);
}
export function pickLine(color, startFen = START_FEN) {
  const lines = linesOf(color, startFen);
  if (!lines.length) return null;
  const now = Date.now();
  const scored = lines.map((l) => ({ l, s: srsGet(lineId(color, l)) }));
  const due = scored.filter((x) => x.s.due <= now);
  const pool = due.length ? due : scored;
  pool.sort((a, b) => a.s.box - b.s.box || a.s.due - b.s.due);
  const top = pool.slice(0, Math.max(1, Math.ceil(pool.length / 3)));
  return top[Math.floor(Math.random() * top.length)].l;
}
export function srsStats(color, startFen = START_FEN) {
  const lines = linesOf(color, startFen);
  const now = Date.now();
  let due = 0, mastered = 0;
  for (const l of lines) { const s = srsGet(lineId(color, l)); if (s.due <= now) due++; if (s.box >= 3) mastered++; }
  return { total: lines.length, due, mastered };
}
