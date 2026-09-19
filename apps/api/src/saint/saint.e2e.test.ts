import request from 'supertest';
import { describe, expect, it } from 'bun:test';
import { SaintRepository } from '@ourfather/database';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

describe('SaintController (e2e)', () => {
  const harness = useE2E({ imports: [AppModule] });

  const saints = () => harness.get<SaintRepository>(SaintRepository);

  it('/api/saint/today (GET) - falls back when no saint matches today', async () => {
    const res = await request(harness.http).get('/api/saint/today').expect(200);

    expect(res.body.name).toBe('St. Onuphrius');
    expect(res.body.avatar).toBe('🕯️');
  });

  it('/api/saint/today (GET) - prefers a seeded saint whose feast is today', async () => {
    const today = new Date();
    const feastDate = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const seeded = await saints().save(
      saints().create({
        name: 'St. Francis of Assisi',
        feastDate,
        patronage: ['Animals', 'Environment'],
        biography: 'Patron saint of ecology and animals.',
        prayer: 'Lord, make me an instrument of your peace.',
        avatar: '🦜',
      }),
    );

    const res = await request(harness.http).get('/api/saint/today').expect(200);

    expect(res.body.id).toBe(seeded.id);
    expect(res.body.name).toBe('St. Francis of Assisi');
    expect(res.body.patronage).toContain('Animals');

    await saints().delete(seeded.id);
  });

  it('/api/saint/:id (GET) - returns one saint', async () => {
    const seeded = await saints().save(
      saints().create({
        name: 'St. Anthony',
        feastDate: '01-17',
        patronage: ['Lost Things'],
        biography: 'Biography.',
        prayer: 'Prayer.',
        avatar: '🏜️',
      }),
    );

    const res = await request(harness.http).get(`/api/saint/${seeded.id}`).expect(200);

    expect(res.body.name).toBe('St. Anthony');

    await saints().delete(seeded.id);
  });

  it('/api/saint (GET) - paginates', async () => {
    const first = await saints().save(saints().create({ name: 'Saint A', feastDate: '01-01' }));
    const second = await saints().save(saints().create({ name: 'Saint B', feastDate: '02-02' }));

    const res = await request(harness.http)
      .get('/api/saint')
      .query({ page: 1, pageSize: 10 })
      .expect(200);

    expect(res.body.pagination.total).toBeGreaterThanOrEqual(2);
    expect(res.body.pagination.page).toBe(1);

    await saints().delete(first.id);
    await saints().delete(second.id);
  });
});
