import Stripe from 'stripe';

// Pinned so a Stripe-side default bump cannot change this integration's behaviour.
const STRIPE_API_VERSION = '2023-10-16' as Stripe.StripeConfig['apiVersion'];
import { ParishRepository, DonationRepository } from '@ourfather/database';
import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';

import { env, stripe as stripeConfig, stripeIsSimulated } from '../config/env';

/** Stripe throws its own error shapes; narrow rather than assuming `.message` exists. */
function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class DonationService {
  private stripe: Stripe;
  private readonly logger = new Logger(DonationService.name);
  private readonly frontendUrl = env.FRONTEND_URL;

  constructor(
    private parishRepository: ParishRepository,
    private donationRepository: DonationRepository,
  ) {
    this.stripe = new Stripe(stripeConfig.secretKey, {
      apiVersion: STRIPE_API_VERSION,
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
      if (stripeIsSimulated) {
        const mockAccountId = `acct_mock_${Math.random().toString(36).substring(7)}`;
        parish.stripeAccountId = mockAccountId;
        await this.parishRepository.save(parish);
        this.logger.warn(`Using simulated Stripe onboarding for parish: ${parish.name}`);
        return `${this.frontendUrl}/give?status=onboard_success&mock=true&parishId=${parish.id}`;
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
        refresh_url: `${this.frontendUrl}/give?status=onboard_refresh&parishId=${parish.id}`,
        return_url: `${this.frontendUrl}/give?status=onboard_success&parishId=${parish.id}`,
        type: 'account_onboarding',
      });

      return accountLink.url;
    } catch (err) {
      this.logger.error('Stripe Connect onboarding failed', err);
      throw new BadRequestException(`Stripe Onboarding error: ${describe(err)}`);
    }
  }

  async createDonationSession(
    parishId: string,
    amount: number,
    userId?: string | null,
  ): Promise<string> {
    let parish = await this.parishRepository.findOne({ where: { id: parishId } });
    if (!parish) {
      parish = await this.parishRepository.findOne({ where: { slug: parishId } });
    }
    if (!parish) {
      throw new NotFoundException('Parish not found');
    }

    // Default platform fee to 5% if not set
    const platformFee = Math.round(amount * (stripeConfig.platformFeePercent / 100));

    // Simulated Checkout session in development if using dummy keys
    if (!parish.stripeAccountId || stripeIsSimulated) {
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

      return `${this.frontendUrl}/give?status=success&amount=${amount}&parishId=${parishId}&mock=true`;
    }

    try {
      const session = await this.stripe.checkout.sessions.create({
        allowed_payment_method_types: ['card'],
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
        success_url: `${this.frontendUrl}/give?status=success&amount=${amount}&parishId=${parishId}`,
        cancel_url: `${this.frontendUrl}/give?status=cancel`,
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
    } catch (err) {
      this.logger.error('Stripe Checkout session creation failed', err);
      throw new BadRequestException(`Stripe Checkout error: ${describe(err)}`);
    }
  }
}
