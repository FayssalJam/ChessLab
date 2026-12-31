// Répertoire d'ouvertures : mes coups (un par position) + réponses adverses les plus fréquentes à mon niveau.
import * as graph from './repertoire-tree.js';
import { renderPgn } from './game-session.js';
import { START_FEN, posKey } from './core.js';
import { compare, explore, total } from './explorer.js';
import { myBands } from './settings.js';
import { local } from './local-data.js';

export const { lineId } = graph;
export const rep = local.data.repertoire;
// rep[color][posKey] = { fen, mine?: {uci, san, note}, replies?: [{uci, san, share, score}] }

export function saveRep() { local.save('repertoire', rep); }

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
        const cmp = await compare(fen, { patient: true, signal });
        if (!cmp.best) continue; // plus assez de parties : fin de la ligne
        const b = cmp.best;
        mine = { uci: b.uci, san: b.san, highScore: b.highScore, myScore: b.myScore, auto: true };
        rep[color][k] = { ...(rep[color][k] || {}), fen, mine };
      }
      queue.push({ fen: graph.child(fen, mine.uci), ply: ply + 1 });
    } else {
      const data = await explore(fen, { patient: true, signal, ratings: myBands() });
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
      for (const r of replies) queue.push({ fen: graph.child(fen, r.uci), ply: ply + 1 });
    }
    saveRep();
  }
  saveRep();
  return done;
}

export const rootsOf = color => graph.rootsOf(rep[color], color);
export const treeOf = (color, fen) => graph.treeOf(rep[color], color, fen);
export const linesOf = (color, fen) => graph.linesOf(rep[color], color, fen);

export function toPgn(color, startFen = START_FEN) {
  return renderPgn(startFen, treeOf(color, startFen), {
    Event: `Répertoire ${color === 'w' ? 'Blancs' : 'Noirs'} - ChessLab`,
    White: '?', Black: '?', Result: '*',
  });
}
// --- Révision espacée (Leitner) par ligne ---------------------------------
const srs = local.data.srs;
const INTERVAL = [0, 1, 3, 7, 16, 35]; // jours
export function srsGet(id) { return srs[id] || { box: 0, due: 0 }; }
export function srsUpdate(id, ok) {
  const s = srsGet(id);
  const box = ok ? Math.min(INTERVAL.length - 1, s.box + 1) : 0;
  srs[id] = { box, due: Date.now() + INTERVAL[box] * 86400000 };
  local.save('srs', srs);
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
