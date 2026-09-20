import request from 'supertest';
import { IsString } from 'class-validator';
import { describe, expect, it } from 'bun:test';
import { Body, Controller, Module, Post } from '@nestjs/common';

import { createTestApp } from './testing/create-test-app';

class ProbeInputDTO {
  @IsString()
  name!: string;
}

@Controller('probe')
class ProbeController {
  @Post()
  echo(@Body() body: ProbeInputDTO): { received: ProbeInputDTO } {
    return { received: body };
  }
}

@Module({ controllers: [ProbeController] })
class ProbeModule {}

// Pins the guarantees main.ts relies on, so a change to configureHttpApp that
// silently drops one of them fails here rather than in production.
describe('configureHttpApp', () => {
  it('mounts everything under the /api prefix', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    await request(harness.http).post('/api/probe').send({ name: 'ok' }).expect(201);
    await request(harness.http).post('/probe').send({ name: 'ok' }).expect(404);

    await harness.close();
  });

  it('installs the ValidationPipe', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    await request(harness.http).post('/api/probe').send({ name: 42 }).expect(400);

    await harness.close();
  });

  it('strips properties the DTO does not declare', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    const res = await request(harness.http)
      .post('/api/probe')
      .send({ name: 'ok', smuggled: 'value' })
      .expect(201);

    expect(res.body.received).toEqual({ name: 'ok' });

    await harness.close();
  });
});

// Behind the production nginx the API is reached over plain HTTP on the proxy's
// side of the hop, so a `secure` cookie is only sent if the app is told to trust
// X-Forwarded-Proto. Getting this wrong is silent: the request still succeeds and
// simply carries no session, which is what a permanently logged-out app looks like.
describe('session cookie behind a TLS-terminating proxy', () => {
  it('suppresses a secure cookie when the proxy is not trusted', async () => {
    const harness = await createTestApp({
      imports: [ProbeModule],
      httpApp: { secureCookies: true },
    });

    const res = await request(harness.http)
      .post('/api/probe')
      .set('X-Forwarded-Proto', 'https')
      .send({ name: 'ok' })
      .expect(201);

    expect(res.headers['set-cookie']).toBeUndefined();

    await harness.close();
  });

  it('sends it when the proxy is trusted and reports https', async () => {
    const harness = await createTestApp({
      imports: [ProbeModule],
      httpApp: { secureCookies: true, trustProxy: true },
      beforeInit: (app) => {
        // saveUninitialized is false, so something has to touch the session
        // before there is a cookie to send at all.
        app.use((req: { session?: Record<string, unknown> }, _res: unknown, next: () => void) => {
          if (req.session) req.session.probe = 'touched';
          next();
        });
      },
    });

    const res = await request(harness.http)
      .post('/api/probe')
      .set('X-Forwarded-Proto', 'https')
      .send({ name: 'ok' })
      .expect(201);

    const cookies = res.headers['set-cookie'] as unknown as string[] | undefined;

    expect(cookies ?? []).not.toBeEmpty();
    expect((cookies ?? []).join(';')).toContain('Secure');

    await harness.close();
  });
});
