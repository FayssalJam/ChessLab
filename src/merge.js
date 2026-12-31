// Rapprochement de deux espaces de travail, entrée par entrée. Commun au
// navigateur et au serveur, sans accès au stockage ni au réseau.
import { START_FEN } from './core.js';
import { domains, readGame, snapshot } from './backup.js';
import { MAX_NODES } from './game-session.js';

export const blankWork = () => ({ game: null, repertoire: { w: {}, b: {} }, srs: {}, study: null, exstats: {} });

// L’ordre des clés d’un objet peut changer, celui des coups doit rester identique.
export function canonical(value) {
  return JSON.stringify(value, (_, v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    return Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]]));
  });
}
const equal = (a, b) => canonical(a) === canonical(b);

export function isBlank(domain, value) {
  if (domain === 'game') return !value || (value.fen === START_FEN && !value.moves.length && !value.comment);
  return equal(value, blankWork()[domain]);
}

/* --- Parties --- */

// Le contenu écarte le curseur, la suite consultée et l’orientation.
const content = game => game && { fen: game.fen, comment: game.comment, headers: game.headers, moves: game.moves };
export const sameGame = (a, b) => equal(content(a), content(b));

export function mainLine({ moves }) {
  const first = new Map();
  for (const [i, { parent }] of moves.entries()) if (!first.has(parent)) first.set(parent, i + 1);
  const line = [];
  for (let i = first.get(0); i; i = first.get(i)) line.push(moves[i - 1].uci);
  return line;
}

// Racine, ligne principale et en-têtes d’identification. En cas de doute, deux
// parties restent distinctes. Les variantes et les notes n’entrent pas dans la clé.
const tags = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result', 'UTCDate', 'UTCTime'];
export function gameKey(game) {
  return canonical([game.fen, mainLine(game), tags.map(tag => game.headers[tag] ?? '')]);
}

// Réunit les variantes de deux versions d’une même partie. `kept` garde ses
// annotations, son curseur et son orientation.
export function mergeGames(kept, other) {
  const session = readGame(structuredClone(kept)), source = readGame(structuredClone(other));
  let differs = false;
  function join(node, twin) {
    for (const field of ['comment', 'suffix', 'nag']) {
      if (node[field] === undefined) node[field] = twin[field];
      else if (twin[field] !== undefined && !equal(node[field], twin[field])) differs = true;
    }
    for (const child of twin.children) {
      const known = node.children.find(c => c.uci === child.uci);
      if (known) join(known, child);
      else node.children.push(child);
    }
  }
  join(session.root, source.root);
  session.headers = { ...source.headers, ...session.headers };
  const { idx } = session;
  session.follow(session.line); // la feuille choisie peut avoir reçu une suite
  session.goto(idx);
  const game = snapshot(session, kept.orientation);
  if (game.moves.length > MAX_NODES) throw new Error('Partie trop longue après réunion des variantes.');
  return { game, differs };
}

/* --- Entrées --- */

// Plus petite unité que le joueur reconnaît : une partie, un coup préparé, une
// échéance, une étude ou un exercice. Une position sans coup n’en est pas une.
function entries(work) {
  const map = new Map();
  const add = (path, value, fen) => map.set(path.join('\n'), { path, value, fen });
  if (!isBlank('game', work.game)) add(['game'], work.game);
  for (const side of ['w', 'b']) {
    for (const [key, { fen, mine, replies = [] }] of Object.entries(work.repertoire[side])) {
      if (mine) add(['repertoire', side, key, 'mine'], mine, fen);
      for (const reply of replies) add(['repertoire', side, key, reply.uci], reply, fen);
    }
  }
  if (work.study) add(['study'], work.study);
  for (const domain of ['srs', 'exstats']) {
    for (const [id, value] of Object.entries(work[domain])) add([domain, id], value);
  }
  return map;
}

function put(work, { path: [domain, a, key, move], value, fen }) {
  value = structuredClone(value);
  if (domain === 'game' || domain === 'study') work[domain] = value;
  else if (domain !== 'repertoire') work[domain][a] = value;
  else {
    const node = work.repertoire[a][key] ??= { fen };
    if (move === 'mine') node.mine = value;
    else {
      const replies = node.replies ??= [];
      const index = replies.findIndex(r => r.uci === move);
      if (index < 0) replies.push(value);
      else replies[index] = value;
    }
  }
}

function drop(work, { path: [domain, a, key, move] }, before) {
  if (domain === 'game' || domain === 'study') work[domain] = null;
  else if (domain !== 'repertoire') delete work[domain][a];
  else {
    const node = work.repertoire[a][key];
    if (move === 'mine') delete node.mine;
    else node.replies = node.replies.filter(r => r.uci !== move);
    if (node.mine || node.replies?.length) return;
    const old = before.repertoire[a][key];
    if (old) work.repertoire[a][key] = structuredClone(old);
    else delete work.repertoire[a][key];
  }
}

// Les fréquences d’un coup préparé varient avec la date de calcul. Seuls le
// coup et la note sont un choix du joueur.
const choice = ({ uci, note }) => [uci, note || ''];

export function mergeWork(base, incoming, prefer = 'base') {
  const data = structuredClone(base), known = entries(base);
  const report = Object.fromEntries(domains.map(name => [name, { source: 0, added: 0, same: 0, different: 0 }]));
  let displaced = null;
  for (const [id, entry] of entries(incoming)) {
    const [domain] = entry.path, row = report[domain], mine = known.get(id)?.value, other = entry.value;
    let fate;
    row.source++;
    if (mine === undefined) {
      put(data, entry);
      fate = 'added';
    } else if (domain === 'game' && gameKey(mine) === gameKey(other)) {
      const { game, differs } = prefer === 'incoming' ? mergeGames(other, mine) : mergeGames(mine, other);
      fate = differs ? 'different' : sameGame(game, mine) ? 'same' : 'added';
      data.game = game;
    } else if (domain === 'repertoire' ? equal(choice(mine), choice(other)) : equal(mine, other)) fate = 'same';
    else {
      fate = 'different';
      if (domain === 'game') displaced = prefer === 'incoming' ? mine : other;
      if (prefer === 'incoming') put(data, entry);
    }
    row[fate]++;
  }
  return { data, report, displaced };
}

// Retire l’effet d’une reprise. Une entrée modifiée depuis reste en place.
export function revertWork(current, before, after) {
  const data = structuredClone(current);
  const [now, old, taken] = [current, before, after].map(entries);
  const match = ([domain], a, b) => domain === 'game' ? sameGame(a, b) : equal(a, b);
  let restored = 0, kept = 0;
  for (const id of new Set([...old.keys(), ...taken.keys()])) {
    const { path } = old.get(id) ?? taken.get(id);
    const [a, b, c] = [old, taken, now].map(map => map.get(id)?.value);
    if (match(path, a, b)) continue;
    if (!match(path, b, c)) { kept++; continue; }
    if (a !== undefined) put(data, old.get(id));
    else drop(data, taken.get(id), before);
    restored++;
  }
  return { data, restored, kept };
}
