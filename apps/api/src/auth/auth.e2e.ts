import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import session from 'express-session';
import passport from 'passport';
import { AppModule } from '../app.module';
import { UserRepository } from '../database/repositories/user.repository';
import { GoogleStrategy } from './google.strategy';

describe('AuthController & GoogleStrategy (e2e)', () => {
  let app: INestApplication;
  let userRepository: UserRepository;
  let googleStrategy: GoogleStrategy;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');

    app.use(
      session({
        secret: 'test-secret-spec',
        resave: false,
        saveUninitialized: false,
      }),
    );
    app.use(passport.initialize());
    app.use(passport.session());

    await app.init();

    userRepository = moduleFixture.get(UserRepository);
    googleStrategy = moduleFixture.get(GoogleStrategy);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Local Credentials Authentication Flow', () => {
    let sessionCookie: string;

    it('/api/auth/register (POST) - registers a user and logs them in', async () => {
      const payload = {
        email: 'test-auth-e2e@example.com',
        password: 'Password123',
        name: 'Auth E2E User',
      };

      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(payload)
        .expect(201);

      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(payload.email);
      expect(res.body.user.name).toBe(payload.name);

      // Save cookie for subsequent requests
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      sessionCookie = cookies[0];
    });

    it('/api/auth/me (GET) - returns current logged-in user profile using session cookie', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', sessionCookie)
        .expect(200);

      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe('test-auth-e2e@example.com');
      expect(res.body.user.name).toBe('Auth E2E User');
    });

    it('/api/auth/logout (POST) - logs the user out and clears session', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', sessionCookie)
        .expect(201); // Controller logout doesn't specify @HttpCode so default is 201

      expect(res.body.message).toBe('Logged out');

      // Verify they are no longer logged in on subsequent /me calls
      const meRes = await request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', sessionCookie)
        .expect(200);

      expect(meRes.body.user).toBeNull();
    });

    it('/api/auth/login (POST) - authenticates valid credentials', async () => {
      const payload = {
        email: 'test-auth-e2e@example.com',
        password: 'Password123',
      };

      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send(payload)
        .expect(200);

      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(payload.email);

      // Save new cookie
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      sessionCookie = cookies[0];
    });

    it('/api/auth/login (POST) - rejects invalid password', async () => {
      const payload = {
        email: 'test-auth-e2e@example.com',
        password: 'WrongPassword',
      };

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send(payload)
        .expect(401);
    });
  });

  describe('Google Strategy & Endpoints', () => {
    it('/api/auth/google (GET) - redirects to Google OAuth page', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/google')
        .expect(302);

      // Redirect URL should point to Google accounts authorize endpoint
      expect(res.headers.location).toContain('accounts.google.com');
    });

    it('GoogleStrategy.validate - handles google callback payload successfully', async () => {
      const mockProfile: any = {
        id: 'google-id-e2e-12345',
        displayName: 'Google Test User',
        emails: [{ value: 'google-test-user@example.com' }],
        photos: [{ value: 'https://lh3.googleusercontent.com/a/avatar' }],
      };

      // Call validate directly on the Strategy
      const doneMock = jest.fn();
      await googleStrategy.validate('access', 'refresh', mockProfile, doneMock);

      expect(doneMock).toHaveBeenCalled();
      const errorArg = doneMock.mock.calls[0][0];
      const userArg = doneMock.mock.calls[0][1];

      expect(errorArg).toBeNull();
      expect(userArg).toBeDefined();
      expect(userArg.googleId).toBe(mockProfile.id);
      expect(userArg.email).toBe(mockProfile.emails[0].value);
      expect(userArg.name).toBe(mockProfile.displayName);
      expect(userArg.avatar).toBe(mockProfile.photos[0].value);

      // Check user got saved to the db
      const dbUser = await userRepository.findOne({
        where: { googleId: mockProfile.id },
      });
      expect(dbUser).toBeDefined();
      expect(dbUser!.name).toBe(mockProfile.displayName);
    });
  });
});
