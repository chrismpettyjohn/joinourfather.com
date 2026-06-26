import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { UserRepository } from '../database/repositories/user.repository';
import { ParishRepository } from '../database/repositories/parish.repository';
import { PostRepository } from '../database/repositories/post.repository';

describe('PostController (e2e)', () => {
  let app: INestApplication;
  let userRepository: UserRepository;
  let parishRepository: ParishRepository;
  let postRepository: PostRepository;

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
    parishRepository = moduleFixture.get(ParishRepository);
    postRepository = moduleFixture.get(PostRepository);

    // Manually seed required entities for in-memory E2E database
    const parish = await parishRepository.save(
      parishRepository.create({
        name: "St. Mary's Catholic Church",
        slug: 'st-marys',
        distance: '0.3 mi',
        label: 'Home parish',
        gradient: 'var(--primary), var(--accent-gold)',
        avatar: '⛪',
        founded: 'Est. 1852',
        followers: '1.2K',
        served: '3.4K',
        about: 'A welcoming parish in the heart of downtown, serving the community since 1852.',
        tags: ['♿ Accessible', '🧒 Children\'s Liturgy'],
      }),
    );

    const user = await userRepository.save(
      userRepository.create({
        email: 'test@example.com',
        password: 'password',
        name: 'Test User',
      }),
    );

    await postRepository.save(postRepository.create({
      authorId: user.id,
      parishId: parish.id,
      text: 'Test post for E2E feed',
    }));
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/post (GET) - retrieves feed', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/post')
      .expect(200);

    expect(res.body.data).toBeDefined();
    expect(res.body.pagination).toBeDefined();
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('/api/post (POST) - creates post', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    const parish = await parishRepository.findOne({ where: { slug: 'st-marys' } });
    expect(user).toBeDefined();
    expect(parish).toBeDefined();

    const postText = 'Hello Parish Haven from E2E test!';
    const res = await request(app.getHttpServer())
      .post('/api/post')
      .set('x-test-user-id', user!.id)
      .send({
        parishId: parish!.id,
        text: postText,
      })
      .expect(201);

    expect(res.body.text).toBe(postText);
    expect(res.body.authorName).toBe(user!.name);
  });

  it('/api/post/:id (GET) - retrieve post details', async () => {
    const posts = await postRepository.find();
    expect(posts.length).toBeGreaterThan(0);
    const post = posts[0];

    const res = await request(app.getHttpServer())
      .get(`/api/post/${post.id}`)
      .expect(200);

    expect(res.body.id).toBe(post.id);
  });

  it('/api/post/:id/like (POST) and (DELETE)', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    const posts = await postRepository.find();
    const post = posts[0];

    // Like
    await request(app.getHttpServer())
      .post(`/api/post/${post.id}/like`)
      .set('x-test-user-id', user!.id)
      .expect(201);

    // Get likes list
    const likesRes = await request(app.getHttpServer())
      .get(`/api/post/${post.id}/likes`)
      .expect(200);
    expect(likesRes.body.some((l: any) => l.userId === user!.id)).toBe(true);

    // Unlike
    await request(app.getHttpServer())
      .delete(`/api/post/${post.id}/like`)
      .set('x-test-user-id', user!.id)
      .expect(200);

    // Verify removed
    const likesRes2 = await request(app.getHttpServer())
      .get(`/api/post/${post.id}/likes`)
      .expect(200);
    expect(likesRes2.body.some((l: any) => l.userId === user!.id)).toBe(false);
  });

  it('/api/post/:id/comments (POST) and (GET)', async () => {
    const user = await userRepository.findOne({ where: { email: 'test@example.com' } });
    const posts = await postRepository.find();
    const post = posts[0];

    const commentText = 'Fabulous sermon!';
    await request(app.getHttpServer())
      .post(`/api/post/${post.id}/comments`)
      .set('x-test-user-id', user!.id)
      .send({ text: commentText })
      .expect(201);

    const commentsRes = await request(app.getHttpServer())
      .get(`/api/post/${post.id}/comments`)
      .expect(200);

    expect(commentsRes.body.some((c: any) => c.text === commentText)).toBe(true);
  });
});
