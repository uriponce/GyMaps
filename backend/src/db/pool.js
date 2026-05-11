import pg from 'pg';
import { config, hasDatabase } from '../config.js';

let pool = null;

if (hasDatabase) {
  pool = new pg.Pool({ connectionString: config.databaseUrl });
  pool.on('error', (err) => {
    console.error('[db] pool error', err);
  });
}

export { pool };

export async function query(text, params) {
  if (!pool) throw new Error('Database not configured (DATABASE_URL missing)');
  return pool.query(text, params);
}
