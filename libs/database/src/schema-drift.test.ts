import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'bun:test';

import { ENTITIES } from './entities.const';
import { createThrowawayDatabase, type ThrowawayDatabase } from '../test-support/throwaway-db';

/**
 * The migrations and the entities have to describe the same schema.
 *
 * They did not: `saints` and `check_ins` were entities with no migration, and the
 * initial migration called uuid_generate_v4() without installing uuid-ossp. Both
 * were invisible because the suites ran on sqlite with `synchronize: true`, which
 * builds the schema from the entities and never touches a migration.
 *
 * This asks TypeORM what DDL it would still run against a database built purely
 * from migrations. On a schema that matches, the answer is nothing.
 */
describe('schema drift', () => {
  let database: ThrowawayDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await createThrowawayDatabase();

    dataSource = new DataSource({
      type: 'postgres',
      host: database.config.host,
      port: database.config.port,
      username: database.config.username,
      password: database.config.password,
      database: database.name,
      entities: [...ENTITIES],
      synchronize: false,
    });

    await dataSource.initialize();
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) await dataSource.destroy();
    await database?.drop();
  });

  it('every entity has a table the migrations created', async () => {
    const missing: string[] = [];

    for (const entity of ENTITIES) {
      const table = dataSource.getMetadata(entity).tableName;
      const exists = await dataSource.query('SELECT to_regclass($1) IS NOT NULL AS present', [
        `public.${table}`,
      ]);

      if (exists[0]?.present !== true) missing.push(`${entity.name} -> ${table}`);
    }

    expect(missing).toEqual([]);
  });

  it('the migrations leave TypeORM with nothing left to synchronise', async () => {
    const pending = await dataSource.driver.createSchemaBuilder().log();

    // `upQueries` is the DDL TypeORM would run to make the database match the
    // entities. Anything here is a migration somebody did not write.
    expect(pending.upQueries.map((query) => query.query)).toEqual([]);
  });
});
