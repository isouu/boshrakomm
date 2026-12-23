import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { closeAllAdminSseClients } from './src/lib/adminSse.ts';
import { createApiApp } from './src/server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = createApiApp();
  const port = Number(process.env['PORT']) || 3000;

  // Dev Vite middlewares vs Production static dist serving
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });

  // Prevent premature connection closes behind Cloud Run / reverse proxies (default Node timeout is 5s)
  httpServer.keepAliveTimeout = 65_000;
  httpServer.headersTimeout = 66_000;
  httpServer.on('close', () => {
    closeAllAdminSseClients();
  });
}

process.on('unhandledRejection', (reason) => {
  console.error('[Server UnhandledRejection]', reason instanceof Error ? reason.message : 'Error');
});

process.on('uncaughtException', (err) => {
  console.error('[Server UncaughtException]', err.message);
});

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
