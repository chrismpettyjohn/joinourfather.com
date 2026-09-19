import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { createTestApp, type TestApp } from '@ourfather/service-kit/testing';

import { FeatureFlagsModule } from './feature-flags.module';

// The only suite that needs no database: feature flags are derived entirely from
// the request's cookies, so it boots the one module rather than the whole app.
describe('FeatureFlagsController (e2e)', () => {
  let harness: TestApp;

  beforeAll(async () => {
    harness = await createTestApp({ imports: [FeatureFlagsModule] });
  });

  afterAll(async () => {
    await harness.close();
  });

  it('returns the defaults when no override cookies are sent', async () => {
    const res = await request(harness.http).get('/api/feature-flags').expect(200);

    expect(res.body.flags['enable-explore']).toBe(true);
    expect(res.body.flags['enable-pray']).toBe(true);
    expect(res.body.flags['enable-give']).toBe(true);
    expect(res.body.flags['enable-premium-themes']).toBe(false);
  });

  it('lets an override cookie flip a single flag and leaves the rest alone', async () => {
    const res = await request(harness.http)
      .get('/api/feature-flags')
      .set('Cookie', ['ff_enable-explore=false', 'ff_enable-premium-themes=true'])
      .expect(200);

    expect(res.body.flags['enable-explore']).toBe(false);
    expect(res.body.flags['enable-premium-themes']).toBe(true);
    expect(res.body.flags['enable-pray']).toBe(true);
    expect(res.body.flags['enable-give']).toBe(true);
  });
});
