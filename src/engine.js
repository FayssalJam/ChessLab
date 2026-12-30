// Stockfish 19 (WASM, mono-thread, réseau NNUE léger embarqué) dans un Web Worker.
import { uciLineToSan } from './core.js';

const STARTUP_MS = 15_000;
const NO_PROGRESS_MS = 30_000;
const browserWorker = () => new Worker(import.meta.env.BASE_URL + 'engine/stockfish-19-lite-single.js');

export class Engine {
  constructor(createWorker = browserWorker, { hashMb = 32 } = {}) {
    this.createWorker = createWorker;
    this.hashMb = hashMb;
    this.worker = null;
    this.job = null;
  }

  /**
   * Une seule analyse à la fois. Résout à null sur annulation, rejette en cas
   * de panne. Seules les recherches terminées peuvent réutiliser le Worker.
   */
  analyze(fen, opts = {}, onUpdate) {
    if (this.job) this.stop();
    return new Promise((resolve, reject) => {
      this.job = { fen, opts, onUpdate, resolve, reject, lines: [], depth: 0 };
      this.watch(STARTUP_MS);
      try {
        if (this.worker) {
          this.job.phase = 'ready';
          this.send('isready');
          return;
        }
        const worker = this.worker = this.createWorker();
        worker.onmessage = ({ data }) => {
          if (worker !== this.worker) return;
          try { this.onLine(String(data).trim()); }
          catch (error) { this.fail(error); }
        };
        worker.onerror = worker.onmessageerror = () => {
          if (worker === this.worker) this.fail(new Error('Stockfish indisponible'));
        };
        this.job.phase = 'uci';
        this.send('uci');
      } catch (error) { this.fail(error); }
    });
  }

  watch(ms) {
    const job = this.job;
    clearTimeout(job.timer);
    job.timer = setTimeout(() => {
      if (this.job === job) this.fail(new Error('Stockfish ne répond plus'));
    }, ms);
  }

  // UCI ne renvoie pas d'identifiant de recherche. Après interruption, isoler
  // aussi les messages déjà en file, y compris si la prochaine FEN est la même.
  reset() {
    const job = this.job;
    this.job = null;
    clearTimeout(job?.timer);
    const worker = this.worker;
    this.worker = null;
    worker?.terminate();
    return job;
  }

  stop() {
    this.reset()?.resolve(null);
  }

  fail(error) {
    this.reset()?.reject(error);
  }

  send(cmd) { this.worker.postMessage(cmd); }

  start() {
    const { fen, opts } = this.job;
    this.job.phase = 'search';
    this.watch(opts.movetime ? opts.movetime + 5000 : NO_PROGRESS_MS);
    this.send(`setoption name MultiPV value ${opts.multipv || 1}`);
    if (opts.elo) {
      this.send('setoption name UCI_LimitStrength value true');
      this.send(`setoption name UCI_Elo value ${Math.max(1320, opts.elo)}`);
      // En dessous de 1320 Elo, on dégrade avec le « Skill Level ».
      const skill = opts.elo < 1320 ? Math.max(0, Math.round((opts.elo - 600) / 40)) : 20;
      this.send(`setoption name Skill Level value ${skill}`);
    } else {
      this.send('setoption name UCI_LimitStrength value false');
      this.send('setoption name Skill Level value 20');
    }
    const history = opts.moves?.length ? ' moves ' + opts.moves.join(' ') : '';
    this.send(`position fen ${opts.root || fen}${history}`);
    if (opts.movetime) this.send(`go movetime ${opts.movetime}`);
    else this.send(`go depth ${opts.depth || 16}`);
  }

  onLine(line) {
    const job = this.job;
    if (!job) return;
    if (job.phase === 'uci' && line === 'uciok') {
      job.phase = 'ready';
      this.send(`setoption name Hash value ${this.hashMb}`);
      this.send('isready');
      return;
    }
    if (job.phase === 'ready' && line === 'readyok') return this.start();
    if (job.phase !== 'search') return;

    const count = job.opts.multipv || 1;
    if (line.startsWith('info ')) {
      const info = parseInfo(line, job.fen, count);
      if (!info || info.depth < job.depth) return;
      if (info.depth > job.depth) {
        job.depth = info.depth;
        job.lines = [];
        if (!job.opts.movetime) this.watch(NO_PROGRESS_MS);
      }
      job.lines[info.multipv - 1] = info;
      if (job.lines.filter(Boolean).length === count) job.onUpdate?.(job.lines.slice());
    } else if (line.startsWith('bestmove')) {
      const [, bestmove, ponder] = /^bestmove\s+(\S+)(?:\s+ponder\s+(\S+))?$/.exec(line) || [];
      const moves = ponder ? [bestmove, ponder] : [bestmove];
      const first = job.lines[0];
      // À force limitée le coup joué peut différer de la première variante.
      if (!first || !bestmove || !uciLineToSan(job.fen, moves).length ||
          (!job.opts.elo && bestmove !== first.pv[0])) {
        this.fail(new Error('Réponse Stockfish incomplète ou illégale'));
        return;
      }
      const lines = job.lines.filter(Boolean);
      if (lines.length < count) job.onUpdate?.(lines);
      if (this.job !== job) return;
      clearTimeout(job.timer);
      this.job = null;
      job.resolve({ lines, bestmove });
    }
  }
}

function parseInfo(line, fen, count) {
  const tokens = line.split(/\s+/);
  const pvIndex = tokens.indexOf('pv');
  if (tokens[1] === 'string' || pvIndex < 0 || tokens.includes('lowerbound') || tokens.includes('upperbound')) return null;
  const number = (i) => /^-?\d+$/.test(tokens[i]) && Number.isSafeInteger(+tokens[i]) ? +tokens[i] : null;
  const depth = number(tokens.indexOf('depth') + 1);
  const rank = tokens.indexOf('multipv');
  const multipv = rank < 0 ? 1 : number(rank + 1);
  const si = tokens.indexOf('score');
  const kind = tokens[si + 1], value = number(si + 2);
  if (!(depth > 0) || !(multipv >= 1 && multipv <= count) || si < 0 || value === null ||
      (kind !== 'cp' && kind !== 'mate') || (kind === 'mate' && value === 0)) return null;
  const pv = tokens.slice(pvIndex + 1);
  const san = uciLineToSan(fen, pv);
  if (!san.length) return null;
  const score = { [kind]: fen.split(' ')[1] === 'b' && value ? -value : value };
  return { depth, multipv, score, pv, san };
}

/** Score « Blancs » en centipions (mats ramenés à ±10000). */
export function scoreCp(score) {
  if (score?.mate != null) return score.mate > 0 ? 10000 - score.mate : -10000 - score.mate;
  return score?.cp ?? null;
}

export function fmtScore(score) {
  if (!score) return '';
  if (score.mate != null) return (score.mate > 0 ? '#' : '#-') + Math.abs(score.mate);
  const v = score.cp / 100;
  return (v > 0 ? '+' : '') + v.toFixed(2);
}

/** Probabilité de gain (Blancs) à partir de centipions, formule de Lichess. */
export function winChance(cp) {
  if (!Number.isFinite(cp)) return null;
  const c = Math.max(-1000, Math.min(1000, cp));
  return 1 / (1 + Math.exp(-0.00368208 * c));
}

export const engine = new Engine();
