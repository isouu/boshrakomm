import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function sanitizeRawUrl(raw: string | undefined): string {
  if (!raw) return '';
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeDatabaseUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.get('sslmode') === 'require') {
      parsed.searchParams.set('sslmode', 'verify-full');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export const getDatabaseUrl = (): string => sanitizeRawUrl(process.env['DATABASE_URL']);
export const isDatabaseConfigured = Boolean(getDatabaseUrl());

export const createPool = (): Pool | null => {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) return null;
  if (!global._postgresPool) {
    try {
      global._postgresPool = new Pool({
        connectionString: normalizeDatabaseUrl(databaseUrl),
        max: 5,
        idleTimeoutMillis: 15000,
        connectionTimeoutMillis: 15000,
      });

      global._postgresPool.on('error', (err) => {
        console.error('[DB] Unexpected error on idle SQL pool client:', err.message);
      });
    } catch (err) {
      console.error(
        '[DB] Could not create PostgreSQL pool:',
        err instanceof Error ? err.message : 'Invalid configuration'
      );
      return null;
    }
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = pool ? drizzle(pool, { schema }) : null;
