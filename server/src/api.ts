import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage } from 'node:http';
import type { Pool } from 'pg';
import { MAX_BYTES } from '../../src/backup.js';
import { accounts, lifetime } from './accounts.ts';
import { ApiError, isUuid } from './errors.ts';
import { library } from './library.ts';
import { sync } from './sync.ts';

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

async function readJson(req: IncomingMessage, limit: number) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new ApiError(415, 'JSON_REQUIRED');
  }
  // Refuser sur la taille annoncée. Node écarte le corps sans le garder en mémoire,
  // le navigateur reçoit ainsi le motif du refus.
  if (Number(req.headers['content-length']) > limit) throw new ApiError(413, 'TOO_LARGE');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new ApiError(413, 'TOO_LARGE');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new ApiError(400, 'INVALID_JSON'); }
}

const routes = new Map([
  ['/v1/me', 'GET'], ['/v1/accounts', 'POST'], ['/v1/sessions', 'POST'], ['/v1/sessions/current', 'DELETE'],
]);

// Une sauvegarde complète tient dans MAX_BYTES, plus l'enveloppe de la requête.
const WORK = MAX_BYTES + 4096, GAME = 4 * 1024 * 1024;
type Reply = { status: number, body?: unknown };
type Private = (owner: string, read: (limit: number) => Promise<unknown>, id: string, query: URLSearchParams) => Promise<Reply>;

function privateRoutes(db: Pool) {
  const games = library(db), space = sync(db);
  const ok = async (body: Promise<unknown>) => ({ status: 200, body: await body });
  const done = async (action: Promise<unknown>) => { await action; return { status: 204 }; };
  const routes: Record<string, Record<string, Private>> = {
    '/v1/sync': {
      PUT: owner => done(space.enable(owner)),
      POST: async (owner, read) => ok(space.exchange(owner, await read(WORK))),
      DELETE: owner => done(space.disable(owner)),
    },
    '/v1/me/migrations': {
      GET: owner => ok(space.imports(owner)),
      POST: async (owner, read) => space.bringIn(owner, await read(WORK)),
    },
    '/v1/me/migrations/:id': { DELETE: (owner, _, id) => ok(space.undo(owner, id)) },
    '/v1/games': {
      GET: async (owner, _, __, query) => {
        return ok(games.list(owner, query.get('after')));
      },
      POST: async (owner, read) => games.save(owner, await read(GAME)),
    },
    '/v1/games/:id': {
      GET: (owner, _, id) => ok(games.read(owner, id)),
      PUT: async (owner, read, id) => ok(games.replace(owner, id, await read(GAME))),
      DELETE: (owner, _, id) => done(games.remove(owner, id)),
    },
  };
  return (path: string) => {
    const cut = path.lastIndexOf('/') + 1, id = path.slice(cut);
    return isUuid(id) ? { methods: routes[path.slice(0, cut) + ':id'], id } : { methods: routes[path], id: '' };
  };
}

export function createApi(databaseReady: () => Promise<boolean>, options?: Options) {
  const auth = options && accounts(options.db);
  const cookie = options && sessionCookie(options.origin);
  const find = options && privateRoutes(options.db);
  return createServer({ requestTimeout: 15000 }, async (req, res) => {
    const requestId = randomUUID();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    function fail(status: number, code: string, details = {}) {
      if (status === 429) res.setHeader('Retry-After', '60');
      res.writeHead(status);
      res.end(JSON.stringify({ ...details, code, retryable: status === 503 || status === 429, requestId }));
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

    if (!auth || !cookie || !options || !find) return fail(404, 'NOT_FOUND');
    const [path, query] = (req.url ?? '').split('?', 2);
    const { methods, id } = find(path);
    const open = query === undefined ? routes.get(path) : undefined;
    const allowed = open ? [open] : Object.keys(methods ?? {});
    const method = req.method ?? '';
    if (!allowed.length) return fail(404, 'NOT_FOUND');
    if (!allowed.includes(method)) {
      res.setHeader('Allow', allowed.join(', '));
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
      if (methods) {
        const session = await auth.current(token);
        // Le cookie est commun aux onglets. Une page ouverte avec un compte ne doit
        // jamais lire ni écrire celui qui l'a remplacé entre-temps.
        if (req.headers['x-chesslab-session'] !== session.sessionId) throw new ApiError(401, 'SESSION_CHANGED');
        const reply = await methods[method](session.id, limit => readJson(req, limit), id, new URLSearchParams(query));
        res.writeHead(reply.status).end(reply.body && JSON.stringify(reply.body));
        return;
      }
      if (method === 'GET') return res.end(JSON.stringify(await auth.current(token)));
      if (method === 'DELETE') {
        await auth.disconnect(token);
        res.setHeader('Set-Cookie', cookie.write(''));
        return res.writeHead(204).end();
      }
      const register = req.url === '/v1/accounts';
      const next = await auth.connect(await readJson(req, 4096), register, token);
      res.setHeader('Set-Cookie', cookie.write(next));
      res.writeHead(register ? 201 : 200).end(JSON.stringify({ status: 'ok' }));
    } catch (error) {
      if (error instanceof ApiError) return fail(error.status, error.message, error.details);
      fail(503, 'DATABASE_UNAVAILABLE');
    }
  });
}
