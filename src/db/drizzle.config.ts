import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env['DATABASE_URL']?.trim();
let exportConfig: ReturnType<typeof defineConfig>;

if (databaseUrl) {
  let normalizedUrl = databaseUrl;
  try {
    const parsed = new URL(databaseUrl);
    if (parsed.searchParams.get('sslmode') === 'require') {
      parsed.searchParams.set('sslmode', 'verify-full');
      normalizedUrl = parsed.toString();
    }
  } catch {
    // Pass URL through as-is if parsing fails; drizzle-kit will report an error.
  }

  exportConfig = defineConfig({
    schema: './src/db/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    schemaFilter: ['public'],
    dbCredentials: {
      url: normalizedUrl,
    },
    verbose: true,
  });
} else {
  const sqlHost = process.env['SQL_HOST'];
  const sqlDbName = process.env['SQL_DB_NAME'];
  const user = process.env['SQL_ADMIN_USER'];
  const password = process.env['SQL_ADMIN_PASSWORD'];

  if (!sqlHost) throw new Error('DATABASE_URL (or SQL_HOST) must be set in environment variables.');
  if (!sqlDbName) throw new Error('DATABASE_URL (or SQL_DB_NAME) must be set in environment variables.');
  if (!user) throw new Error('DATABASE_URL (or SQL_ADMIN_USER) must be set in environment variables.');
  if (!password) throw new Error('DATABASE_URL (or SQL_ADMIN_PASSWORD) must be set in environment variables.');

  exportConfig = defineConfig({
    schema: './src/db/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    schemaFilter: ['public'],
    dbCredentials: {
      host: sqlHost,
      user,
      password,
      database: sqlDbName,
      ssl: false,
    },
    verbose: true,
  });
}

export default exportConfig;
