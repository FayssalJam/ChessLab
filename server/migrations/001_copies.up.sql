DO $$
BEGIN
  CREATE SCHEMA chesslab;
  CREATE TABLE chesslab.schema_migrations (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  );

  -- Lots de reprise uniquement. Aucun identifiant de connexion dans ce schéma.
  CREATE TABLE chesslab.migration_batches (
    owner_id uuid NOT NULL,
    batch_id uuid NOT NULL DEFAULT gen_random_uuid(),
    source_id uuid NOT NULL,
    format_version integer NOT NULL CHECK (format_version = 1),
    fingerprint bytea NOT NULL CHECK (octet_length(fingerprint) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_id, batch_id),
    UNIQUE (owner_id, source_id)
  );

  CREATE TABLE chesslab.migration_domains (
    owner_id uuid NOT NULL,
    batch_id uuid NOT NULL,
    domain text NOT NULL CHECK (domain IN ('game', 'repertoire', 'srs', 'study', 'exstats')),
    -- json conserve l'ordre des en-têtes PGN et les valeurs nulles de game et study.
    content json NOT NULL,
    PRIMARY KEY (owner_id, batch_id, domain),
    FOREIGN KEY (owner_id, batch_id)
      REFERENCES chesslab.migration_batches (owner_id, batch_id) ON DELETE CASCADE
  );

  INSERT INTO chesslab.schema_migrations (version) VALUES (1);
END $$;
