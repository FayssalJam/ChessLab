// Adaptation des coups de chess.js à toutes les saisies du plateau.
// La session connaît aussi les nulles que la FEN seule ne peut pas établir.
export function playableMoves(chess, { interactive = 'turn', over } = {}) {
  if ((interactive !== 'turn' && interactive !== chess.turn()) || (over ?? chess.isGameOver())) return [];
  return chess.moves({ verbose: true });
}

export function legalDests(moves) {
  const dests = new Map();
  for (const { from, to } of moves) {
    if (!dests.has(from)) dests.set(from, []);
    if (!dests.get(from).includes(to)) dests.get(from).push(to);
  }
  return dests;
}

// Une promotion sans pièce donne quatre choix, jamais une dame par défaut.
export function matchingMoves(moves, input) {
  const text = input.trim().replace(/^0-0(-0)?(?=[+#]?$)/, castle => castle.replaceAll('0', 'O'));
  return moves.filter(({ lan, san, promotion }) => {
    const short = san.replace(/[+#]$/, '');
    return text === lan || text === san || text === short ||
      (promotion && (text === lan.slice(0, 4) || text === short.split('=')[0]));
  });
}

const PIECES = { p: 'pion', n: 'cavalier', b: 'fou', r: 'tour', q: 'dame', k: 'roi' };

export function squareLabel(square, piece) {
  if (!piece) return square + ', vide';
  const feminine = piece.type === 'r' || piece.type === 'q';
  const color = piece.color === 'w' ? (feminine ? 'blanche' : 'blanc') : (feminine ? 'noire' : 'noir');
  return square + ', ' + PIECES[piece.type] + ' ' + color;
}

export function positionLabel(chess, { lastMove, san = '', status }) {
  const parts = [];
  if (lastMove) {
    const [from, to] = lastMove;
    const move = san.startsWith('O-O-O') ? 'Grand roque' : san.startsWith('O-O') ? 'Petit roque'
      : from + (san.includes('x') ? ' prend ' : ' vers ') + to;
    parts.push(move);
    if (san.includes('=')) parts.push('Promotion en ' + PIECES[chess.get(to).type]);
  }
  if (status.mate) parts.push('Échec et mat');
  else if (status.over) {
    parts.push('Nulle' + (status.reason ? ' par ' + status.reason : ''));
  } else {
    if (chess.inCheck()) parts.push('Échec');
    parts.push(chess.turn() === 'w' ? 'Blancs au trait' : 'Noirs au trait');
    if (status.claimable) parts.push('Nulle réclamable');
  }
  return parts.join(' · ');
}
