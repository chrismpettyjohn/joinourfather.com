import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FeatureFlagsModule } from './feature-flags.module';

describe('FeatureFlagsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [FeatureFlagsModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return default feature flags when no cookies are sent', () => {
    return request(app.getHttpServer())
      .get('/api/feature-flags')
      .expect(200)
      .expect((res) => {
        expect(res.body.flags).toBeDefined();
        expect(res.body.flags['enable-explore']).toBe(true);
        expect(res.body.flags['enable-pray']).toBe(true);
        expect(res.body.flags['enable-give']).toBe(true);
        expect(res.body.flags['enable-premium-themes']).toBe(false);
      });
  });

  it('should override default feature flags when override cookies are sent', () => {
    return request(app.getHttpServer())
      .get('/api/feature-flags')
      .set('Cookie', ['ff_enable-explore=false', 'ff_enable-premium-themes=true'])
      .expect(200)
      .expect((res) => {
        expect(res.body.flags).toBeDefined();
        expect(res.body.flags['enable-explore']).toBe(false);
        expect(res.body.flags['enable-pray']).toBe(true); // default unchanged
        expect(res.body.flags['enable-give']).toBe(true); // default unchanged
        expect(res.body.flags['enable-premium-themes']).toBe(true);
      });
  });
});
