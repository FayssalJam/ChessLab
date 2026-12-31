import { openDatabase } from './database.ts';
import { migrate } from './schema.ts';

async function run() {
  const db = openDatabase();
  try {
    const changed = await migrate(db, process.argv[2]);
    console.log(changed ? 'Migration terminée.' : 'Schéma déjà dans l’état demandé.');
  } finally { await db.end(); }
}

run().catch(error => {
  console.error(error.code === '55006'
    ? 'Retour refusé. Des comptes, des parties ou des lots sont encore présents.'
    : 'Migration impossible. Vérifier la configuration PostgreSQL, les droits et la version du schéma.');
  process.exitCode = 1;
});
