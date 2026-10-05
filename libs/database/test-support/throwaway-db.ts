import { SQL } from 'bun';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

import { ENTITIES } from '../src/entities.const';
import { type DatabaseConfig, databaseConfigFromEnv } from '../src/database.config';

/**
 * A real Postgres database, created for one test suite and dropped when it ends.
 *
 * The suites used to run against sqlite with `synchronize: true`, which meant the
 * migrations were never executed by anything and the entities were free to use
 * types sqlite does not have. Two tables had no migration at all and nobody knew.
 * Here the schema comes from the migrations and nowhere else, so a suite that
 * passes is evidence the migrations produce a working schema.
 *
 * Databases from a killed run are swept on the next one: they all carry the
 * `ourfather_test_` prefix and nothing else may.
 */

const PREFIX = 'ourfather_test_';

/** Postgres' own bookkeeping database - always present, never the one under test. */
const MAINTENANCE_DATABASE = 'postgres';

export interface ThrowawayDatabase {
  readonly name: string;
  readonly config: DatabaseConfig;
  drop(): Promise<void>;
}

function uniqueName(): string {
  const random = Math.random().toString(36).slice(2, 10);

  return `${PREFIX}${process.pid}_${random}`;
}

async function withMaintenanceClient<T>(
  config: DatabaseConfig,
  run: (sql: SQL) => Promise<T>,
): Promise<T> {
  // One connection: CREATE and DROP DATABASE cannot run inside the implicit
  // transaction a pooled multi-statement call would open.
  const sql = new SQL({
    adapter: 'postgres',
    hostname: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: MAINTENANCE_DATABASE,
    max: 1,
  });

  try {
    return await run(sql);
  } finally {
    await sql.close();
  }
}

/**
 * Drops leftovers from runs that were killed before their `afterAll`. Only ever
 * touches databases this module created, and only ones no session is connected
 * to, so it cannot interfere with a suite running in parallel.
 */
async function sweepAbandoned(sql: SQL): Promise<void> {
  const rows: { datname: string }[] = await sql`
    SELECT d.datname FROM pg_database d
     WHERE d.datname LIKE ${`${PREFIX}%`}
       AND NOT EXISTS (SELECT 1 FROM pg_stat_activity a WHERE a.datname = d.datname)`;

  for (const row of rows) {
    // Identifiers cannot be parameterised; the LIKE above plus this guard is what
    // keeps the interpolation safe.
    if (!row.datname.startsWith(PREFIX)) continue;

    await sql.unsafe(`DROP DATABASE IF EXISTS "${row.datname}"`);
  }
}

export async function createThrowawayDatabase(): Promise<ThrowawayDatabase> {
  const base = databaseConfigFromEnv();
  const name = uniqueName();

  await withMaintenanceClient(base, async (sql) => {
    await sweepAbandoned(sql);
    await sql.unsafe(`CREATE DATABASE "${name}"`);
  });

  const config: DatabaseConfig = { ...base, database: name, synchronize: false, logging: false };

  const migrator = new DataSource({
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: config.database,
    entities: [...ENTITIES],
    migrations: [join(import.meta.dirname, '..', 'migrations', '*.ts')],
    synchronize: false,
  });

  await migrator.initialize();

  try {
    await migrator.runMigrations({ transaction: 'all' });
  } finally {
    await migrator.destroy();
  }

  return {
    name,
    config,
    async drop(): Promise<void> {
      await withMaintenanceClient(base, async (sql) => {
        // A connection the app failed to close would make DROP DATABASE block
        // forever; evict anything still attached first.
        await sql`
          SELECT pg_terminate_backend(pid) FROM pg_stat_activity
           WHERE datname = ${name} AND pid <> pg_backend_pid()`;
        await sql.unsafe(`DROP DATABASE IF EXISTS "${name}"`);
      });
    },
  };
}
