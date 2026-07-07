import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { ParishRepository } from '../database/repositories/parish.repository';
import { DonationRepository } from '../database/repositories/donation.repository';

describe('DonationController (e2e)', () => {
  let app: INestApplication;
  let parishRepository: ParishRepository;
  let donationRepository: DonationRepository;
  let parishId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    parishRepository = moduleFixture.get(ParishRepository);
    donationRepository = moduleFixture.get(DonationRepository);

    const parish = await parishRepository.save(
      parishRepository.create({
        name: "Cathedral of St. Patrick",
        slug: 'cathedral',
        distance: '2.1 mi',
        label: 'Following',
        gradient: '#059669, #34D399',
        avatar: '⛪',
        founded: 'Est. 1845',
        followers: '2.8K',
        served: '6.2K',
        about: 'The mother church of the diocese.',
        tags: ['♿ Accessible'],
      }),
    );
    parishId = parish.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/parish/:id/stripe/onboard (POST)', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/parish/${parishId}/stripe/onboard`)
      .expect(201);

    expect(res.body.url).toBeDefined();
    expect(res.body.url).toContain('/give?status=onboard_success');

    // Confirm that the stripe account ID is saved on the parish
    const updatedParish = await parishRepository.findOne({ where: { id: parishId } });
    expect(updatedParish?.stripeAccountId).toBeDefined();
    expect(updatedParish?.stripeAccountId).toContain('acct_mock_');
  });

  it('/api/parish/:id/donate (POST)', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/parish/${parishId}/donate`)
      .send({ amount: 5000 }) // $50.00
      .expect(201);

    expect(res.body.url).toBeDefined();
    expect(res.body.url).toContain('/give?status=success');
    expect(res.body.url).toContain('amount=5000');

    // Confirm that the donation database entity was created in a successful state for simulation
    const donation = await donationRepository.findOne({ where: { parishId } });
    expect(donation).toBeDefined();
    expect(donation?.amount).toBe(5000);
    expect(donation?.platformFee).toBe(250); // 5% of 5000 is 250
    expect(donation?.status).toBe('succeeded');
  });
});
