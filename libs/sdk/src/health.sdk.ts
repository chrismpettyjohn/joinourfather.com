import { type HealthWire } from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class HealthSDK extends BaseSDK {
  // The base URL already carries the `/api` global prefix.
  status() {
    return this.get<HealthWire>('/health/status');
  }
}
