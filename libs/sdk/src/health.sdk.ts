import { type HealthWire } from '@parishhaven/types';

import { BaseSDK } from './base.sdk';

export class HealthSDK extends BaseSDK {
  status() {
    return this.get<HealthWire>('/api/health/status');
  }
}
