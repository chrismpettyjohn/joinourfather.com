import request from 'supertest';
import { describe, expect, it } from 'bun:test';
import { ParishRepository } from '@ourfather/database';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

describe('ParishController (e2e)', () => {
  const harness = useE2E({ imports: [AppModule] });

  const seedParish = () => {
    const parishes = harness.get<ParishRepository>(ParishRepository);

    return parishes.save(
      parishes.create({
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
        tags: ['♿ Accessible', "🧒 Children's Liturgy"],
      }),
    );
  };

  it('/api/parish (GET) - lists parishes with pagination', async () => {
    await seedParish();

    const res = await request(harness.http).get('/api/parish').expect(200);

    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.pagination).toEqual({ page: 1, pageSize: 20, total: 1 });
  });

  it('/api/parish/slug/:slug (GET) - resolves by slug', async () => {
    const res = await request(harness.http).get('/api/parish/slug/st-marys').expect(200);

    expect(res.body.slug).toBe('st-marys');
    expect(res.body.name).toContain("St. Mary's");
  });

  it('/api/parish (GET) - filters on the postgres tag array', async () => {
    const res = await request(harness.http)
      .get('/api/parish')
      .query({ tags: '♿ Accessible' })
      .expect(200);

    expect(res.body.data.length).toBe(1);

    const miss = await request(harness.http)
      .get('/api/parish')
      .query({ tags: 'nonexistent-tag' })
      .expect(200);

    expect(miss.body.data.length).toBe(0);
  });

  it('/api/parish/:id (GET) - 404s on an unknown parish', async () => {
    await request(harness.http).get('/api/parish/8ec0e4f4-3a09-4a2b-9c6e-000000000000').expect(404);
  });
});
