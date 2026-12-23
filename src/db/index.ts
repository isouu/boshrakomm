import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function normalizeDatabaseUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.get('sslmode') === 'require') {
      parsed.searchParams.set('sslmode', 'verify-full');
      return parsed.toString();
    }
  } catch {
    // Fall back to original string
  }
  return rawUrl;
}

const databaseUrl = process.env['DATABASE_URL']?.trim();
export const isDatabaseConfigured = Boolean(databaseUrl);

export const createPool = () => {
  if (!databaseUrl) return null;
  if (!global._postgresPool) {
    try {
      global._postgresPool = new Pool({
        connectionString: normalizeDatabaseUrl(databaseUrl),
        max: 10,
        connectionTimeoutMillis: 15000,
      });

      global._postgresPool.on('error', (err) => {
        console.error('Unexpected error on idle SQL pool client:', err);
      });
    } catch (err) {
      console.warn('[DB] Could not create PostgreSQL pool:', err);
      return null;
    }
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = pool ? drizzle(pool, { schema }) : null;
