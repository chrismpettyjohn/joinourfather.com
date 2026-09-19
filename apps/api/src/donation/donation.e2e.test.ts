import request from 'supertest';
import { beforeAll, describe, expect, it } from 'bun:test';
import { DonationRepository, ParishRepository } from '@ourfather/database';

import { useE2E } from '../testing/e2e';
import { AppModule } from '../app.module';

// Runs against the simulated Stripe path: with STRIPE_SECRET_KEY unset the service
// mints mock account and session ids rather than calling out to Stripe.
describe('DonationController (e2e)', () => {
  const harness = useE2E({ imports: [AppModule] });

  let parishId: string;

  beforeAll(async () => {
    const parishes = harness.get<ParishRepository>(ParishRepository);
    const parish = await parishes.save(
      parishes.create({
        name: 'Cathedral of St. Patrick',
        slug: 'cathedral',
        label: 'Following',
        about: 'The mother church of the diocese.',
        tags: ['♿ Accessible'],
      }),
    );

    parishId = parish.id;
  });

  it('POST /api/parish/:id/stripe/onboard - stores the connected account id', async () => {
    const res = await request(harness.http)
      .post(`/api/parish/${parishId}/stripe/onboard`)
      .expect(201);

    expect(res.body.url).toContain('/give?status=onboard_success');

    const parishes = harness.get<ParishRepository>(ParishRepository);
    const parish = await parishes.findOneOrFail({ where: { id: parishId } });

    expect(parish.stripeAccountId).toContain('acct_mock_');
  });

  it('POST /api/parish/:id/donate - records the donation and the platform fee', async () => {
    const res = await request(harness.http)
      .post(`/api/parish/${parishId}/donate`)
      .send({ amount: 5000 })
      .expect(201);

    expect(res.body.url).toContain('/give?status=success');
    expect(res.body.url).toContain('amount=5000');

    const donations = harness.get<DonationRepository>(DonationRepository);
    const donation = await donations.findOneOrFail({ where: { parishId } });

    expect(donation.amount).toBe(5000);
    expect(donation.platformFee).toBe(250);
    expect(donation.status).toBe('succeeded');
  });
});
