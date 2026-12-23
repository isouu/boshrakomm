import crypto from 'node:crypto';
import type { Request, Response } from 'express';

interface SseClient {
  id: string;
  sessionHash: string;
  res: Response;
  heartbeatTimer: NodeJS.Timeout;
  createdAt: number;
}

const MAX_SSE_CLIENTS = 25;
const HEARTBEAT_INTERVAL_MS = 20_000;
const clients = new Map<string, SseClient>();

function cleanupClient(clientId: string): void {
  const client = clients.get(clientId);
  if (!client) return;
  clients.delete(clientId);
  clearInterval(client.heartbeatTimer);
  try {
    if (!client.res.writableEnded) {
      client.res.end();
    }
  } catch {
    // Socket already closed
  }
}

export function registerAdminSseClient(
  req: Request,
  res: Response,
  sessionHash: string
): void {
  // Evict oldest client if pool is full so leaked tabs never exhaust server sockets
  if (clients.size >= MAX_SSE_CLIENTS) {
    const oldest = clients.keys().next().value;
    if (oldest) cleanupClient(oldest);
  }

  const clientId = crypto.randomUUID();

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  try {
    res.write('retry: 3000\n');
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, connectedAt: new Date().toISOString() })}\n\n`);
  } catch {
    return;
  }

  const heartbeatTimer = setInterval(() => {
    const active = clients.get(clientId);
    if (!active || active.res.writableEnded || active.res.destroyed) {
      cleanupClient(clientId);
      return;
    }
    try {
      active.res.write(`: ping ${Date.now()}\n\n`);
    } catch {
      cleanupClient(clientId);
    }
  }, HEARTBEAT_INTERVAL_MS);

  clients.set(clientId, {
    id: clientId,
    sessionHash,
    res,
    heartbeatTimer,
    createdAt: Date.now(),
  });

  const onDisconnect = () => cleanupClient(clientId);
  req.on('close', onDisconnect);
  res.on('close', onDisconnect);
  res.on('error', onDisconnect);
}

export function broadcastAdminEvent(eventName: string, payload: unknown): void {
  if (clients.size === 0) return;
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;

  for (const [clientId, client] of Array.from(clients.entries())) {
    if (client.res.writableEnded || client.res.destroyed) {
      cleanupClient(clientId);
      continue;
    }
    try {
      client.res.write(serialized);
    } catch {
      cleanupClient(clientId);
    }
  }
}

export function closeAdminSseBySessionHash(sessionHash: string): void {
  for (const [clientId, client] of Array.from(clients.entries())) {
    if (client.sessionHash === sessionHash) {
      cleanupClient(clientId);
    }
  }
}

export function closeAllAdminSseClients(): void {
  for (const clientId of Array.from(clients.keys())) {
    cleanupClient(clientId);
  }
}

export function getActiveAdminSseCount(): number {
  return clients.size;
}
