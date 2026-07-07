import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { ParishRepository } from '../database/repositories/parish.repository';
import { DonationRepository } from '../database/repositories/donation.repository';

@Injectable()
export class DonationService {
  private stripe: Stripe;
  private readonly logger = new Logger(DonationService.name);

  constructor(
    private parishRepository: ParishRepository,
    private donationRepository: DonationRepository,
  ) {
    const secretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_dummy_key';
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2023-10-16' as any, // Standard stable API version
    });
  }

  async onboardParish(parishId: string): Promise<string> {
    let parish = await this.parishRepository.findOne({ where: { id: parishId } });
    if (!parish) {
      parish = await this.parishRepository.findOne({ where: { slug: parishId } });
    }
    if (!parish) {
      throw new NotFoundException('Parish not found');
    }

    try {
      // Mock onboarding link in development if using dummy keys
      if (process.env.STRIPE_SECRET_KEY === undefined || process.env.STRIPE_SECRET_KEY === 'sk_test_dummy_key') {
        const mockAccountId = `acct_mock_${Math.random().toString(36).substring(7)}`;
        parish.stripeAccountId = mockAccountId;
        await this.parishRepository.save(parish);
        this.logger.warn(`Using simulated Stripe onboarding for parish: ${parish.name}`);
        return `http://localhost:5173/give?status=onboard_success&mock=true&parishId=${parish.id}`;
      }

      const account = await this.stripe.accounts.create({
        type: 'express',
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
      });

      parish.stripeAccountId = account.id;
      await this.parishRepository.save(parish);

      const accountLink = await this.stripe.accountLinks.create({
        account: account.id,
        refresh_url: `http://localhost:5173/give?status=onboard_refresh&parishId=${parish.id}`,
        return_url: `http://localhost:5173/give?status=onboard_success&parishId=${parish.id}`,
        type: 'account_onboarding',
      });

      return accountLink.url;
    } catch (err: any) {
      this.logger.error('Stripe Connect onboarding failed', err.stack);
      throw new BadRequestException(`Stripe Onboarding error: ${err.message}`);
    }
  }

  async createDonationSession(parishId: string, amount: number, userId?: string | null): Promise<string> {
    let parish = await this.parishRepository.findOne({ where: { id: parishId } });
    if (!parish) {
      parish = await this.parishRepository.findOne({ where: { slug: parishId } });
    }
    if (!parish) {
      throw new NotFoundException('Parish not found');
    }

    // Default platform fee to 5% if not set
    const feePercent = parseInt(process.env.PLATFORM_FEE_PERCENT || '5', 10);
    const platformFee = Math.round(amount * (feePercent / 100));

    // Simulated Checkout session in development if using dummy keys
    if (
      !parish.stripeAccountId ||
      process.env.STRIPE_SECRET_KEY === undefined ||
      process.env.STRIPE_SECRET_KEY === 'sk_test_dummy_key'
    ) {
      this.logger.warn(`Using simulated Stripe checkout session for parish: ${parish.name}`);
      const mockSessionId = `cs_mock_${Math.random().toString(36).substring(7)}`;

      const donation = this.donationRepository.create({
        userId: userId || null,
        parishId,
        amount,
        platformFee,
        stripeSessionId: mockSessionId,
        status: 'pending',
      });
      await this.donationRepository.save(donation);

      // Instantly mark as completed for simulation purposes in dev
      donation.status = 'succeeded';
      await this.donationRepository.save(donation);

      return `http://localhost:5173/give?status=success&amount=${amount}&parishId=${parishId}&mock=true`;
    }

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Donation to ${parish.name}`,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        payment_intent_data: {
          application_fee_amount: platformFee,
          transfer_data: {
            destination: parish.stripeAccountId,
          },
        },
        success_url: `http://localhost:5173/give?status=success&amount=${amount}&parishId=${parishId}`,
        cancel_url: `http://localhost:5173/give?status=cancel`,
      });

      const donation = this.donationRepository.create({
        userId: userId || null,
        parishId,
        amount,
        platformFee,
        stripeSessionId: session.id,
        status: 'pending',
      });
      await this.donationRepository.save(donation);

      return session.url!;
    } catch (err: any) {
      this.logger.error('Stripe Checkout session creation failed', err.stack);
      throw new BadRequestException(`Stripe Checkout error: ${err.message}`);
    }
  }
}
