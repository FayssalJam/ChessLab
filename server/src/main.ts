import { once } from 'node:events';
import { createApi } from './api.ts';
import { openDatabase, portNumber, ready } from './database.ts';

async function start() {
  const port = portNumber(process.env.PORT ?? '3000');
  const db = openDatabase();
  const api = createApi(() => ready(db));
  api.listen(port, '127.0.0.1');
  await once(api, 'listening');
  console.log(`ChessLab · http://127.0.0.1:${port}/v1/ready`);
  function stop() {
    api.close(() => db.end());
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

start().catch(() => {
  console.error('Démarrage impossible. Vérifier PGHOST local, PGUSER, PGDATABASE, PGPORT et PORT.');
  process.exitCode = 1;
});
