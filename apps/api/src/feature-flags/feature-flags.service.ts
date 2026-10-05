import type { Request } from 'express';

import { Injectable } from '@nestjs/common';
import { type FeatureFlagName, getFeatureFlag, getAllFeatureFlags } from '@ourfather/types';

@Injectable()
export class FeatureFlagsService {
  /**
   * Retrieves the cookie string from the Express Request object.
   */
  private getCookieString(request?: Request): string | undefined {
    return request?.headers?.cookie;
  }

  /**
   * Checks if a feature flag is enabled for the current request context.
   */
  isEnabled(flag: FeatureFlagName, request?: Request): boolean {
    const cookieString = this.getCookieString(request);
    return getFeatureFlag(flag, cookieString);
  }

  /**
   * Returns all evaluated feature flags for the current request context.
   */
  getAll(request?: Request): Record<FeatureFlagName, boolean> {
    const cookieString = this.getCookieString(request);
    return getAllFeatureFlags(cookieString);
  }
}
