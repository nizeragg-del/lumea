import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Structured connection for robust character handling
export const client = postgres({
  host: 'aws-1-sa-east-1.pooler.supabase.com',
  port: 6543,
  database: 'postgres',
  username: 'postgres.eqvsghbhjrjshnamtmcj',
  password: 'ShopifySaaS2026',
  ssl: 'require',
  prepare: false, // Standard for Supabase with poolers
});

export const db = drizzle(client, { schema });

export * from './schema';
export * from 'drizzle-orm';
