import type { Pool, PoolClient } from 'pg';
import { readGame, validateDomain } from '../../src/backup.js';
import { gameKey, isBlank, mainLine, mergeGames, sameGame } from '../../src/merge.js';
import { formatLine } from '../../src/core.js';
import { fingerprint } from './copies.ts';
import { transaction } from './database.ts';
import { ApiError, exactly, isUuid } from './errors.ts';

type Game = { fen: string, headers: Record<string, string>, moves: object[], comment?: string };
type Row = { id: string, revision: number, side: string | null, content: Game };
export type Kept = { id: string, revision: number, before: { content: Game, side: string | null } | null, displaced?: boolean };

const PAGE = 20;

export function checkGame(game: unknown): Game {
  try { validateDomain('game', game); }
  catch { throw new ApiError(422, 'INVALID_GAME'); }
  if (isBlank('game', game)) throw new ApiError(422, 'EMPTY_GAME');
  return game as Game;
}
function checkSide(side: unknown) {
  if (side !== null && side !== 'w' && side !== 'b' && side !== '-') throw new ApiError(422, 'INVALID_INPUT');
  return side as string | null;
}

// Ce que la liste affiche, sans relire chaque partie.
function summary(game: Game) {
  const sans: string[] = [];
  type Node = { san: string, children: Node[] };
  const root = readGame(structuredClone(game)).root as unknown as Node;
  let node: Node | undefined = root.children[0];
  for (; node && sans.length < 6; node = node.children[0]) sans.push(node.san);
  const text = (tag: string) => (game.headers[tag] ?? '').slice(0, 80);
  return {
    white: text('White'), black: text('Black'), date: text('UTCDate') || text('Date'), result: text('Result'),
    event: text('Event'), start: formatLine(game.fen, sans), plies: mainLine(game).length, moves: game.moves.length,
  };
}

async function write(client: PoolClient, owner: string, row: Row) {
  await client.query(`
    UPDATE chesslab.games SET content = $3, summary = $4, side = $5, revision = $6, updated_at = now()
    WHERE owner_id = $1 AND id = $2`,
  [owner, row.id, JSON.stringify(row.content), JSON.stringify(summary(row.content)), row.side, row.revision]);
}

// Crée la partie ou retrouve celle qui porte la même empreinte, verrouillée.
async function claim(client: PoolClient, owner: string, game: Game, side: string | null) {
  const key = fingerprint(gameKey(game));
  const created = await client.query<{ id: string }>(`
    INSERT INTO chesslab.games (owner_id, fingerprint, side, content, summary)
    VALUES ($1, $2, $3, $4, $5) ON CONFLICT (owner_id, fingerprint) DO NOTHING RETURNING id`,
  [owner, key, side, JSON.stringify(game), JSON.stringify(summary(game))]);
  if (created.rowCount) return { id: created.rows[0].id, known: null };
  const { rows: [known] } = await client.query<Row>(`
    SELECT id, revision, side, content FROM chesslab.games
    WHERE owner_id = $1 AND fingerprint = $2 FOR UPDATE`, [owner, key]);
  return { id: known.id, known };
}

function join(kept: Game, other: Game) {
  try { return mergeGames(kept, other) as { game: Game, differs: boolean }; }
  catch { throw new ApiError(422, 'GAME_TOO_LONG'); }
}

// Reprise ou partie écartée par un choix. Les annotations déjà enregistrées restent.
export async function keepGame(client: PoolClient, owner: string, game: Game, side: string | null): Promise<Kept | null> {
  const { id, known } = await claim(client, owner, game, side);
  if (!known) return { id, revision: 1, before: null };
  const { game: content } = join(known.content, game);
  if (sameGame(content, known.content)) return null;
  const revision = known.revision + 1;
  await write(client, owner, { id, revision, side: known.side, content });
  return { id, revision, before: { content: known.content, side: known.side } };
}

