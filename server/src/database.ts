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

// Tables ajoutées par chaque version, dans l'ordre des migrations.
const versions = [
  ['migration_batches', 'migration_domains'], ['users', 'sessions'],
  ['sync_spaces', 'sync_documents', 'imports', 'games'],
];

export async function schemaVersion(db: Pool | PoolClient) {
  const { rows: [{ installed, present }] } = await db.query<{ installed: number[], present: string[] }>(`
    SELECT array(SELECT version FROM chesslab.schema_migrations ORDER BY version) AS installed,
      array(SELECT name FROM unnest($1::text[]) AS name WHERE to_regclass('chesslab.' || name) IS NOT NULL) AS present`,
  [versions.flat()]);
  const complete = installed.length > 0 && installed.length <= versions.length &&
    installed.every((version, i) => version === i + 1 && versions[i].every(name => present.includes(name)));
  return complete ? installed.length : -1;
}

export async function ready(db: Pool | PoolClient): Promise<boolean> {
  return await schemaVersion(db) === versions.length;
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
