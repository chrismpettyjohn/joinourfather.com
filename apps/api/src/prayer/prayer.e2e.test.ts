import type { ExecutionContext } from '@nestjs/common';

import request from 'supertest';
import { PrayerRepository } from '@ourfather/database';
import { afterEach, describe, expect, it } from 'bun:test';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';
import { SuperAdminGuard } from '../auth/super-admin.guard';

// Stands in for the passport session user, which these requests do not carry.
let actingUser: { id: string; isSuperAdmin: boolean } | undefined;

describe('PrayerController (e2e)', () => {
  const harness = useE2E({
    imports: [AppModule],
    configure: (builder) =>
      builder.overrideGuard(SuperAdminGuard).useValue({
        canActivate: (context: ExecutionContext) => {
          context.switchToHttp().getRequest().user = actingUser;

          return actingUser?.isSuperAdmin === true;
        },
      }),
  });

  const prayers = () => harness.get<PrayerRepository>(PrayerRepository);

  const asAdmin = () => {
    actingUser = { id: 'admin-1', isSuperAdmin: true };
  };

  const asMember = () => {
    actingUser = { id: 'member-1', isSuperAdmin: false };
  };

  const seed = (overrides: Record<string, unknown> = {}) =>
    prayers().save(
      prayers().create({
        slug: 'our-father',
        name: 'Our Father',
        subtitle: "The Lord's Prayer",
        icon: '✝️',
        category: 'traditional',
        duration: '1 min',
        body: '**Our Father, who art in heaven,**\nhallowed be thy name;',
        sortOrder: 10,
        isPublished: true,
        ...overrides,
      }),
    );

  afterEach(async () => {
    actingUser = undefined;
    await prayers().clear();
  });

  it('GET /api/prayer - lists published prayers with their markdown bodies', async () => {
    await seed();
    await seed({ slug: 'hail-mary', name: 'Hail Mary', sortOrder: 20 });

    const res = await request(harness.http).get('/api/prayer').expect(200);

    expect(res.body.pagination.total).toBe(2);
    expect(res.body.data[0].slug).toBe('our-father');
    expect(res.body.data[0].body).toContain('**Our Father');
  });

  it('POST /api/prayer - refuses an anonymous caller', async () => {
    await request(harness.http)
      .post('/api/prayer')
      .send({ slug: 'glory-be', name: 'Glory Be', body: 'text' })
      .expect(403);
  });

  it('POST /api/prayer - refuses a signed-in non-admin', async () => {
    asMember();

    await request(harness.http)
      .post('/api/prayer')
      .send({ slug: 'glory-be', name: 'Glory Be', body: 'text' })
      .expect(403);
  });

  it('POST /api/prayer - a global admin can create one', async () => {
    asAdmin();

    const res = await request(harness.http)
      .post('/api/prayer')
      .send({
        slug: 'glory-be',
        name: 'Glory Be',
        subtitle: 'Doxology',
        body: '**Glory be to the Father,**\nand to the Son',
        sortOrder: 30,
        isPublished: true,
      })
      .expect(201);

    expect(res.body.slug).toBe('glory-be');
    expect(res.body.body).toContain('**Glory be');
    expect(res.body.isPublished).toBe(true);
  });

  it('POST /api/prayer - rejects a malformed slug', async () => {
    asAdmin();

    await request(harness.http)
      .post('/api/prayer')
      .send({ slug: 'Not A Slug', name: 'Bad', body: 'text' })
      .expect(400);
  });

  it('POST /api/prayer - rejects a duplicate slug', async () => {
    await seed();
    asAdmin();

    await request(harness.http)
      .post('/api/prayer')
      .send({ slug: 'our-father', name: 'Duplicate', body: 'text' })
      .expect(409);
  });

  it('PATCH /api/prayer/:id - a global admin can edit the markdown body', async () => {
    const prayer = await seed();
    asAdmin();

    const res = await request(harness.http)
      .patch(`/api/prayer/${prayer.id}`)
      .send({ body: '## Revised\n\nNew text' })
      .expect(200);

    expect(res.body.body).toBe('## Revised\n\nNew text');
    expect(res.body.name).toBe('Our Father');
  });

  it('PATCH /api/prayer/:id - refuses non-admins', async () => {
    const prayer = await seed();
    asMember();

    await request(harness.http)
      .patch(`/api/prayer/${prayer.id}`)
      .send({ name: 'Hacked' })
      .expect(403);
  });

  it('DELETE /api/prayer/:id - a global admin can delete one', async () => {
    const prayer = await seed();
    asAdmin();

    await request(harness.http).delete(`/api/prayer/${prayer.id}`).expect(204);

    expect(await prayers().findBySlug('our-father')).toBeNull();
  });
});
