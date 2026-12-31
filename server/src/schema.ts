import { readFile } from 'node:fs/promises';
import type { Pool } from 'pg';
import { schemaVersion, transaction } from './database.ts';

export async function migrate(db: Pool, direction: string) {
  if (direction !== 'up' && direction !== 'down') throw new Error('Sens de migration inconnu.');
  const scripts = ['001_copies', '002_accounts', '003_library'];
  return transaction(db, async client => {
    // Une seule installation ou désinstallation à la fois, même entre processus.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('chesslab.schema'))");
    const { rows } = await client.query("SELECT to_regnamespace('chesslab') IS NOT NULL AS installed");
    const version = rows[0].installed ? await schemaVersion(client) : 0;
    if (version < 0) throw new Error('Schéma incompatible.');
    const steps = direction === 'up' ? scripts.slice(version) : scripts.slice(0, version).reverse();
    for (const step of steps) {
      const file = new URL(`../migrations/${step}.${direction}.sql`, import.meta.url);
      await client.query(await readFile(file, 'utf8'));
    }
    return steps.length > 0;
  });
}
