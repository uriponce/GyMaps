import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from './pool.js';
import { hasDatabase } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function run() {
  if (!hasDatabase) {
    console.log('[db:init] DATABASE_URL not set — nothing to do (running in in-memory mode).');
    process.exit(0);
  }
  const sql = await readFile(join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('[db:init] schema applied.');
  await pool.end();
}

run().catch((err) => {
  console.error('[db:init] failed', err);
  process.exit(1);
});
