// Parcours du graphe, commun au répertoire actif et à l’aperçu d’une sauvegarde.
import { Chess } from 'chess.js';
import { START_FEN, posKey } from './core.js';

export function child(fen, uci) {
  const c = new Chess(fen);
  c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return c.fen();
}

function choices(graphNodes, color, fen) {
  const node = graphNodes[posKey(fen)];
  if (!node) return [];
  if (fen.split(' ')[1] === color) return node.mine ? [node.mine] : [];
  return node.replies || [];
}

// Retrouver aussi les fragments construits depuis une FEN. Le parcours global
// ne sert qu'à repérer les composantes, jamais à élaguer leurs variantes.
export function rootsOf(graphNodes, color) {
  const graph = new Map();
  const incoming = new Set();
  for (const [key, { fen }] of Object.entries(graphNodes)) {
    const moves = choices(graphNodes, color, fen);
    if (!moves.length) continue;
    const targets = moves.map(m => posKey(child(fen, m.uci)));
    graph.set(key, targets);
    for (const target of targets) incoming.add(target);
  }
  const roots = [];
  const visited = new Set();
  function addRoot(key) {
    if (!graph.has(key) || visited.has(key)) return;
    roots.push(graphNodes[key].fen);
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

export function treeOf(graphNodes, color, startFen = START_FEN) {
  const ancestors = new Set();
  let nodes = 0;
  function walk(fen) {
    const key = posKey(fen);
    if (ancestors.has(key)) return [];
    const moves = choices(graphNodes, color, fen);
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

export function linesOf(graphNodes, color, startFen = START_FEN) {
  const out = [];
  function walk(nodes, path) {
    if (!nodes.length && path.length) out.push(path);
    for (const n of nodes) walk(n.children, [...path, n]);
  }
  walk(treeOf(graphNodes, color, startFen), []);
  return out;
}

export function lineId(color, line) {
  const root = line[0]?.fen;
  const scope = root && root !== START_FEN ? root + ':' : '';
  return color + ':' + scope + line.map((n) => n.uci).join(' ');
}
