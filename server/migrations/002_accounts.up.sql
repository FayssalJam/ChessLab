DO $$
BEGIN
  CREATE TABLE chesslab.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username text UNIQUE NOT NULL CHECK (username ~ '^[a-z0-9_-]{3,32}$'),
    salt bytea NOT NULL CHECK (octet_length(salt) = 16),
    password_hash bytea NOT NULL CHECK (octet_length(password_hash) = 32),
    local_key bytea NOT NULL CHECK (octet_length(local_key) = 32),
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE chesslab.sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL REFERENCES chesslab.users(id) ON DELETE CASCADE,
    digest bytea UNIQUE NOT NULL CHECK (octet_length(digest) = 32),
    expires_at timestamptz NOT NULL
  );
  CREATE INDEX sessions_expiry ON chesslab.sessions (expires_at);
  CREATE INDEX sessions_owner ON chesslab.sessions (owner_id);
  INSERT INTO chesslab.schema_migrations (version) VALUES (2);
END $$;
