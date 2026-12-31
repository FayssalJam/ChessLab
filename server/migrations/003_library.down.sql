DO $$
BEGIN
  LOCK TABLE chesslab.schema_migrations, chesslab.sync_spaces, chesslab.sync_documents,
    chesslab.imports, chesslab.games IN ACCESS EXCLUSIVE MODE;
  IF NOT (SELECT count(*) = 3 AND min(version) = 1 AND max(version) = 3 FROM chesslab.schema_migrations) THEN
    RAISE EXCEPTION 'Schéma incompatible';
  END IF;
  IF EXISTS (SELECT FROM chesslab.games) OR EXISTS (SELECT FROM chesslab.sync_spaces) THEN
    RAISE EXCEPTION 'Des données de joueur restent présentes' USING ERRCODE = '55006';
  END IF;
  DROP TABLE chesslab.imports;
  DROP TABLE chesslab.sync_documents;
  DROP TABLE chesslab.sync_spaces;
  DROP TABLE chesslab.games;
  DELETE FROM chesslab.schema_migrations WHERE version = 3;
END $$;
