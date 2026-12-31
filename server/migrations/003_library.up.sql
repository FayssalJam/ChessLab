DO $$
BEGIN
  -- La ligne vaut accord de synchronisation. Son retrait efface la copie en ligne
  -- et les lots de reprise. L'identifiant change après un nouvel accord ou une
  -- restauration de la base, pour qu'un appareil ne compare pas deux historiques.
  CREATE TABLE chesslab.sync_spaces (
    owner_id uuid PRIMARY KEY REFERENCES chesslab.users(id) ON DELETE CASCADE,
    id uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    enabled_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE chesslab.sync_documents (
    owner_id uuid NOT NULL REFERENCES chesslab.sync_spaces(owner_id) ON DELETE CASCADE,
    domain text NOT NULL CHECK (domain IN ('game', 'repertoire', 'srs', 'study', 'exstats')),
    revision integer NOT NULL CHECK (revision > 0),
    content json NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_id, domain)
  );
  -- L'état antérieur permet l'annulation. Refaire une reprise sans effet nouveau
  -- retrouve le lot existant, un autre choix en crée un second.
  CREATE TABLE chesslab.imports (
    owner_id uuid NOT NULL REFERENCES chesslab.sync_spaces(owner_id) ON DELETE CASCADE,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    source_id uuid NOT NULL,
    fingerprint bytea NOT NULL CHECK (octet_length(fingerprint) = 32),
    source json NOT NULL,
    before json NOT NULL,
    after json NOT NULL,
    games json NOT NULL,
    report json NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_id, id)
  );
  CREATE INDEX imports_source ON chesslab.imports (owner_id, source_id, fingerprint);
  -- Bibliothèque privée. L'empreinte porte sur la racine, la ligne principale et
  -- les en-têtes d'identification. '-' indique une analyse sans camp, NULL un camp
  -- que le joueur n'a pas encore confirmé.
  CREATE TABLE chesslab.games (
    owner_id uuid NOT NULL REFERENCES chesslab.users(id) ON DELETE CASCADE,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    fingerprint bytea NOT NULL CHECK (octet_length(fingerprint) = 32),
    side text CHECK (side IN ('w', 'b', '-')),
    revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
    content json NOT NULL,
    summary json NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_id, id),
    UNIQUE (owner_id, fingerprint)
  );
  CREATE INDEX games_recent ON chesslab.games (owner_id, updated_at DESC, id DESC);
  INSERT INTO chesslab.schema_migrations (version) VALUES (3);
END $$;
