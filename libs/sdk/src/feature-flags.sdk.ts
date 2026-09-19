import { type FeatureFlagsWire } from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class FeatureFlagsSDK extends BaseSDK {
  // The base URL already carries the `/api` global prefix - a second one here
  // produced /api/api/feature-flags, which 404s.
  getAll() {
    return this.get<FeatureFlagsWire>('/feature-flags');
  }
}
