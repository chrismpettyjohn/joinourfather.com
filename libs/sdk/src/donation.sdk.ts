import type { DonationSessionResponseWire, StripeOnboardResponseWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk.js';

export class DonationSDK extends BaseSDK {
  onboardStripe(parishId: string) {
    return this.post<StripeOnboardResponseWire>(`/parish/${parishId}/stripe/onboard`);
  }

  createDonationSession(parishId: string, amount: number) {
    return this.post<DonationSessionResponseWire>(`/parish/${parishId}/donate`, { amount });
  }
}
