import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export function redactSecrets(input: string): string {
  return input
    .replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, 'postgresql://[REDACTED]')
    .replace(/cloudinary:\/\/[^\s'"]+/gi, 'cloudinary://[REDACTED]')
    .replace(/password=[^\s&'"]+/gi, 'password=[REDACTED]')
    .slice(0, 600);
}

export interface SafeDbErrorInfo {
  code?: string;
  severity?: string;
  table?: string;
  column?: string;
  constraint?: string;
  routine?: string;
  category:
    | 'DATABASE_URL_MISSING'
    | 'DB_AUTH_ERROR'
    | 'DB_CONNECTION_ERROR'
    | 'DB_SCHEMA_ERROR'
    | 'DB_SSL_ERROR'
    | 'DB_QUERY_ERROR';
  message: string;
}

export function describeSafeDbError(error: unknown): SafeDbErrorInfo {
  // Unwrap DrizzleQueryError -> cause chain to find underlying pg error
  let current: unknown = error;
  let pgCode: string | undefined;
  let severity: string | undefined;
  let table: string | undefined;
  let column: string | undefined;
  let constraint: string | undefined;
  let routine: string | undefined;
  let bestMessage = 'Unknown database error';

  for (let depth = 0; depth < 5 && current; depth++) {
    if (current instanceof Error) {
      const e = current as Error & {
        code?: string;
        severity?: string;
        table?: string;
        column?: string;
        constraint?: string;
        routine?: string;
        cause?: unknown;
      };
      if (!pgCode && typeof e.code === 'string') pgCode = e.code;
      if (!severity && typeof e.severity === 'string') severity = e.severity;
      if (!table && typeof e.table === 'string') table = e.table;
      if (!column && typeof e.column === 'string') column = e.column;
      if (!constraint && typeof e.constraint === 'string') constraint = e.constraint;
      if (!routine && typeof e.routine === 'string') routine = e.routine;
      if (e.message) bestMessage = e.message;
      current = e.cause;
    } else {
      break;
    }
  }

  const sanitizedMessage = redactSecrets(bestMessage);
  let category: SafeDbErrorInfo['category'] = 'DB_QUERY_ERROR';

  if (sanitizedMessage.includes('DATABASE_URL')) {
    category = 'DATABASE_URL_MISSING';
  } else if (pgCode === '28P01' || pgCode === '28000') {
    category = 'DB_AUTH_ERROR';
  } else if (pgCode === '42P01' || pgCode === '42703' || pgCode === '42883') {
    category = 'DB_SCHEMA_ERROR';
  } else if (
    pgCode === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    pgCode === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    /ssl|certificate|tls/i.test(sanitizedMessage)
  ) {
    category = 'DB_SSL_ERROR';
  } else if (
    pgCode === 'ECONNREFUSED' ||
    pgCode === 'ENOTFOUND' ||
    pgCode === 'ETIMEDOUT' ||
    pgCode === 'ECONNRESET' ||
    pgCode === '57P01' ||
    /timeout|ECONNREFUSED|ENOTFOUND|connection terminated/i.test(sanitizedMessage)
  ) {
    category = 'DB_CONNECTION_ERROR';
  }

  return {
    ...(pgCode ? { code: pgCode } : {}),
    ...(severity ? { severity } : {}),
    ...(table ? { table } : {}),
    ...(column ? { column } : {}),
    ...(constraint ? { constraint } : {}),
    ...(routine ? { routine } : {}),
    category,
    message: sanitizedMessage,
  };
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
        console.error('[DB] Unexpected error on idle SQL pool client:', redactSecrets(err.message));
      });
    } catch (err) {
      const info = describeSafeDbError(err);
      console.error('[DB] Could not create PostgreSQL pool:', info);
      return null;
    }
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = pool ? drizzle(pool, { schema }) : null;

const REQUIRED_TABLES = [
  'categories',
  'products',
  'product_variants',
  'site_content',
  'admin_credentials',
  'admin_sessions',
  'admin_login_attempts',
  'orders',
  'order_items',
  'customers',
  'contact_messages',
] as const;

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  latencyMs?: number;
  tables?: Record<string, boolean>;
  error?: SafeDbErrorInfo;
}> {
  if (!pool) {
    return {
      configured: false,
      connected: false,
      error: {
        category: 'DATABASE_URL_MISSING',
        message: 'DATABASE_URL is not configured on the server.',
      },
    };
  }

  const start = Date.now();
  try {
    await pool.query('SELECT 1');
    const tablesRes = await pool.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
    );
    const presentSet = new Set(tablesRes.rows.map((r) => r.table_name));
    const tables: Record<string, boolean> = {};
    for (const name of REQUIRED_TABLES) {
      tables[name] = presentSet.has(name);
    }
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - start,
      tables,
    };
  } catch (err) {
    const info = describeSafeDbError(err);
    console.error('[DB:healthCheck]', info);
    return {
      configured: true,
      connected: false,
      latencyMs: Date.now() - start,
      error: info,
    };
  }
}
