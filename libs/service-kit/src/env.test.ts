import { describe, expect, it } from 'bun:test';

import {
  DEFAULT_HTTP_PORT,
  databaseEnvSchema,
  defineEnv,
  httpEnvSchema,
  requiredSecret,
} from './env';

describe('defineEnv', () => {
  it('applies defaults for everything absent', () => {
    const env = defineEnv(databaseEnvSchema, {} as NodeJS.ProcessEnv);

    expect(env.DATABASE_HOST).toBe('localhost');
    expect(env.DATABASE_PORT).toBe(5432);
    expect(env.DATABASE_NAME).toBe('parish_haven');
  });

  it('coerces a port to a number', () => {
    const env = defineEnv(databaseEnvSchema, { DATABASE_PORT: '5433' } as NodeJS.ProcessEnv);

    expect(env.DATABASE_PORT).toBe(5433);
  });

  it('defaults the frontend and backend origins to the http port', () => {
    const env = defineEnv(httpEnvSchema, {} as NodeJS.ProcessEnv);

    expect(env.PORT).toBe(DEFAULT_HTTP_PORT);
    expect(env.FRONTEND_URL).toBe('http://localhost:5201');
    expect(env.BACKEND_URL).toBe(`http://localhost:${DEFAULT_HTTP_PORT}`);
  });

  it('takes custom frontend and backend origins from the environment', () => {
    const env = defineEnv(httpEnvSchema, {
      FRONTEND_URL: 'https://app.joinourfather.dev',
      BACKEND_URL: 'https://api.joinourfather.dev',
    } as NodeJS.ProcessEnv);

    expect(env.FRONTEND_URL).toBe('https://app.joinourfather.dev');
    expect(env.BACKEND_URL).toBe('https://api.joinourfather.dev');
  });

  it('names every offending variable when the environment is wrong', () => {
    const parse = () =>
      defineEnv({ ...databaseEnvSchema, ...httpEnvSchema }, {
        DATABASE_PORT: 'not-a-port',
        PORT: '70000',
      } as NodeJS.ProcessEnv);

    expect(parse).toThrow(/DATABASE_PORT/);
    expect(parse).toThrow(/PORT/);
  });

  it('reads a boolean out of the usual truthy spellings', () => {
    for (const raw of ['1', 'true', 'TRUE', 'yes', 'on']) {
      expect(
        defineEnv(databaseEnvSchema, { DATABASE_SYNCHRONIZE: raw } as NodeJS.ProcessEnv)
          .DATABASE_SYNCHRONIZE,
      ).toBe(true);
    }

    for (const raw of ['0', 'false', '', 'no']) {
      expect(
        defineEnv(databaseEnvSchema, { DATABASE_SYNCHRONIZE: raw } as NodeJS.ProcessEnv)
          .DATABASE_SYNCHRONIZE,
      ).toBe(false);
    }
  });

  it('leaves synchronize off when nothing sets it', () => {
    expect(defineEnv(databaseEnvSchema, {} as NodeJS.ProcessEnv).DATABASE_SYNCHRONIZE).toBe(false);
  });
});

describe('requiredSecret', () => {
  it('takes the value when one is set', () => {
    expect(
      requiredSecret('SESSION_SECRET', 'dev-fallback', {
        SESSION_SECRET: 'real',
      } as NodeJS.ProcessEnv),
    ).toBe('real');
  });

  it('falls back in development so a fresh clone starts', () => {
    expect(
      requiredSecret('SESSION_SECRET', 'dev-fallback', {
        NODE_ENV: 'development',
      } as NodeJS.ProcessEnv),
    ).toBe('dev-fallback');
  });

  it('refuses to start in production with the fallback', () => {
    expect(() =>
      requiredSecret('SESSION_SECRET', 'dev-fallback', {
        NODE_ENV: 'production',
      } as NodeJS.ProcessEnv),
    ).toThrow(/SESSION_SECRET must be set in production/);
  });

  it('accepts a real value in production', () => {
    expect(
      requiredSecret('SESSION_SECRET', 'dev-fallback', {
        NODE_ENV: 'production',
        SESSION_SECRET: 'from-the-vault',
      } as NodeJS.ProcessEnv),
    ).toBe('from-the-vault');
  });
});
