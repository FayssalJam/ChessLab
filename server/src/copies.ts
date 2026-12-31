import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { Pool, PoolClient } from 'pg';
import { domains, previewBackup } from '../../src/backup.js';
import { ready, transaction } from './database.ts';

function writeCopy<T>(db: Pool, action: (client: PoolClient) => Promise<T>) {
  return transaction(db, async client => {
    if (!await ready(client)) throw new Error('Schéma incompatible.');
    return action(client);
  });
}

// L'ordre des clés d'un objet peut changer, celui des coups doit rester identique.
function fingerprint(data: object) {
  const canonical = JSON.stringify(data, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
  });
  return createHash('sha256').update(canonical).digest();
}

export async function readCopy(db: Pool | PoolClient, owner: string, batchId: string) {
  const result = await db.query<{ version: number, fingerprint: Buffer, content: Record<string, unknown> | null }>(`
    SELECT b.format_version AS version, b.fingerprint,
      json_object_agg(d.domain, d.content) FILTER (WHERE d.domain IS NOT NULL) AS content
    FROM chesslab.migration_batches b
    LEFT JOIN chesslab.migration_domains d USING (owner_id, batch_id)
    WHERE b.owner_id = $1 AND b.batch_id = $2
    GROUP BY b.owner_id, b.batch_id`, [owner, batchId]);
  if (!result.rowCount) return null;
  const { version, content, fingerprint: stored } = result.rows[0];
  const copy = { format: 'ChessLab', version, ...content };
  if (!stored.equals(fingerprint(copy))) throw new Error('Empreinte de la copie incohérente.');
  return copy;
}

// Outil interne sur copie. Le propriétaire n'est jamais fourni par une requête HTTP.
export async function stageCopy(db: Pool, owner: string, sourceId: string, raw: string) {
  const { data, counts } = previewBackup(raw);
  const digest = fingerprint(data);
  return writeCopy(db, async client => {
    const inserted = await client.query<{ batch_id: string }>(`
      INSERT INTO chesslab.migration_batches (owner_id, source_id, format_version, fingerprint)
      VALUES ($1, $2, $3, $4) ON CONFLICT (owner_id, source_id) DO NOTHING
      RETURNING batch_id`, [owner, sourceId, data.version, digest]);
    let batchId: string;
    if (inserted.rowCount) {
      batchId = inserted.rows[0].batch_id;
      for (const domain of domains) {
        await client.query(`
          INSERT INTO chesslab.migration_domains (owner_id, batch_id, domain, content)
          VALUES ($1, $2, $3, $4)`, [owner, batchId, domain, JSON.stringify(data[domain])]);
      }
    } else {
      const existing = await client.query<{ batch_id: string }>(`
        SELECT batch_id FROM chesslab.migration_batches
        WHERE owner_id = $1 AND source_id = $2 AND fingerprint = $3 FOR UPDATE`, [owner, sourceId, digest]);
      if (!existing.rowCount) throw new Error('Conflit de copie. La source a changé.');
      batchId = existing.rows[0].batch_id;
    }
    const restored = await readCopy(client, owner, batchId);
    if (!isDeepStrictEqual(restored, data)) throw new Error('La relecture diffère de la source.');
    return { batchId, counts };
  });
}

export async function removeCopy(db: Pool, owner: string, batchId: string) {
  return writeCopy(db, async client => {
    const result = await client.query(
      'DELETE FROM chesslab.migration_batches WHERE owner_id = $1 AND batch_id = $2', [owner, batchId]);
    return result.rowCount === 1;
  });
}
