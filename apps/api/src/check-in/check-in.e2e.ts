import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import session from 'express-session';
import passport from 'passport';
import { AppModule } from '../app.module';
import { ParishRepository } from '../database/repositories/parish.repository';

describe('CheckInController (e2e)', () => {
  let app: INestApplication;
  let parishRepository: ParishRepository;
  let sessionCookie: string;
  let parishId: string;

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

    parishRepository = moduleFixture.get(ParishRepository);
    const parish = await parishRepository.save(
      parishRepository.create({
        name: "St. Mary's Catholic Church",
        slug: 'st-marys-check-in-test',
        distance: '0.3 mi',
        label: 'Home parish',
        gradient: 'var(--primary), var(--accent-gold)',
        avatar: '⛪',
        founded: 'Est. 1852',
        followers: '1.2K',
        served: '3.4K',
        about: 'A welcoming parish in the heart of downtown.',
        tags: ['♿ Accessible'],
      }),
    );
    parishId = parish.id;

    // Register and login user to establish authenticated session
    const registerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'checkin-user-e2e@example.com',
        password: 'Password123',
        name: 'Checkin E2E User',
      })
      .expect(201);

    const cookies = registerRes.headers['set-cookie'];
    sessionCookie = cookies[0];
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/check-in (POST) - returns 401 if not authenticated', async () => {
    await request(app.getHttpServer())
      .post('/api/check-in')
      .send({ parishId, notes: 'Some notes' })
      .expect(401);
  });

  it('/api/check-in (POST) - records check-in and returns wire DTO', async () => {
    const payload = {
      parishId,
      notes: 'Recorded a beautiful midday Mass here.',
    };

    const res = await request(app.getHttpServer())
      .post('/api/check-in')
      .set('Cookie', sessionCookie)
      .send(payload)
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.parishId).toBe(parishId);
    expect(res.body.notes).toBe(payload.notes);
    expect(res.body.parishName).toBe("St. Mary's Catholic Church");
    expect(res.body.parishGradient).toBeDefined();
    expect(res.body.parishAvatar).toBe('⛪');
    expect(res.body.visitedAt).toBeDefined();
  });

  it('/api/check-in (GET) - lists user check-ins', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/check-in')
      .set('Cookie', sessionCookie)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].parishId).toBe(parishId);
    expect(res.body[0].notes).toContain('Recorded a beautiful midday Mass');
  });
});
