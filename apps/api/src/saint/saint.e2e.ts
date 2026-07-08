import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { SaintRepository } from '../database/repositories/saint.repository';

describe('SaintController (e2e)', () => {
  let app: INestApplication;
  let saintRepository: SaintRepository;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    saintRepository = moduleFixture.get(SaintRepository);
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/saint/today (GET) - returns fallback saint of the day', () => {
    return request(app.getHttpServer())
      .get('/api/saint/today')
      .expect(200)
      .expect((res) => {
        expect(res.body.name).toBe('St. Onuphrius');
        expect(res.body.avatar).toBe('🕯️');
      });
  });

  it('/api/saint/today (GET) - returns seeded saint for today if exists', async () => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${month}-${day}`;

    const seededSaint = await saintRepository.save(
      saintRepository.create({
        name: 'St. Francis of Assisi',
        feastDate: dateStr,
        patronage: ['Animals', 'Environment'],
        biography: 'Patron saint of ecology and animals...',
        prayer: 'Lord, make me an instrument of your peace...',
        avatar: '🦜',
      }),
    );

    await request(app.getHttpServer())
      .get('/api/saint/today')
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(seededSaint.id);
        expect(res.body.name).toBe('St. Francis of Assisi');
        expect(res.body.avatar).toBe('🦜');
        expect(res.body.patronage).toContain('Animals');
      });

    // Cleanup
    await saintRepository.delete(seededSaint.id);
  });

  it('/api/saint/:id (GET) - returns saint by ID', async () => {
    const seededSaint = await saintRepository.save(
      saintRepository.create({
        name: 'St. Anthony',
        feastDate: '01-17',
        patronage: ['Lost Things'],
        biography: 'Biography...',
        prayer: 'Prayer...',
        avatar: '🏜️',
      }),
    );

    await request(app.getHttpServer())
      .get(`/api/saint/${seededSaint.id}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.name).toBe('St. Anthony');
      });

    await saintRepository.delete(seededSaint.id);
  });

  it('/api/saint (GET) - returns list of saints', async () => {
    const s1 = await saintRepository.save(
      saintRepository.create({ name: 'Saint A', feastDate: '01-01' }),
    );
    const s2 = await saintRepository.save(
      saintRepository.create({ name: 'Saint B', feastDate: '02-02' }),
    );

    await request(app.getHttpServer())
      .get('/api/saint?page=1&pageSize=10')
      .expect(200)
      .expect((res) => {
        expect(res.body.data).toBeDefined();
        expect(res.body.pagination.total).toBeGreaterThanOrEqual(2);
        expect(res.body.pagination.page).toBe(1);
      });

    await saintRepository.delete(s1.id);
    await saintRepository.delete(s2.id);
  });
});
