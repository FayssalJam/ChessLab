-- Un seul bloc atomique, y compris si le fichier est exécuté directement dans psql.
DO $$
BEGIN
  LOCK TABLE chesslab.schema_migrations, chesslab.migration_batches,
    chesslab.migration_domains IN ACCESS EXCLUSIVE MODE;
  IF NOT (SELECT count(*) = 1 AND min(version) = 1 FROM chesslab.schema_migrations) THEN
    RAISE EXCEPTION 'Schéma incompatible';
  END IF;
  IF EXISTS (SELECT FROM chesslab.migration_batches)
    OR EXISTS (SELECT FROM chesslab.migration_domains) THEN
    RAISE EXCEPTION 'Des lots restent présents' USING ERRCODE = '55006';
  END IF;

  DROP TABLE chesslab.migration_domains;
  DROP TABLE chesslab.migration_batches;
  DROP TABLE chesslab.schema_migrations;
  DROP SCHEMA chesslab;
END $$;
