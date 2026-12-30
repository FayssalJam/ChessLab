// Vérifie chaque exercice : légalité (chess.js) et qualité des coups de solution (Stockfish).
// Usage : npm run validate
import { Engine, scoreCp } from '../src/engine.js';
import { stockfishWorker } from './stockfish-worker.mjs';
import { Chess } from 'chess.js';
import { ALL_EXERCISES, LESSONS } from '../src/lessons-data.js';
import { OPENINGS } from '../src/openings.js';

function startPosition(ex) {
  const c = new Chess(ex.fen || undefined);
  if (ex.moves) for (const m of ex.moves.split(/\s+/)) c.move(m);
  return c;
}

// Conserver la taille de table du validateur historique (défaut de Stockfish 19).
const eng = new Engine(stockfishWorker, { hashMb: 16 });
let failures = 0;

for (const o of OPENINGS) {
  try { const c = new Chess(); for (const m of o.moves.split(/\s+/)) c.move(m); } catch (e) { failures++; console.log(`✘ ouverture ${o.name} : ${e.message}`); }
}

for (const l of LESSONS) {
  if (!l.example) continue;
  try { const c = new Chess(); for (const m of l.example.split(/\s+/)) c.move(m); } catch (e) { failures++; console.log(`✘ exemple ${l.id} : ${e.message}`); }
}

for (const ex of ALL_EXERCISES) {
  let c;
  try { c = startPosition(ex); } catch (e) { failures++; console.log(`✘ ${ex.id} position invalide : ${e.message}`); continue; }
  const problems = [];
  if (ex.type === 'line') {
    for (let i = 0; i < ex.solution.length; i++) {
      const fen = c.fen();
      let m;
      try { m = c.move(ex.solution[i]); } catch { problems.push(`coup illégal ${ex.solution[i]} (n°${i + 1})`); break; }
      if (i % 2 === 1) continue; // coup adverse : on ne juge pas
      const r = await eng.analyze(fen, { depth: 18 });
      if (r.bestmove === m.lan || c.isCheckmate()) continue;
      // Comparer les deux scores blancs du point de vue du joueur.
      const sign = m.color === 'w' ? 1 : -1;
      const best = sign * scoreCp(r.lines[0].score);
      const mine = c.isDraw() ? 0 : sign * scoreCp((await eng.analyze(c.fen(), { depth: 16 })).lines[0].score);
      const diff = best - mine;
      if (diff > 60 && !(best > 9000 && mine > 9000)) problems.push(`${m.san} n'est pas le meilleur (moteur : ${r.bestmove}, écart ${diff}cp)`);
    }
    if (!problems.length && ex.solution.at(-1).includes('#') && !c.isCheckmate()) problems.push('la ligne devait finir par un mat');
  } else if (ex.type === 'best') {
    const r = await eng.analyze(c.fen(), { depth: 18, multipv: 3 });
    const sign = c.turn() === 'w' ? 1 : -1;
    console.log(`  · ${ex.id} meilleurs coups : ${r.lines.map((x) => x.pv[0] + ' (' + (x.score.mate != null ? '#' + sign * x.score.mate : sign * x.score.cp) + ')').join(', ')}`);
  } else if (ex.type === 'play') {
    const r = await eng.analyze(c.fen(), { depth: 20 });
    const s = (c.turn() === 'w' ? 1 : -1) * scoreCp(r.lines[0].score);
    if (ex.goal === 'draw' && Math.abs(s) > 150) problems.push(`objectif nulle mais éval ${s}`);
    if ((ex.goal === 'win' || ex.goal === 'mate') && s < 300) problems.push(`objectif gain mais éval ${s}`);
    console.log(`  · ${ex.id} éval initiale ${s}`);
  }
  if (problems.length) { failures++; console.log(`✘ ${ex.id} « ${ex.title} » : ${problems.join(' ; ')}`); }
  else console.log(`✔ ${ex.id} « ${ex.title} »`);
}
eng.stop();
console.log(failures ? `\n${failures} problème(s)` : '\nTous les exercices sont valides.');
process.exit(failures ? 1 : 0);
