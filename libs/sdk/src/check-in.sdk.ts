import type { CheckInWire, CreateCheckInInput } from '@parishhaven/types';

import { BaseSDK } from './base.sdk';

export class CheckInSDK extends BaseSDK {
  checkIn(input: CreateCheckInInput) {
    return this.post<CheckInWire>('/check-in', input);
  }

  listMyCheckIns() {
    return this.get<CheckInWire[]>('/check-in');
  }
}
