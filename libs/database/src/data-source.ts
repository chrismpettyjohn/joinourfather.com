import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

import { ENTITIES } from './entities.const';
import { databaseConfigFromEnv } from './database.config';

const config = databaseConfigFromEnv();

/**
 * The DataSource the TypeORM CLI drives - `bun run migrate` and friends.
 * `synchronize` is hard-false here regardless of environment: this connection
 * exists to apply migrations, never to guess at a schema.
 */
export const AppDataSource = new DataSource({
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
