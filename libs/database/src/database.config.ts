import { Global, Module } from '@nestjs/common';
import { databaseEnvSchema, defineEnv } from '@ourfather/service-kit';

/**
 * Connection settings as data, resolved through an injection token rather than
 * read from `process.env` inside the module factory.
 *
 * That indirection is what lets a caller supply its own database without
 * mutating the environment: the e2e harness points each suite at its own
 * throwaway database, and a script or worker can connect without a `.env` at all.
 */

export interface DatabaseConfig {
  readonly host: string;
  readonly port: number;
  readonly username: string;
  readonly password: string;
  readonly database: string;
  readonly synchronize: boolean;
  readonly logging: boolean;
}

export const DATABASE_CONFIG = 'DATABASE_CONFIG';

export function databaseConfigFromEnv(source?: NodeJS.ProcessEnv): DatabaseConfig {
  const env = defineEnv(databaseEnvSchema, source);

  return {
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    username: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    database: env.DATABASE_NAME,
    synchronize: env.DATABASE_SYNCHRONIZE,
    logging: env.DATABASE_LOGGING,
  };
}

/**
 * Global so `TypeOrmModule.forRootAsync` can inject the token from inside the
 * dynamic module it builds, and so `overrideProvider(DATABASE_CONFIG)` in a test
 * reaches it.
 */
@Global()
@Module({
  providers: [{ provide: DATABASE_CONFIG, useFactory: () => databaseConfigFromEnv() }],
  exports: [DATABASE_CONFIG],
})
export class DatabaseConfigModule {}
