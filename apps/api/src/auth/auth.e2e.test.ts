import request from 'supertest';
import { UserEntity, UserRepository } from '@ourfather/database';
import { beforeAll, describe, expect, it, mock } from 'bun:test';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';
import { GoogleStrategy } from './google.strategy';

describe('AuthController & GoogleStrategy (e2e)', () => {
  const harness = useE2E({ imports: [AppModule] });

  let users: UserRepository;
  let googleStrategy: GoogleStrategy;

  beforeAll(() => {
    users = harness.get<UserRepository>(UserRepository);
    googleStrategy = harness.get<GoogleStrategy>(GoogleStrategy);
  });

  describe('local credentials', () => {
    const credentials = {
      email: 'test-auth-e2e@example.com',
      password: 'Password123',
      name: 'Auth E2E User',
    };
    let sessionCookie: string;

    it('POST /api/auth/register - registers and starts a session', async () => {
      const res = await request(harness.http)
        .post('/api/auth/register')
        .send(credentials)
        .expect(201);

      expect(res.body.user.email).toBe(credentials.email);
      expect(res.body.user.name).toBe(credentials.name);
      expect(res.headers['set-cookie']).toBeDefined();

      sessionCookie = res.headers['set-cookie']![0]!;
    });

    it('POST /api/auth/register - rejects a malformed email', async () => {
      await request(harness.http)
        .post('/api/auth/register')
        .send({ email: 'not-an-email', password: 'Password123', name: 'Nope' })
        .expect(400);
    });

    it('GET /api/auth/me - resolves the caller from the session cookie', async () => {
      const res = await request(harness.http)
        .get('/api/auth/me')
        .set('Cookie', sessionCookie)
        .expect(200);

      expect(res.body.user.email).toBe(credentials.email);
    });

    it('POST /api/auth/logout - ends the session', async () => {
      const res = await request(harness.http)
        .post('/api/auth/logout')
        .set('Cookie', sessionCookie)
        .expect(201);

      expect(res.body.message).toBe('Logged out');

      const after = await request(harness.http)
        .get('/api/auth/me')
        .set('Cookie', sessionCookie)
        .expect(200);

      expect(after.body.user).toBeNull();
    });

    it('POST /api/auth/login - accepts the right password', async () => {
      const res = await request(harness.http)
        .post('/api/auth/login')
        .send({ email: credentials.email, password: credentials.password })
        .expect(200);

      expect(res.body.user.email).toBe(credentials.email);
    });

    it('POST /api/auth/login - rejects the wrong password', async () => {
      await request(harness.http)
        .post('/api/auth/login')
        .send({ email: credentials.email, password: 'WrongPassword' })
        .expect(401);
    });

    it('POST /api/auth/login - upgrades a legacy bcrypt hash to argon2id', async () => {
      // What the `bcrypt` package stored for 'Password123' before Bun.password.
      const legacy = '$2b$04$zCMVJw3z/8kLgoReQBZppeZEwgCFTr9A9sxS9AocjMo.TD/AYbJve';
      const stored = async () =>
        (await users.findOne({ where: { email: credentials.email }, select: { password: true } }))
          ?.password;

      await users.update({ email: credentials.email }, { password: legacy });

      await request(harness.http)
        .post('/api/auth/login')
        .send({ email: credentials.email, password: credentials.password })
        .expect(200);

      expect(await stored()).toStartWith('$argon2id$');

      await request(harness.http)
        .post('/api/auth/login')
        .send({ email: credentials.email, password: credentials.password })
        .expect(200);
    });
  });

  describe('google', () => {
    it('GET /api/auth/google - redirects to the consent screen', async () => {
      const res = await request(harness.http).get('/api/auth/google').expect(302);

      expect(res.headers.location).toContain('accounts.google.com');
    });

    it('GoogleStrategy.validate - creates the user the callback profile describes', async () => {
      const profile = {
        id: 'google-id-e2e-12345',
        displayName: 'Google Test User',
        emails: [{ value: 'google-test-user@example.com' }],
        photos: [{ value: 'https://lh3.googleusercontent.com/a/avatar' }],
      };

      let error: unknown = 'never called';
      let user: UserEntity | null = null;

      const done = mock((err: Error | null, result: UserEntity | null) => {
        error = err;
        user = result;
      });

      await googleStrategy.validate('access', 'refresh', profile as never, done);

      expect(done).toHaveBeenCalled();

      expect(error).toBeNull();
      expect(user).not.toBeNull();
      expect(user!.googleId).toBe(profile.id);
      expect(user!.email).toBe(profile.emails[0]!.value);
      expect(user!.name).toBe(profile.displayName);
      expect(user!.avatar).toBe(profile.photos[0]!.value);

      const stored = await users.findOne({ where: { googleId: profile.id } });

      expect(stored?.name).toBe(profile.displayName);
    });
  });
});
