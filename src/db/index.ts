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
    // Fall back to original string so pg reports a clear connection error.
  }
  return rawUrl;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL']?.trim();

    global._postgresPool = databaseUrl
      ? new Pool({
          connectionString: normalizeDatabaseUrl(databaseUrl),
          max: 10,
          connectionTimeoutMillis: 15000,
        })
      : new Pool({
          host: process.env['SQL_HOST'],
          user: process.env['SQL_USER'],
          password: process.env['SQL_PASSWORD'],
          database: process.env['SQL_DB_NAME'],
          max: 10,
          connectionTimeoutMillis: 15000,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
