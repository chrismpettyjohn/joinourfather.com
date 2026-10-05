import request from 'supertest';
import { ParishRepository } from '@ourfather/database';
import { beforeAll, describe, expect, it } from 'bun:test';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

describe('CheckInController (e2e)', () => {
  const harness = useE2E({ imports: [AppModule] });

  let parishId: string;
  let sessionCookie: string;

  beforeAll(async () => {
    const parishes = harness.get<ParishRepository>(ParishRepository);
    const parish = await parishes.save(
      parishes.create({
        name: "St. Mary's Catholic Church",
        slug: 'st-marys-check-in',
        label: 'Home parish',
        avatar: '⛪',
        about: 'A welcoming parish in the heart of downtown.',
        tags: ['♿ Accessible'],
      }),
    );
    parishId = parish.id;

    // A real registration, so the suite exercises the same session cookie the
    // browser would carry rather than a stand-in for one.
    const registered = await request(harness.http)
      .post('/api/auth/register')
      .send({
        email: 'checkin-user-e2e@example.com',
        password: 'Password123',
        name: 'Checkin E2E User',
      })
      .expect(201);

    sessionCookie = registered.headers['set-cookie']![0]!;
  });

  it('/api/check-in (POST) - 401s without a session', async () => {
    await request(harness.http)
      .post('/api/check-in')
      .send({ parishId, notes: 'Some notes' })
      .expect(401);
  });

  it('/api/check-in (POST) - records a check-in', async () => {
    const notes = 'Recorded a beautiful midday Mass here.';

    const res = await request(harness.http)
      .post('/api/check-in')
      .set('Cookie', sessionCookie)
      .send({ parishId, notes })
      .expect(201);

    expect(res.body.parishId).toBe(parishId);
    expect(res.body.notes).toBe(notes);
    expect(res.body.parishName).toBe("St. Mary's Catholic Church");
    expect(res.body.parishAvatar).toBe('⛪');
    expect(res.body.visitedAt).toBeDefined();
  });

  it('/api/check-in (GET) - lists the caller check-ins', async () => {
    const res = await request(harness.http)
      .get('/api/check-in')
      .set('Cookie', sessionCookie)
      .expect(200);

    expect(res.body.length).toBe(1);
    expect(res.body[0].parishId).toBe(parishId);
    expect(res.body[0].notes).toContain('Recorded a beautiful midday Mass');
  });
});
