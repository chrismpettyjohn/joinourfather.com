/**
 * Drops the development database and rebuilds it from the migrations.
 *
 * The dev schema used to be created by TypeORM's `synchronize`, so it had no
 * `migrations` table and no migration had ever run against it. `bun run migrate`
 * on such a database fails on the first CREATE TABLE, because the table is
 * already there. This resets that baseline once; after it, migrations are the
 * only thing that ever changes the schema.
 *
 * Destructive by design, and refuses to touch anything but a development
 * database. Re-seed afterwards with `bun run seed:prayers` and `bun run seed:saints`.
 */
import { SQL } from 'bun';

const MAINTENANCE_DATABASE = 'postgres';

function required(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

const config = {
  hostname: required('DATABASE_HOST', 'localhost'),
  port: Number.parseInt(required('DATABASE_PORT', '5432'), 10),
  username: required('DATABASE_USER', 'root'),
  password: required('DATABASE_PASSWORD', 'password'),
  database: required('DATABASE_NAME', 'parish_haven'),
};

if (process.env.NODE_ENV === 'production') {
  console.error('refusing to reset the database with NODE_ENV=production');
  process.exit(1);
}

if (!process.argv.includes('--yes')) {
  console.error(
    `This drops and recreates "${config.database}" on ${config.hostname}:${config.port}.\n` +
      'Every row in it is lost. Re-run with --yes to proceed.',
  );
  process.exit(1);
}

// One connection: DROP and CREATE DATABASE cannot run inside a transaction.
const sql = new SQL({ ...config, adapter: 'postgres', database: MAINTENANCE_DATABASE, max: 1 });

console.log(`dropping ${config.database} ...`);

await sql`
  SELECT pg_terminate_backend(pid) FROM pg_stat_activity
   WHERE datname = ${config.database} AND pid <> pg_backend_pid()`;
await sql.unsafe(`DROP DATABASE IF EXISTS "${config.database}"`);
await sql.unsafe(`CREATE DATABASE "${config.database}"`);
await sql.close();

console.log(`recreated ${config.database}, applying migrations ...`);

const { AppDataSource } = await import('@ourfather/database/data-source');

await AppDataSource.initialize();

const applied = await AppDataSource.runMigrations({ transaction: 'all' });

await AppDataSource.destroy();

for (const migration of applied) console.log(`  + ${migration.name}`);

console.log(`\ndone. ${applied.length} migration(s) applied.`);
console.log('seed content with: bun run seed:prayers && bun run seed:saints');