// Annule un ajout de reprise si la partie n'a pas changé depuis.
export async function releaseGame(client: PoolClient, owner: string, { id, revision, before }: Kept) {
  if (!before) {
    return (await client.query('DELETE FROM chesslab.games WHERE owner_id = $1 AND id = $2 AND revision = $3',
      [owner, id, revision])).rowCount === 1;
  }
  const { rowCount } = await client.query(
    'SELECT FROM chesslab.games WHERE owner_id = $1 AND id = $2 AND revision = $3 FOR UPDATE', [owner, id, revision]);
  if (rowCount) await write(client, owner, { id, revision: revision + 1, ...before });
  return rowCount === 1;
}

export function library(db: Pool) {
  // Le repère porte la date et l'identifiant. Il reste valable si la partie disparaît.
  async function list(owner: string, after: string | null) {
    const [, moment = null, last = null] = after?.match(/^(\d{1,16})_([0-9a-f-]{36})$/) ?? [];
    if (after !== null && !isUuid(last)) throw new ApiError(422, 'INVALID_INPUT');
    const { rows } = await db.query(`
      SELECT id, side, revision, summary, updated_at AS "updatedAt",
        (extract(epoch FROM updated_at) * 1000000)::bigint AS moment
      FROM chesslab.games
      WHERE owner_id = $1 AND ($2::bigint IS NULL OR
        (updated_at, id) < ('epoch'::timestamptz + $2::bigint * interval '1 microsecond', $3::uuid))
      ORDER BY updated_at DESC, id DESC LIMIT $4`, [owner, moment, last, PAGE + 1]);
    const games = rows.slice(0, PAGE).map(({ summary, moment: _, ...row }) => ({ ...row, ...summary }));
    const { moment: until, id } = rows[PAGE - 1] ?? {};
    return { games, next: rows.length > PAGE ? `${until}_${id}` : null };
  }

  async function read(owner: string, id: string) {
    const { rows } = await db.query<Row>(
      'SELECT id, revision, side, content FROM chesslab.games WHERE owner_id = $1 AND id = $2', [owner, id]);
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND');
    return rows[0];
  }

  // Les variantes nouvelles s'ajoutent. Une annotation contradictoire demande un choix.
  async function save(owner: string, body: unknown) {
    exactly(body, ['game', 'side']);
    const game = checkGame(body.game), side = checkSide(body.side);
    return transaction(db, async client => {
      const { id, known } = await claim(client, owner, game, side);
      if (!known) return { status: 201, body: { id, revision: 1, outcome: 'created' } };
      const { game: content, differs } = join(game, known.content);
      if (differs) throw new ApiError(409, 'GAME_DIFFERS', { id, revision: known.revision });
      const outcome = sameGame(content, known.content) ? 'known' : 'completed';
      // Toujours une nouvelle révision. L'annulation d'une reprise laisse alors en place
      // une partie que le joueur a lui-même enregistrée depuis.
      const revision = known.revision + 1;
      await write(client, owner, { id, side: side ?? known.side, content, revision });
      return { status: 200, body: { id, revision, outcome } };
    });
  }

  async function replace(owner: string, id: string, body: unknown) {
    exactly(body, ['game', 'side', 'revision']);
    const game = checkGame(body.game), side = checkSide(body.side);
    return transaction(db, async client => {
      const { rows: [known] } = await client.query<Row>(`
        SELECT id, revision, side, content FROM chesslab.games
        WHERE owner_id = $1 AND id = $2 FOR UPDATE`, [owner, id]);
      if (!known) throw new ApiError(404, 'NOT_FOUND');
      if (known.revision !== body.revision) throw new ApiError(412, 'REVISION_CHANGED', { revision: known.revision });
      if (gameKey(game) !== gameKey(known.content)) throw new ApiError(422, 'OTHER_GAME');
      const revision = known.revision + 1;
      await write(client, owner, { id, revision, side: side ?? known.side, content: join(game, known.content).game });
      return { id, revision, outcome: 'completed' };
    });
  }

  async function remove(owner: string, id: string) {
    const { rowCount } = await db.query('DELETE FROM chesslab.games WHERE owner_id = $1 AND id = $2', [owner, id]);
    if (!rowCount) throw new ApiError(404, 'NOT_FOUND');
  }

  return { list, read, save, replace, remove };
}
