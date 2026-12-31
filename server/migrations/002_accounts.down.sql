DO $$
BEGIN
  LOCK TABLE chesslab.schema_migrations, chesslab.users, chesslab.sessions IN ACCESS EXCLUSIVE MODE;
  IF NOT (SELECT count(*) = 2 AND min(version) = 1 AND max(version) = 2 FROM chesslab.schema_migrations) THEN
    RAISE EXCEPTION 'Schéma incompatible';
  END IF;
  IF EXISTS (SELECT FROM chesslab.users) OR EXISTS (SELECT FROM chesslab.sessions) THEN
    RAISE EXCEPTION 'Des comptes restent présents' USING ERRCODE = '55006';
  END IF;
  DROP TABLE chesslab.sessions;
  DROP TABLE chesslab.users;
  DELETE FROM chesslab.schema_migrations WHERE version = 2;
END $$;
