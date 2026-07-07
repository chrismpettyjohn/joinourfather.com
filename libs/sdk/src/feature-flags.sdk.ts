import { type FeatureFlagsWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk.js';

export class FeatureFlagsSDK extends BaseSDK {
  getAll() {
    return this.get<FeatureFlagsWire>('/api/feature-flags');
  }
}
