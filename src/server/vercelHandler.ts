import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from './app.ts';

function sanitizeErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  return msg
    .replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, 'postgresql://[REDACTED]')
    .replace(/cloudinary:\/\/[^\s'"]+/gi, 'cloudinary://[REDACTED]')
    .slice(0, 500);
}

let cachedApp: ReturnType<typeof createApiApp> | null = null;
let initError: unknown = null;

try {
  cachedApp = createApiApp();
} catch (err) {
  initError = err;
  console.error('[Vercel API Init Error]', sanitizeErrorMessage(err));
  if (err instanceof Error && err.stack) {
    console.error('[Vercel API Init Stack]', sanitizeErrorMessage(err.stack));
  }
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!cachedApp || initError) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(
      JSON.stringify({
        error: 'تعذّر تشغيل خادم API حالياً. يرجى مراجعة سجلات الخادم.',
      })
    );
    return;
  }

  try {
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

    return cachedApp(
      req as Parameters<typeof cachedApp>[0],
      res as Parameters<typeof cachedApp>[1]
    );
  } catch (err) {
    console.error('[Vercel API Request Error]', sanitizeErrorMessage(err));
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify({ error: 'حدث خطأ داخلي في الخادم.' }));
    }
  }
}
