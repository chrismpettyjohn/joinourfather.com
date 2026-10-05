export type FeatureFlagName =
  'enable-explore' | 'enable-pray' | 'enable-give' | 'enable-premium-themes' | 'enable-posts';

export const FEATURE_FLAG_DEFAULTS: Record<FeatureFlagName, boolean> = {
  'enable-explore': true,
  'enable-pray': true,
  'enable-give': true,
  'enable-premium-themes': false,
  'enable-posts': false,
};

export interface FeatureFlagsWire {
  flags: Record<FeatureFlagName, boolean>;
}

/**
 * Helper to parse a cookie string manually.
 * Works identically in Node.js and Browser environments.
 */
export function parseCookies(cookieString: string): Record<string, string> {
  const list: Record<string, string> = {};
  if (!cookieString) return list;

  cookieString.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    const name = parts.shift()?.trim();
    const val = parts.join('=')?.trim();
    if (name) {
      try {
        list[name] = decodeURIComponent(val || '');
      } catch {
        list[name] = val || '';
      }
    }
  });

  return list;
}

/**
 * Evaluates the status of a feature flag.
 * Checks for a cookie override of the format `ff_<flag-name>=true|false`.
 * Falls back to the default flag configuration if no override cookie is set.
 */
export function getFeatureFlag(flag: FeatureFlagName, cookieString?: string | null): boolean {
  if (!cookieString) {
    return FEATURE_FLAG_DEFAULTS[flag] ?? false;
  }

  const cookies = parseCookies(cookieString);
  const cookieKey = `ff_${flag}`;

  const cookie = cookies[cookieKey];

  if (cookie !== undefined) {
    const value = cookie.toLowerCase();
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
  }

  return FEATURE_FLAG_DEFAULTS[flag] ?? false;
}

/**
 * Returns all feature flags evaluated with their defaults and cookie overrides.
 */
export function getAllFeatureFlags(cookieString?: string | null): Record<FeatureFlagName, boolean> {
  const flags = {} as Record<FeatureFlagName, boolean>;
  const keys = Object.keys(FEATURE_FLAG_DEFAULTS) as FeatureFlagName[];
  for (const flag of keys) {
    flags[flag] = getFeatureFlag(flag, cookieString);
  }
  return flags;
}
