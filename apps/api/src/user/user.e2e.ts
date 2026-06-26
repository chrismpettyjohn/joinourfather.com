import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { UserRepository } from '../database/repositories/user.repository';

describe('UserController (e2e)', () => {
  let app: INestApplication;
  let userRepository: UserRepository;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');

    // Add middleware to mock authentication in E2E tests
    app.use(async (req: any, res: any, next: any) => {
      const testUserId = req.headers['x-test-user-id'];
      if (testUserId) {
        const userRepo = moduleFixture.get(UserRepository);
        req.user = await userRepo.findOne({ where: { id: testUserId } });
      }
      next();
    });

    await app.init();
    userRepository = moduleFixture.get(UserRepository);
    await userRepository.save(
      userRepository.create({
        email: 'test@example.com',
        password: 'password',
        name: 'Test User',
      }),
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/user/me (GET) - unauthenticated returns null', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/user/me')
      .expect(200);

    expect(res.body).toEqual({});
  });

  it('/api/user/me (GET) - authenticated returns user', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    expect(user).toBeDefined();

    const res = await request(app.getHttpServer())
      .get('/api/user/me')
      .set('x-test-user-id', user!.id)
      .expect(200);

    expect(res.body.id).toBe(user!.id);
    expect(res.body.email).toBe(user!.email);
  });

  it('/api/user/me (PUT) - update profile name', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    expect(user).toBeDefined();

    const newName = 'Updated Name E2E';
    const res = await request(app.getHttpServer())
      .put('/api/user/me')
      .set('x-test-user-id', user!.id)
      .send({ name: newName })
      .expect(200);

    expect(res.body.name).toBe(newName);

    // Verify it changed in the DB
    const updatedUser = await userRepository.findOne({ where: { id: user!.id } });
    expect(updatedUser!.name).toBe(newName);
  });

  it('/api/user/:id (GET)', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    expect(user).toBeDefined();

    const res = await request(app.getHttpServer())
      .get(`/api/user/${user!.id}`)
      .expect(200);

    expect(res.body.id).toBe(user!.id);
  });
});
