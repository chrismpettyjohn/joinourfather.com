import { afterAll, beforeAll } from 'bun:test';
import { DATABASE_CONFIG } from '@ourfather/database';
import { createThrowawayDatabase, type ThrowawayDatabase } from '@ourfather/database/testing';
import {
  createTestApp,
  type CreateTestAppOptions,
  type TestApp,
} from '@ourfather/service-kit/testing';

/**
 * One line of setup for an e2e suite: a real Postgres database built from the
 * migrations, an application configured exactly as `main.ts` configures it, and
 * teardown of both when the suite ends.
 *
 *   const harness = useE2E({ imports: [AppModule] });
 *   it('...', () => request(harness.http).get('/api/parish').expect(200));
 *
 * Each suite gets its own database rather than sharing one, because `bun test`
 * runs every file in a single process: with one shared database two suites that
 * both seed a parish called `st-marys` would collide on the unique index. The
 * database is passed in by overriding DATABASE_CONFIG, not by mutating
 * `process.env`, so it does not matter what order the files run in.
 */

export interface E2EHarness {
  /** The Nest application under test - use `harness.http` for supertest. */
  readonly app: TestApp['app'];
  readonly http: TestApp['http'];
  /** Resolve a provider, e.g. `harness.get(ParishRepository)`. */
  get<T>(token: unknown): T;
  readonly databaseName: string;
}

export function useE2E(options: CreateTestAppOptions): E2EHarness {
  let database: ThrowawayDatabase;
  let testApp: TestApp;

  beforeAll(async () => {
    database = await createThrowawayDatabase();

    testApp = await createTestApp({
      ...options,
      configure: (builder) => {
        const withDatabase = builder.overrideProvider(DATABASE_CONFIG).useValue(database.config);

        return options.configure ? options.configure(withDatabase) : withDatabase;
      },
    });
  });

  afterAll(async () => {
    await testApp?.close();
    await database?.drop();
  });

  return {
    get app() {
      return testApp.app;
    },
    get http() {
      return testApp.http;
    },
    get databaseName() {
      return database.name;
    },
    get<T>(token: unknown): T {
      return testApp.get<T>(token);
    },
  };
}
