import passport from 'passport';
import session from 'express-session';
import { INestApplication, ValidationPipe } from '@nestjs/common';

/**
 * The one definition of the HTTP request pipeline.
 *
 * Both `main.ts` and the e2e harness call this, so a test can never exercise a
 * differently-configured application than the one that ships. Before it existed,
 * eight of nine suites ran without the global ValidationPipe: every DTO rule and
 * every `whitelist: true` strip was untested.
 */

export const GLOBAL_PREFIX = 'api';

export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface HttpAppOptions {
  readonly sessionSecret: string;
  /** Origins allowed to make credentialed requests. */
  readonly corsOrigins: readonly string[];
  /** Send the session cookie over HTTPS only. True in any real deployment. */
  readonly secureCookies: boolean;
  readonly sessionMaxAgeMs?: number;
}

export function configureHttpApp(app: INestApplication, options: HttpAppOptions): void {
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  app.setGlobalPrefix(GLOBAL_PREFIX);

  app.use(
    session({
      secret: options.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: options.sessionMaxAgeMs ?? SESSION_MAX_AGE_MS,
        httpOnly: true,
        secure: options.secureCookies,
        sameSite: 'lax',
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  app.enableCors({
    origin: [...options.corsOrigins],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });
}
