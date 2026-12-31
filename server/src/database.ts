import { Pool, type PoolClient, type PoolConfig } from 'pg';

export function portNumber(value: string) {
  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) throw new Error('Port invalide.');
  return port;
}

export function databaseConfig(env: NodeJS.ProcessEnv): PoolConfig {
  const { PGHOST: host, PGDATABASE: database, PGUSER: user } = env;
  if (!host || !(host.startsWith('/') || ['127.0.0.1', '::1', 'localhost'].includes(host))
    || !database?.trim() || !user?.trim()) {
    throw new Error('Préciser PGHOST local, PGDATABASE et PGUSER.');
  }
  return {
    host, database, user, port: portNumber(env.PGPORT ?? '5432'),
    max: 5, connectionTimeoutMillis: 2000, statement_timeout: 5000,
    query_timeout: 7000, idle_in_transaction_session_timeout: 10000,
  };
}

export function openDatabase(env = process.env) {
  const pool = new Pool(databaseConfig(env));
  // Une perte de connexion inactive ne doit pas arrêter l'API ni exposer le diagnostic SQL.
  pool.on('error', () => console.error('Connexion PostgreSQL interrompue.'));
  return pool;
}

export async function schemaVersion(db: Pool | PoolClient) {
  const result = await db.query<{ version: number }>(`
    SELECT CASE WHEN min(version) = 1
      AND to_regclass('chesslab.migration_batches') IS NOT NULL
      AND to_regclass('chesslab.migration_domains') IS NOT NULL
      THEN CASE WHEN count(*) = 1 THEN 1
        WHEN count(*) = 2 AND max(version) = 2
          AND to_regclass('chesslab.users') IS NOT NULL
          AND to_regclass('chesslab.sessions') IS NOT NULL THEN 2
        ELSE -1 END
      ELSE -1 END AS version
    FROM chesslab.schema_migrations`);
  return result.rows[0].version;
}

export async function ready(db: Pool | PoolClient): Promise<boolean> {
  return await schemaVersion(db) === 2;
}

export async function transaction<T>(pool: Pool, action: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  let discard = false;
  try {
    await client.query('BEGIN');
    const result = await action(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try { await client.query('ROLLBACK'); }
    catch { discard = true; }
    throw error;
  } finally {
    client.release(discard);
  }
}
