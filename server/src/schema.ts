import { readFile } from 'node:fs/promises';
import type { Pool } from 'pg';
import { ready, transaction } from './database.ts';

export async function migrate(db: Pool, direction: string) {
  if (direction !== 'up' && direction !== 'down') throw new Error('Sens de migration inconnu.');
  const script = direction === 'up' ? '001_copies.up.sql' : '001_copies.down.sql';
  const sql = await readFile(new URL('../migrations/' + script, import.meta.url), 'utf8');
  return transaction(db, async client => {
    // Une seule installation ou désinstallation à la fois, même entre processus.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('chesslab.schema'))");
    const { rows } = await client.query("SELECT to_regnamespace('chesslab') IS NOT NULL AS installed");
    const installed = rows[0].installed;
    if (installed && !await ready(client)) throw new Error('Schéma incompatible.');
    if (installed === (direction === 'up')) return false;
    await client.query(sql);
    return true;
  });
}
