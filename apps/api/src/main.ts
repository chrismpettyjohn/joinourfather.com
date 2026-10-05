import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { configureHttpApp } from '@ourfather/service-kit';

import { AppModule } from './app.module';
import { env, isProduction, sessionSecret } from './config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // The pipeline itself lives in @ourfather/service-kit so the e2e harness boots
  // the identical application rather than an approximation of it.
  configureHttpApp(app, {
    sessionSecret,
    corsOrigins: [env.FRONTEND_URL, env.BACKEND_URL],
    secureCookies: isProduction,
    // The production stack always runs behind the nginx in docker-compose.prod.yml,
    // which is what terminates TLS. Without this, `secureCookies` above would
    // suppress every session cookie instead of marking it Secure.
    trustProxy: isProduction,
  });

  // In the production image Bun is PID 1, which gets no default signal handling:
  // without these hooks `docker stop` would wait out its timeout and SIGKILL.
  app.enableShutdownHooks();

  await app.listen(env.PORT, '0.0.0.0');

  console.log(`api listening on http://0.0.0.0:${env.PORT}/api`);
}

void bootstrap();
