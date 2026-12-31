import type { Pool, PoolClient } from 'pg';
import { domains, previewBackup, validateDomain } from '../../src/backup.js';
import { blankWork, canonical, isBlank, mergeWork, revertWork, sameGame } from '../../src/merge.js';
import { fingerprint } from './copies.ts';
import { transaction } from './database.ts';
import { ApiError, exactly, isUuid } from './errors.ts';
import { keepGame, releaseGame, type Kept } from './library.ts';

type Documents = Record<string, { revision: number, content?: unknown }>;
type Work = Record<string, unknown>;

function objectOf(value: unknown, check: (item: unknown) => boolean) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      !Object.entries(value).every(([name, item]) => domains.includes(name) && check(item))) {
    throw new ApiError(422, 'INVALID_INPUT');
  }
  return value as Record<string, any>;
}

// Le verrou de l'espace ordonne synchronisation, reprise et annulation d'un compte.
async function lock(client: PoolClient, owner: string) {
  const { rows } = await client.query<{ id: string }>(
    'SELECT id FROM chesslab.sync_spaces WHERE owner_id = $1 FOR UPDATE', [owner]);
  if (!rows.length) throw new ApiError(409, 'SYNC_DISABLED');
  return rows[0].id;
}

async function load(client: PoolClient, owner: string) {
  const { rows } = await client.query<{ domain: string, revision: number, content: unknown }>(
    'SELECT domain, revision, content FROM chesslab.sync_documents WHERE owner_id = $1', [owner]);
  const work: Work = blankWork(), revisions: Record<string, number> = {};
  for (const { domain, revision, content } of rows) {
    work[domain] = content;
    revisions[domain] = revision;
  }
  return { work, revisions };
}

async function write(client: PoolClient, owner: string, domain: string, content: unknown) {
  const { rows } = await client.query<{ revision: number }>(`
    INSERT INTO chesslab.sync_documents AS d (owner_id, domain, revision, content) VALUES ($1, $2, 1, $3)
    ON CONFLICT (owner_id, domain) DO UPDATE SET revision = d.revision + 1, content = excluded.content, updated_at = now()
    RETURNING revision`, [owner, domain, JSON.stringify(content)]);
  return rows[0].revision;
}

async function writeChanges(client: PoolClient, owner: string, from: Work, to: Work) {
  try { previewBackup(JSON.stringify({ format: 'ChessLab', version: 1, ...to })); }
  catch { throw new ApiError(422, 'INVALID_RESULT'); }
  for (const name of domains) {
    if (canonical(from[name]) !== canonical(to[name])) await write(client, owner, name, to[name]);
  }
}

