import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { ParishRepository } from '../database/repositories/parish.repository';

describe('ParishController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    const parishRepository = moduleFixture.get(ParishRepository);
    await parishRepository.save(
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
  });

  afterAll(async () => {
    await app.close();
  });


  it('/api/parish (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/parish')
      .expect(200);

    expect(res.body.data).toBeDefined();
    expect(res.body.pagination).toBeDefined();
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('/api/parish/slug/:slug (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/parish/slug/st-marys')
      .expect(200);

    expect(res.body.slug).toBe('st-marys');
    expect(res.body.name).toContain("St. Mary's");
  });
});
