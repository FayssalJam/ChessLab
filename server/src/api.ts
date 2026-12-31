import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

export function createApi(databaseReady: () => Promise<boolean>) {
  return createServer(async (req, res) => {
    const requestId = randomUUID();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Request-Id', requestId);
    function fail(status: number, code: string) {
      res.writeHead(status);
      res.end(JSON.stringify({ code, retryable: status === 503, requestId }));
    }

    if (req.url !== '/v1/health' && req.url !== '/v1/ready') return fail(404, 'NOT_FOUND');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return fail(405, 'METHOD_NOT_ALLOWED');
    }
    if (req.url === '/v1/ready') {
      try {
        if (!await databaseReady()) return fail(503, 'DATABASE_UNAVAILABLE');
      } catch {
        return fail(503, 'DATABASE_UNAVAILABLE');
      }
    }
    res.end(JSON.stringify({ status: 'ok' }));
  });
}
