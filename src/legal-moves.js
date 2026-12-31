// Liste complète des coups légaux, jointe aux statistiques quand elles existent.
// Une source ne retire jamais un coup, et un coup qu'elle omet ne vaut pas zéro.
import { Chess } from 'chess.js';

const ORDER = 'pnbrqk';
const games = x => x.white + x.draws + x.black;

/**
 * États d'une ligne :
 * unknown  · statistiques absentes (hors ligne, accès refusé, en attente)
 * none     · la source ne connaît aucune partie dans cette position
 * unlisted · la source connaît la position mais ne détaille pas ce coup
 * known    · effectif communiqué, ou zéro prouvé quand les coups cités épuisent le total
 */
export function legalTable(fen, data) {
  const legal = new Chess(fen).moves({ verbose: true })
    .sort((a, b) => ORDER.indexOf(a.piece) - ORDER.indexOf(b.piece) || a.san.localeCompare(b.san));
  const color = fen.split(' ')[1];
  const total = data ? games(data) : null;
  const listed = data ? data.moves.reduce((sum, m) => sum + games(m), 0) : 0;
  const consistent = !data || (listed <= total && !data.anomalies);
  const residual = data && consistent ? total - listed : null;
  const counts = new Map((data?.moves ?? []).map(m => [m.uci, m]));
  const rows = legal.map(({ lan: uci, san }) => {
    const row = { uci, san, state: 'unknown', games: null, share: null, score: null };
    const m = counts.get(uci);
    if (!data) return row;
    if (m) {
      const n = games(m);
      return { ...row, state: 'known', games: n, share: consistent && total ? n / total : null,
        score: n ? ((color === 'w' ? m.white : m.black) + m.draws / 2) / n : null };
    }
    if (!total && consistent) return { ...row, state: 'none' };
    if (residual === 0) return { ...row, state: 'known', games: 0, share: 0 };
    return { ...row, state: 'unlisted' };
  });
  rows.sort((a, b) => (b.games ?? -1) - (a.games ?? -1));
  return { rows, total, listed: counts.size, residual, consistent };
}