export function sync(db: Pool) {
  async function enable(owner: string) {
    await db.query('INSERT INTO chesslab.sync_spaces (owner_id) VALUES ($1) ON CONFLICT DO NOTHING', [owner]);
  }
  async function disable(owner: string) {
    await db.query('DELETE FROM chesslab.sync_spaces WHERE owner_id = $1', [owner]);
  }

  // `base` donne les révisions connues de l'appareil, `changes` ses domaines modifiés.
  // Une écriture demande la révision courante. Tout écart est renvoyé avec son contenu.
  async function exchange(owner: string, body: unknown) {
    exactly(body, ['space', 'base', 'changes']);
    const base = objectOf(body.base, n => Number.isSafeInteger(n) && (n as number) >= 0);
    const changes = objectOf(body.changes, () => true);
    if (body.space !== null && !isUuid(body.space)) throw new ApiError(422, 'INVALID_INPUT');
    for (const [name, content] of Object.entries(changes)) {
      try { validateDomain(name, content); }
      catch { throw new ApiError(422, 'INVALID_DATA', { domain: name }); }
    }
    return transaction(db, async client => {
      const space = await lock(client, owner);
      const { work, revisions } = await load(client, owner);
      const documents: Documents = {}, conflicts: string[] = [];
      for (const name of domains) {
        const revision = revisions[name] ?? 0;
        const matches = space === body.space && (base[name] ?? 0) === revision;
        if (!Object.hasOwn(changes, name)) {
          if (revision) documents[name] = matches ? { revision } : { revision, content: work[name] };
        } else if (matches || !revision) documents[name] = { revision: await write(client, owner, name, changes[name]) };
        else {
          documents[name] = { revision, content: work[name] };
          conflicts.push(name);
        }
      }
      return { space, documents, conflicts };
    });
  }

  // L'aperçu est calculé dans le navigateur, avant l'accord du joueur et sans envoi.
  // Le serveur refait le rapprochement sur les révisions qui ont servi à l'aperçu.
  async function bringIn(owner: string, body: unknown) {
    exactly(body, ['sourceId', 'side', 'prefer', 'space', 'base', 'file']);
    const { sourceId, side, prefer } = body;
    const base = objectOf(body.base, n => Number.isSafeInteger(n) && (n as number) >= 0);
    if (!isUuid(sourceId) || !['account', 'device'].includes(prefer) ||
        ![null, 'w', 'b', '-'].includes(side)) throw new ApiError(422, 'INVALID_INPUT');
    let source: Work;
    try { source = previewBackup(JSON.stringify(body.file)).data; }
    catch { throw new ApiError(422, 'INVALID_DATA'); }
    const digest = fingerprint(source);
    return transaction(db, async client => {
      const space = await lock(client, owner);
      const { work: before, revisions } = await load(client, owner);
      let result;
      try { result = mergeWork(before, source, prefer === 'device' ? 'incoming' : 'base'); }
      catch { throw new ApiError(422, 'INVALID_RESULT'); }
      const { data: after, report, displaced } = result;
      const games: Kept[] = [];
      // La partie de l'appareil rejoint la bibliothèque, celle du compte aussi si elle cède la place.
      const sheltered = prefer === 'device' ? displaced : null;
      for (const [game, camp] of [[source.game, side], [sheltered, null]]) {
        if (isBlank('game', game)) continue;
        const kept = await keepGame(client, owner, game, camp);
        if (kept) games.push({ ...kept, displaced: game === sheltered });
      }
      // Une reprise déjà faite, ou dont la réponse s'est perdue, n'a plus rien à ajouter.
      if (!games.length && domains.every(name => name === 'game'
        ? sameGame(before.game, after.game) : canonical(before[name]) === canonical(after[name]))) {
        const { rows: [earlier] } = await client.query(`
          SELECT id, report, created_at AS "createdAt" FROM chesslab.imports
          WHERE owner_id = $1 AND source_id = $2 AND fingerprint = $3
          ORDER BY created_at DESC LIMIT 1`, [owner, sourceId, digest]);
        if (earlier) return { status: 200, body: { ...earlier, repeated: true } };
      }
      if (space !== body.space || domains.some(name => (base[name] ?? 0) !== (revisions[name] ?? 0))) {
        throw new ApiError(409, 'ACCOUNT_CHANGED');
      }
      await writeChanges(client, owner, before, after);
      const summary = { ...report, library: games.length };
      const { rows: [{ id }] } = await client.query<{ id: string }>(`
        INSERT INTO chesslab.imports (owner_id, source_id, fingerprint, source, before, after, games, report)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [owner, sourceId, digest, ...[source, before, after, games, summary].map(v => JSON.stringify(v))]);
      return { status: 201, body: { id, report: summary, repeated: false } };
    });
  }

  async function imports(owner: string) {
    const { rows } = await db.query(`
      SELECT id, report, created_at AS "createdAt" FROM chesslab.imports
      WHERE owner_id = $1 ORDER BY created_at DESC, id LIMIT 20`, [owner]);
    return { imports: rows };
  }

  async function undo(owner: string, id: string) {
    return transaction(db, async client => {
      await lock(client, owner);
      const { rows: [batch] } = await client.query<{ before: Work, after: Work, games: Kept[] }>(`
        DELETE FROM chesslab.imports WHERE owner_id = $1 AND id = $2 RETURNING before, after, games`, [owner, id]);
      if (!batch) throw new ApiError(404, 'NOT_FOUND');
      const { work } = await load(client, owner);
      const { data, restored, kept } = revertWork(work, batch.before, batch.after);
      await writeChanges(client, owner, work, data);
      let retained = 0;
      for (const game of batch.games) {
        // La partie écartée du plateau n'a peut-être plus d'autre copie.
        const needed = game.displaced && !sameGame(data.game, batch.before.game);
        if (needed || !await releaseGame(client, owner, game)) retained++;
      }
      return { restored, kept, games: batch.games.length - retained, gamesKept: retained };
    });
  }

  return { enable, disable, exchange, bringIn, imports, undo };
}
