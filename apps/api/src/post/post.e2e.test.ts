import request from 'supertest';
import { beforeAll, describe, expect, it } from 'bun:test';
import { installHeaderAuth, TEST_USER_HEADER } from '@ourfather/service-kit/testing';
import { ParishRepository, PostRepository, UserRepository } from '@ourfather/database';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

describe('PostController (e2e)', () => {
  const harness = useE2E({
    imports: [AppModule],
    beforeInit: (app, moduleRef) =>
      installHeaderAuth(app, (id) => moduleRef.get(UserRepository).findOne({ where: { id } })),
  });

  let userId: string;
  let parishId: string;
  let postId: string;

  beforeAll(async () => {
    const users = harness.get<UserRepository>(UserRepository);
    const parishes = harness.get<ParishRepository>(ParishRepository);
    const posts = harness.get<PostRepository>(PostRepository);

    const parish = await parishes.save(
      parishes.create({
        name: "St. Mary's Catholic Church",
        slug: 'st-marys',
        label: 'Home parish',
        about: 'A welcoming parish in the heart of downtown.',
        tags: ['♿ Accessible'],
      }),
    );
    const user = await users.save(
      users.create({ email: 'test@example.com', password: 'password', name: 'Test User' }),
    );
    const post = await posts.save(
      posts.create({ authorId: user.id, parishId: parish.id, text: 'Test post for E2E feed' }),
    );

    userId = user.id;
    parishId = parish.id;
    postId = post.id;
  });

  it('/api/post (GET) - retrieves the feed', async () => {
    const res = await request(harness.http).get('/api/post').expect(200);

    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.pagination).toBeDefined();
  });

  it('/api/post (POST) - creates a post', async () => {
    const text = 'Hello Our Father from the e2e suite';

    const res = await request(harness.http)
      .post('/api/post')
      .set(TEST_USER_HEADER, userId)
      .send({ parishId, text })
      .expect(201);

    expect(res.body.text).toBe(text);
    expect(res.body.authorName).toBe('Test User');
  });

  it('/api/post (POST) - rejects a body the DTO does not accept', async () => {
    await request(harness.http)
      .post('/api/post')
      .set(TEST_USER_HEADER, userId)
      .send({ parishId, text: 42 })
      .expect(400);
  });

  it('/api/post/:id (GET) - retrieves one post', async () => {
    const res = await request(harness.http).get(`/api/post/${postId}`).expect(200);

    expect(res.body.id).toBe(postId);
  });

  it('/api/post/:id/like (POST, DELETE) - likes and unlikes', async () => {
    await request(harness.http)
      .post(`/api/post/${postId}/like`)
      .set(TEST_USER_HEADER, userId)
      .expect(201);

    const liked = await request(harness.http).get(`/api/post/${postId}/likes`).expect(200);
    expect(liked.body.some((like: { userId: string }) => like.userId === userId)).toBe(true);

    await request(harness.http)
      .delete(`/api/post/${postId}/like`)
      .set(TEST_USER_HEADER, userId)
      .expect(200);

    const unliked = await request(harness.http).get(`/api/post/${postId}/likes`).expect(200);
    expect(unliked.body.some((like: { userId: string }) => like.userId === userId)).toBe(false);
  });

  it('/api/post/:id/comments (POST, GET) - adds and lists comments', async () => {
    const text = 'Fabulous sermon!';

    await request(harness.http)
      .post(`/api/post/${postId}/comments`)
      .set(TEST_USER_HEADER, userId)
      .send({ text })
      .expect(201);

    const res = await request(harness.http).get(`/api/post/${postId}/comments`).expect(200);

    expect(res.body.some((comment: { text: string }) => comment.text === text)).toBe(true);
  });
});
