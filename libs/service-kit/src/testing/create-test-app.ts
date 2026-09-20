import type { ModuleMetadata } from '@nestjs/common/interfaces';

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule, TestingModuleBuilder } from '@nestjs/testing';

import { HttpAppOptions, configureHttpApp } from '../http-app';

/**
 * Boots an application for an e2e suite through the same `configureHttpApp` the
 * real entrypoint uses.
 *
 * Every suite previously assembled its own app by hand and eight of the nine
 * forgot the global ValidationPipe, so DTO validation and `whitelist: true`
 * stripping went untested while production ran with both. Going through one
 * function makes that class of drift impossible.
 */

export const TEST_SESSION_SECRET = 'our-father-e2e-secret';

export const TEST_FRONTEND_URL = 'http://localhost:5201';

export interface CreateTestAppOptions {
  readonly imports: NonNullable<ModuleMetadata['imports']>;
  /** Provider and guard overrides, applied to the builder before it compiles. */
  readonly configure?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
  /** Runs after the pipeline is configured and before `app.init()`. */
  readonly beforeInit?: (app: INestApplication, moduleRef: TestingModule) => void | Promise<void>;
  /**
   * Overrides for the pipeline itself, for suites that need to exercise a
   * different deployment shape - `secureCookies` and `trustProxy` are what the
   * production stack turns on and development does not.
   */
  readonly httpApp?: Partial<Omit<HttpAppOptions, 'sessionSecret' | 'corsOrigins'>>;
}

export interface TestApp {
  readonly app: INestApplication;
  readonly moduleRef: TestingModule;
  /** The server supertest wraps: `request(harness.http)`. */
  readonly http: ReturnType<INestApplication['getHttpServer']>;
  get<T>(token: unknown): T;
  close(): Promise<void>;
}

export async function createTestApp(options: CreateTestAppOptions): Promise<TestApp> {
  const builder = Test.createTestingModule({ imports: options.imports });
  const moduleRef = await (options.configure ? options.configure(builder) : builder).compile();

  const app = moduleRef.createNestApplication();

  configureHttpApp(app, {
    sessionSecret: TEST_SESSION_SECRET,
    corsOrigins: [TEST_FRONTEND_URL],
    secureCookies: false,
    ...options.httpApp,
  });

  await options.beforeInit?.(app, moduleRef);

  await app.init();

  return {
    app,
    moduleRef,
    http: app.getHttpServer(),
    get<T>(token: unknown): T {
      return moduleRef.get<T>(token as never);
    },
    async close(): Promise<void> {
      await app.close();
    },
  };
}

/**
 * Stands in for a passport session: a request carrying `x-test-user-id` arrives
 * with `req.user` already resolved.
 *
 * Suites reached for this ad hoc, each with its own copy of the middleware. It
 * belongs next to `createTestApp` so the header name is defined once.
 */
export const TEST_USER_HEADER = 'x-test-user-id';

export function installHeaderAuth(
  app: INestApplication,
  resolve: (id: string) => Promise<unknown>,
): void {
  app.use(async (request: Record<string, unknown>, _response: unknown, next: () => void) => {
    const headers = request.headers as Record<string, string | undefined>;
    const id = headers[TEST_USER_HEADER];

    if (id !== undefined && id.length > 0) {
      request.user = await resolve(id);
    }

    next();
  });
}
