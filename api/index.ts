import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../src/server/app.ts';

const app = createApiApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__vercel_path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__vercel_path');
    const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
    const remainingQs = parsed.searchParams.toString();
    req.url = remainingQs ? `/api/${cleanSubPath}?${remainingQs}` : `/api/${cleanSubPath}`;
  } else if (parsed.pathname === '/api/index') {
    req.url = '/api';
  }

  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
