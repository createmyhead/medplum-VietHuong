import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL || 'postgres://viethuong:viethuong@localhost:5433/viethuong_core';
const sqlDir = path.join(__dirname, '../sql');

async function main() {
  const files = fs
    .readdirSync(sqlDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    for (const f of files) {
      const sqlPath = path.join(sqlDir, f);
      await client.query(fs.readFileSync(sqlPath, 'utf8'));
      console.log('Migrated', f);
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
