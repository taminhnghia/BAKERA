import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export interface DatabaseConfigSummary {
  mode: 'structured_sql' | 'database_url';
  host: string;
  port: number;
  database: string;
  sslEnabled: boolean;
  maxPoolSize: number;
  connectionTimeoutMillis: number;
  serverless: boolean;
}

function parsePort(raw: string | undefined, fallback = 5432): number {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 && n <= 65535 ? n : fallback;
}

function parseSslConfig(): PoolConfig['ssl'] {
  const raw = (process.env['SQL_SSL'] || '').trim().toLowerCase();
  if (raw === 'true' || raw === 'require' || raw === '1') {
    return {
      rejectUnauthorized: process.env['SQL_SSL_REJECT_UNAUTHORIZED'] !== 'false',
    };
  }
  if (raw === 'no-verify') {
    return { rejectUnauthorized: false };
  }
  return false;
}

export function buildPoolConfig(): { config: PoolConfig; summary: DatabaseConfigSummary } {
  const isServerless = process.env['VERCEL'] === '1' || process.env['AWS_LAMBDA_FUNCTION_NAME'] !== undefined;
  const maxPoolSize = Number(process.env['SQL_POOL_MAX']) || (isServerless ? 3 : 10);
  const connectionTimeoutMillis = Number(process.env['SQL_CONNECT_TIMEOUT_MS']) || 15000;
  const idleTimeoutMillis = Number(process.env['SQL_IDLE_TIMEOUT_MS']) || (isServerless ? 10000 : 30000);
  const ssl = parseSslConfig();

  // Prefer structured Cloud SQL variables (SQL_HOST, SQL_PORT, SQL_USER, SQL_PASSWORD, SQL_DB_NAME)
  if (process.env['SQL_HOST']) {
    const port = parsePort(process.env['SQL_PORT'], 5432);
    const config: PoolConfig = {
      host: process.env['SQL_HOST'],
      port,
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      ssl,
      max: maxPoolSize,
      connectionTimeoutMillis,
      idleTimeoutMillis,
      allowExitOnIdle: isServerless,
    };
    return {
      config,
      summary: {
        mode: 'structured_sql',
        host: process.env['SQL_HOST'],
        port,
        database: process.env['SQL_DB_NAME'] || '',
        sslEnabled: Boolean(ssl),
        maxPoolSize,
        connectionTimeoutMillis,
        serverless: isServerless,
      },
    };
  }

  // Optional DATABASE_URL fallback for Vercel / Supabase PostgreSQL deployments
  const connectionString = process.env['DATABASE_URL'];
  const config: PoolConfig = {
    connectionString,
    ssl:
      ssl ||
      (connectionString?.includes('sslmode=require')
        ? { rejectUnauthorized: process.env['SQL_SSL_REJECT_UNAUTHORIZED'] !== 'false' }
        : false),
    max: maxPoolSize,
    connectionTimeoutMillis,
    idleTimeoutMillis,
    allowExitOnIdle: isServerless,
  };
  return {
    config,
    summary: {
      mode: 'database_url',
      host: connectionString ? 'configured-via-url' : 'unconfigured',
      port: parsePort(process.env['SQL_PORT'], 5432),
      database: process.env['SQL_DB_NAME'] || 'from-url',
      sslEnabled: Boolean(config.ssl),
      maxPoolSize,
      connectionTimeoutMillis,
      serverless: isServerless,
    },
  };
}

export const createPool = (): Pool => {
  if (!global._postgresPool) {
    const { config } = buildPoolConfig();
    global._postgresPool = new Pool(config);

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export function getDatabaseConfigSummary(): DatabaseConfigSummary {
  return buildPoolConfig().summary;
}

const pool = createPool();
export const db = drizzle(pool, { schema });
export { pool };
