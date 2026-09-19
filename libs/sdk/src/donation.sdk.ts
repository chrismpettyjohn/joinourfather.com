import type { DonationSessionResponseWire, StripeOnboardResponseWire } from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class DonationSDK extends BaseSDK {
  onboardStripe(parishId: string) {
    return this.post<StripeOnboardResponseWire>(`/parish/${parishId}/stripe/onboard`);
  }

  createDonationSession(parishId: string, amount: number) {
    return this.post<DonationSessionResponseWire>(`/parish/${parishId}/donate`, { amount });
  }
}
