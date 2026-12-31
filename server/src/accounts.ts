import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { Pool } from 'pg';
import { transaction } from './database.ts';

export const lifetime = 8 * 60 * 60;

export class AccountError extends Error {
  status: number;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
  }
}

// Le cookie seul est une preuve. L'identifiant public de session sert à distinguer
// les changements de contexte côté navigateur, jamais à ouvrir une session.
function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

function passwordHash(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 32, { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 ** 2 },
      (err, hash) => err ? reject(err) : resolve(hash));
  });
}

function credentials(body: unknown) {
  if (body && typeof body === 'object' && Object.keys(body).length === 2 &&
      'username' in body && typeof body.username === 'string' && /^[a-zA-Z0-9_-]{3,32}$/.test(body.username) &&
      'password' in body && typeof body.password === 'string' &&
      [...body.password].length >= 15 && body.password.length <= 256) {
    return { username: body.username.toLowerCase(), password: body.password };
  }
  throw new AccountError(422, 'INVALID_INPUT');
}

export function accounts(db: Pool) {
  // Budget par processus local. La limite globale borne aussi la taille de la table.
  const attempts = new Map<string, number>();
  let windowEnd = 0, total = 0, running = 0;

  async function connect(body: unknown, register: boolean, previous: string) {
    const { username, password } = credentials(body);
    if (Date.now() >= windowEnd) {
      attempts.clear();
      total = 0;
      windowEnd = Date.now() + 60_000;
    }
    const count = attempts.get(username) ?? 0;
    if (running >= 2 || total >= 30 || count >= 5) throw new AccountError(429, 'RATE_LIMITED');
    running++;
    total++;
    attempts.set(username, count + 1);
    try {
      const user = register ? null : (await db.query<{ id: string, salt: Buffer, password_hash: Buffer }>(
        'SELECT id, salt, password_hash FROM chesslab.users WHERE username = $1', [username])).rows[0];
      // Même coût pour un identifiant inconnu.
      const salt = user?.salt ?? randomBytes(16);
      const hash = await passwordHash(password, salt);
      if (!register && (!user || !timingSafeEqual(hash, user.password_hash))) {
        throw new AccountError(401, 'INVALID_CREDENTIALS');
      }
      const token = randomBytes(32).toString('base64url');
      await transaction(db, async client => {
        let id = user?.id;
        if (register) {
          const created = await client.query<{ id: string }>(`
            INSERT INTO chesslab.users (username, salt, password_hash, local_key)
            VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING id`,
          [username, salt, hash, randomBytes(32)]);
          if (!created.rowCount) throw new AccountError(409, 'USERNAME_UNAVAILABLE');
          id = created.rows[0].id;
        }
        await client.query('DELETE FROM chesslab.sessions WHERE digest = $1 OR expires_at <= now()', [digest(previous)]);
        await client.query(`INSERT INTO chesslab.sessions (owner_id, digest, expires_at)
          VALUES ($1, $2, now() + $3 * interval '1 second')`, [id, digest(token), lifetime]);
      });
      attempts.delete(username);
      return token;
    } finally { running--; }
  }

  async function current(token: string) {
    if (!token) throw new AccountError(401, 'SESSION_REQUIRED');
    const result = await db.query(`
      SELECT u.id, u.username, encode(u.local_key, 'base64') AS "localKey",
             s.id AS "sessionId", s.expires_at AS "expiresAt"
      FROM chesslab.sessions s JOIN chesslab.users u ON s.owner_id = u.id
      WHERE s.digest = $1 AND s.expires_at > now()`, [digest(token)]);
    if (!result.rowCount) throw new AccountError(401, 'SESSION_REQUIRED');
    return result.rows[0];
  }

  async function disconnect(token: string) {
    await db.query('DELETE FROM chesslab.sessions WHERE digest = $1', [digest(token)]);
  }

  return { connect, current, disconnect };
}
