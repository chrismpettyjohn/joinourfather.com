import { z } from 'zod';

/**
 * Bun loads `.env` from the working directory before the first module runs, so
 * nothing here imports a loader.
 *
 * Environment is parsed once, at startup, through a schema - never read ad hoc
 * from `process.env` at the point of use. A missing or malformed value fails the
 * process immediately with every problem listed, instead of surfacing as
 * `undefined` somewhere deep inside a request.
 *
 * Schemas are raw shapes rather than finished `z.object`s so an app composes only
 * the pieces it needs:
 *
 *   export const env = defineEnv({ ...baseEnvSchema, ...databaseEnvSchema });
 */

export const DEFAULT_DATABASE_PORT = 5432;

export const DEFAULT_HTTP_PORT = 5200;

/** `'1' | 'true' | 'yes' | 'on'` are true; everything else, including unset, is false. */
const booleanFromString = (fallback: boolean) =>
  z
    .string()
    .optional()
    .transform((raw) =>
      raw === undefined || raw === ''
        ? fallback
        : ['1', 'true', 'yes', 'on'].includes(raw.toLowerCase()),
    );

export const baseEnvSchema = {
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
};

export const databaseEnvSchema = {
  DATABASE_HOST: z.string().min(1).default('localhost'),
  DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(DEFAULT_DATABASE_PORT),
  DATABASE_USER: z.string().min(1).default('root'),
  DATABASE_PASSWORD: z.string().default('password'),
  DATABASE_NAME: z.string().min(1).default('parish_haven'),
  /**
   * Schema changes come from migrations, never from TypeORM's synchronize. Left on,
   * a dev database silently diverges from what the migrations actually produce and
   * the divergence is only discovered in production. Off by default, everywhere.
   */
  DATABASE_SYNCHRONIZE: booleanFromString(false),
  DATABASE_LOGGING: booleanFromString(false),
};

export const httpEnvSchema = {
  PORT: z.coerce.number().int().min(0).max(65535).default(DEFAULT_HTTP_PORT),
  /** Origin the browser app is served from: the CORS allow-list and the OAuth return target. */
  FRONTEND_URL: z.string().min(1).default('http://localhost:5201'),
  /** Public origin the API is reachable at: the OAuth callback base. */
  BACKEND_URL: z.string().min(1).default(`http://localhost:${DEFAULT_HTTP_PORT}`),
};

export function loadEnv<S extends z.ZodRawShape>(
  schema: z.ZodObject<S>,
  source: NodeJS.ProcessEnv = process.env,
): z.infer<z.ZodObject<S>> {
  const parsed = schema.safeParse(source);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');

    throw new Error(`Invalid environment:\n${issues}`);
  }

  return parsed.data;
}

export function defineEnv<S extends z.ZodRawShape>(
  shape: S,
  source?: NodeJS.ProcessEnv,
): z.infer<z.ZodObject<S>> {
  return loadEnv(z.object(shape), source);
}

export type BaseEnv = z.infer<z.ZodObject<typeof baseEnvSchema>>;
export type DatabaseEnv = z.infer<z.ZodObject<typeof databaseEnvSchema>>;
export type HttpEnv = z.infer<z.ZodObject<typeof httpEnvSchema>>;

/**
 * A secret that must never fall back to a checked-in default outside development.
 * Returns the fallback in development so a fresh clone starts without ceremony,
 * and refuses to start in production so the placeholder can never ship.
 */
export function requiredSecret(
  name: string,
  developmentFallback: string,
  source: NodeJS.ProcessEnv = process.env,
): string {
  const value = source[name];

  if (value !== undefined && value.length > 0) return value;

  if (source.NODE_ENV === 'production') {
    throw new Error(
      `${name} must be set in production - refusing to start with the development fallback.`,
    );
  }

  return developmentFallback;
}
