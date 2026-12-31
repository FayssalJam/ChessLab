import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// Aucune variable PG de la machine, aucun port TCP. Le répertoire est privé (0700).
export function temporaryCluster(t) {
  // Ces bancs tournent chacun dans leur propre processus. Le pilote pg
  // consulte aussi process.env même avec une configuration explicite.
  for (const key of Object.keys(process.env)) if (key.startsWith('PG')) delete process.env[key];
  const dir = mkdtempSync('/tmp/chesslab-pg-');
  const data = join(dir, 'data');
  const env = { PATH: process.env.PATH, PGHOST: dir, PGUSER: 'lab', PGPORT: '5432', PGDATABASE: 'postgres' };
  const run = (bin, ...args) => execFileSync(bin, args, { env, encoding: 'utf8' });
  const control = action => run('pg_ctl', '-D', data, '-l', join(dir, 'postgres.log'), '-w', action);
  let running = false;
  t.after(() => {
    if (running) control('stop');
    rmSync(dir, { recursive: true, force: true });
  });
  run('initdb', '-D', data, '-U', env.PGUSER, '--no-locale', '-E', 'UTF8', '--auth-local=trust', '--auth-host=reject');
  appendFileSync(join(data, 'postgresql.conf'), `\nlisten_addresses = ''\nunix_socket_directories = '${dir}'\n`);
  function start() {
    control('start');
    running = true;
  }
  start();
  return {
    env, start,
    stop() {
      control('stop');
      running = false;
    },
    restore() {
      const file = join(dir, 'backup.dump');
      run('pg_dump', '-Fc', '-f', file, env.PGDATABASE);
      run('createdb', 'restored');
      run('pg_restore', '--exit-on-error', '-d', 'restored', file);
      return { ...env, PGDATABASE: 'restored' };
    },
  };
}
