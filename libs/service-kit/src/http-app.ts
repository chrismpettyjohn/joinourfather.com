import passport from 'passport';
import session from 'express-session';
import { type INestApplication, ValidationPipe } from '@nestjs/common';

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
  /**
   * True when a reverse proxy in front of this app terminates TLS - the
   * production nginx does.
   *
   * Without it, `secureCookies` silently suppresses every `Set-Cookie`.
   * express-session refuses to send a `Secure` cookie unless it believes the
   * request arrived over HTTPS, and it asks express, which answers from the
   * socket it actually accepted on - plain HTTP, on the proxy's side of the hop.
   * The response still succeeds; it simply carries no session. Registering and
   * logging in return 201/200 and leave the browser logged out.
   */
  readonly trustProxy?: boolean;
  readonly sessionMaxAgeMs?: number;
}

export function configureHttpApp(app: INestApplication, options: HttpAppOptions): void {
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  app.setGlobalPrefix(GLOBAL_PREFIX);

  if (options.trustProxy) {
    // One hop, so one: nginx *overwrites* X-Forwarded-Proto with $scheme rather
    // than appending to it, so exactly one value ever reaches express. Trusting
    // more hops than exist would let a client forge the header.
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  app.use(
    session({
      secret: options.sessionSecret,
      resave: false,
      saveUninitialized: false,
      // Explicit, rather than relying on `trust proxy` reaching `req.secure`:
      // it is the half of the fix that is easy to drop by accident.
      proxy: options.trustProxy === true ? true : undefined,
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
