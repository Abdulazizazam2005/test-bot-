/**
 * Prisma migratsiyalari (443-port orqali).
 * 1) schema.prisma dagi o'zgarishlardan yangi migratsiya SQL faylini yaratadi (prisma migrate diff)
 * 2) Hali qo'llanmagan migratsiyalarni Neon bazasiga qo'llaydi va _prisma_migrations jadvaliga yozadi
 *    (Prisma'ning o'z formatida — keyinchalik `prisma migrate deploy` bilan ham mos).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const ws = require('ws');
const { Pool, neonConfig } = require('@neondatabase/serverless');

neonConfig.webSocketConstructor = ws;

const ROOT = path.resolve(__dirname, '..');
const SCHEMA = path.join(__dirname, 'schema.prisma');
const MIGRATIONS = path.join(__dirname, 'migrations');
const SNAPSHOT = path.join(MIGRATIONS, '.schema.snapshot.prisma');
const PRISMA_CLI = path.join(ROOT, 'node_modules', 'prisma', 'build', 'index.js');

function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function createMigrationIfNeeded(name) {
  fs.mkdirSync(MIGRATIONS, { recursive: true });
  const lock = path.join(MIGRATIONS, 'migration_lock.toml');
  if (!fs.existsSync(lock)) fs.writeFileSync(lock, 'provider = "postgresql"\n');

  const from = fs.existsSync(SNAPSHOT) ? ['--from-schema-datamodel', SNAPSHOT] : ['--from-empty'];
  const sql = execFileSync(
    process.execPath,
    [PRISMA_CLI, 'migrate', 'diff', ...from, '--to-schema-datamodel', SCHEMA, '--script'],
    { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  );

  const meaningful = sql
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('--'))
    .join('');
  if (!meaningful) {
    console.log('ℹ️  Sxemada yangi o\'zgarish yo\'q');
    return;
  }

  const dirName = `${timestamp()}_${name}`;
  const dir = path.join(MIGRATIONS, dirName);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'migration.sql'), sql);
  fs.copyFileSync(SCHEMA, SNAPSHOT);
  console.log(`📝 Yangi migratsiya yaratildi: ${dirName}`);
}

async function applyMigrations() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
        "id" VARCHAR(36) PRIMARY KEY NOT NULL,
        "checksum" VARCHAR(64) NOT NULL,
        "finished_at" TIMESTAMPTZ,
        "migration_name" VARCHAR(255) NOT NULL,
        "logs" TEXT,
        "rolled_back_at" TIMESTAMPTZ,
        "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "applied_steps_count" INTEGER NOT NULL DEFAULT 0
      )`);

    const { rows } = await client.query(
      `SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`,
    );
    const applied = new Set(rows.map((r) => r.migration_name));

    const dirs = fs
      .readdirSync(MIGRATIONS, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(MIGRATIONS, d.name, 'migration.sql')))
      .map((d) => d.name)
      .sort();

    let count = 0;
    for (const name of dirs) {
      if (applied.has(name)) continue;
      const sql = fs.readFileSync(path.join(MIGRATIONS, name, 'migration.sql'), 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO "_prisma_migrations" (id, checksum, finished_at, migration_name, applied_steps_count)
           VALUES ($1, $2, now(), $3, 1)`,
          [crypto.randomUUID(), checksum, name],
        );
        await client.query('COMMIT');
        console.log(`✅ Qo'llandi: ${name}`);
        count++;
      } catch (e) {
        await client.query('ROLLBACK');
        throw new Error(`${name} migratsiyasida xato: ${e.message}`);
      }
    }
    if (count === 0) console.log('✅ Baza allaqachon eng so\'nggi holatda');
  } finally {
    client.release();
    await pool.end();
  }
}

async function main() {
  const name = (process.argv[2] || 'update').replace(/[^a-zA-Z0-9_]/g, '_');
  createMigrationIfNeeded(name);
  await applyMigrations();
}

main().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
