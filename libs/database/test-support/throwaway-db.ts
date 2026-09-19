import { Client } from 'pg';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

import { ENTITIES } from '../src/entities.const';
import { DatabaseConfig, databaseConfigFromEnv } from '../src/database.config';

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
  run: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client({
    host: config.host,
    port: config.port,
    user: config.username,
    password: config.password,
    database: MAINTENANCE_DATABASE,
  });

  await client.connect();

  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

/**
 * Drops leftovers from runs that were killed before their `afterAll`. Only ever
 * touches databases this module created, and only ones no session is connected
 * to, so it cannot interfere with a suite running in parallel.
 */
async function sweepAbandoned(client: Client): Promise<void> {
  const { rows } = await client.query<{ datname: string }>(
    `SELECT d.datname FROM pg_database d
      WHERE d.datname LIKE $1
        AND NOT EXISTS (SELECT 1 FROM pg_stat_activity a WHERE a.datname = d.datname)`,
    [`${PREFIX}%`],
  );

  for (const row of rows) {
    // Identifiers cannot be parameterised; the LIKE above plus this guard is what
    // keeps the interpolation safe.
    if (!row.datname.startsWith(PREFIX)) continue;

    await client.query(`DROP DATABASE IF EXISTS "${row.datname}"`);
  }
}

export async function createThrowawayDatabase(): Promise<ThrowawayDatabase> {
  const base = databaseConfigFromEnv();
  const name = uniqueName();

  await withMaintenanceClient(base, async (client) => {
    await sweepAbandoned(client);
    await client.query(`CREATE DATABASE "${name}"`);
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
      await withMaintenanceClient(base, async (client) => {
        // A connection the app failed to close would make DROP DATABASE block
        // forever; evict anything still attached first.
        await client.query(
          'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()',
          [name],
        );
        await client.query(`DROP DATABASE IF EXISTS "${name}"`);
      });
    },
  };
}
