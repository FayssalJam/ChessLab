import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage } from 'node:http';
import type { Pool } from 'pg';
import { accounts, AccountError, lifetime } from './accounts.ts';

type Options = { db: Pool, origin: string };

function sessionCookie(origin: string) {
  const url = new URL(origin);
  const secure = url.protocol === 'https:';
  if (origin !== url.origin || (!secure && (url.protocol !== 'http:' ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) {
    throw new Error('Origine non autorisée.');
  }
  const name = secure ? '__Host-chesslab' : 'chesslab_dev';
  return {
    read(req: IncomingMessage) {
      const match = req.headers.cookie?.split(';').map(c => c.trim()).find(c => c.startsWith(name + '='));
      const value = match?.slice(name.length + 1) ?? '';
      return /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : '';
    },
    write(value: string) {
      return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${value ? lifetime : 0}${secure ? '; Secure' : ''}`;
    },
  };
}

async function readJson(req: IncomingMessage) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new AccountError(415, 'JSON_REQUIRED');
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) throw new AccountError(413, 'TOO_LARGE');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new AccountError(400, 'INVALID_JSON'); }
}

const routes = new Map([
  ['/v1/me', 'GET'], ['/v1/accounts', 'POST'], ['/v1/sessions', 'POST'], ['/v1/sessions/current', 'DELETE'],
]);

export function createApi(databaseReady: () => Promise<boolean>, options?: Options) {
  const auth = options && accounts(options.db);
  const cookie = options && sessionCookie(options.origin);
  return createServer({ requestTimeout: 15000 }, async (req, res) => {
    const requestId = randomUUID();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    function fail(status: number, code: string) {
      if (status === 429) res.setHeader('Retry-After', '60');
      res.writeHead(status);
      res.end(JSON.stringify({ code, retryable: status === 503 || status === 429, requestId }));
    }

    if (req.url === '/v1/health' || req.url === '/v1/ready') {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return fail(405, 'METHOD_NOT_ALLOWED');
      }
      if (req.url === '/v1/ready') {
        try {
          if (!await databaseReady()) return fail(503, 'DATABASE_UNAVAILABLE');
        } catch { return fail(503, 'DATABASE_UNAVAILABLE'); }
      }
      return res.end(JSON.stringify({ status: 'ok' }));
    }

    const method = routes.get(req.url ?? '');
    if (!method || !auth || !cookie || !options) return fail(404, 'NOT_FOUND');
    if (method !== req.method) {
      res.setHeader('Allow', method);
      return fail(405, 'METHOD_NOT_ALLOWED');
    }
    const { origin } = req.headers;
    const checkOrigin = method !== 'GET' || origin !== undefined;
    const site = req.headers['sec-fetch-site'];
    if (req.headers['x-chesslab'] !== '1' || (checkOrigin && origin !== options.origin) ||
        (site && site !== 'same-origin')) {
      return fail(403, 'ORIGIN_DENIED');
    }
    try {
      const token = cookie.read(req);
      if (method === 'GET') return res.end(JSON.stringify(await auth.current(token)));
      if (method === 'DELETE') {
        await auth.disconnect(token);
        res.setHeader('Set-Cookie', cookie.write(''));
        return res.writeHead(204).end();
      }
      const register = req.url === '/v1/accounts';
      const next = await auth.connect(await readJson(req), register, token);
      res.setHeader('Set-Cookie', cookie.write(next));
      res.writeHead(register ? 201 : 200).end(JSON.stringify({ status: 'ok' }));
    } catch (error) {
      if (error instanceof AccountError) return fail(error.status, error.message);
      fail(503, 'DATABASE_UNAVAILABLE');
    }
  });
}
