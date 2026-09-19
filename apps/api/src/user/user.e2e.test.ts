import request from 'supertest';
import { describe, expect, it } from 'bun:test';
import { UserRepository } from '@ourfather/database';
import { installHeaderAuth, TEST_USER_HEADER } from '@ourfather/service-kit/testing';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

describe('UserController (e2e)', () => {
  const harness = useE2E({
    imports: [AppModule],
    // Stands in for a passport session: these endpoints only need `req.user` set.
    beforeInit: (app, moduleRef) =>
      installHeaderAuth(app, (id) => moduleRef.get(UserRepository).findOne({ where: { id } })),
  });

  const users = () => harness.get<UserRepository>(UserRepository);

  const seedUser = () =>
    users().save(
      users().create({ email: 'test@example.com', password: 'password', name: 'Test User' }),
    );

  it('/api/user/me (GET) - unauthenticated returns an empty body', async () => {
    await seedUser();

    const res = await request(harness.http).get('/api/user/me').expect(200);

    expect(res.body).toEqual({});
  });

  it('/api/user/me (GET) - authenticated returns the caller', async () => {
    const user = await users().findOneOrFail({ where: { email: 'test@example.com' } });

    const res = await request(harness.http)
      .get('/api/user/me')
      .set(TEST_USER_HEADER, user.id)
      .expect(200);

    expect(res.body.id).toBe(user.id);
    expect(res.body.email).toBe(user.email);
  });

  it('/api/user/me (PUT) - updates the profile name', async () => {
    const user = await users().findOneOrFail({ where: { email: 'test@example.com' } });

    const res = await request(harness.http)
      .put('/api/user/me')
      .set(TEST_USER_HEADER, user.id)
      .send({ name: 'Updated Name E2E' })
      .expect(200);

    expect(res.body.name).toBe('Updated Name E2E');
    expect((await users().findOneOrFail({ where: { id: user.id } })).name).toBe('Updated Name E2E');
  });

  it('/api/user/me (PUT) - rejects a name that is not a string', async () => {
    const user = await users().findOneOrFail({ where: { email: 'test@example.com' } });

    // Fails with 200 unless the global ValidationPipe is installed, which is what
    // eight of the nine suites used to run without.
    await request(harness.http)
      .put('/api/user/me')
      .set(TEST_USER_HEADER, user.id)
      .send({ name: 12345 })
      .expect(400);
  });

  it('/api/user/me (PUT) - whitelisting keeps unknown properties out of the entity', async () => {
    const user = await users().findOneOrFail({ where: { email: 'test@example.com' } });

    await request(harness.http)
      .put('/api/user/me')
      .set(TEST_USER_HEADER, user.id)
      .send({ name: 'Whitelisted', isSuperAdmin: true })
      .expect(200);

    expect((await users().findOneOrFail({ where: { id: user.id } })).isSuperAdmin).toBe(false);
  });

  it('/api/user/:id (GET) - returns a user by id', async () => {
    const user = await users().findOneOrFail({ where: { email: 'test@example.com' } });

    const res = await request(harness.http).get(`/api/user/${user.id}`).expect(200);

    expect(res.body.id).toBe(user.id);
  });
});
