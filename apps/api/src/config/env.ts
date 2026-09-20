import {
  GLOBAL_PREFIX,
  baseEnvSchema,
  databaseEnvSchema,
  defineEnv,
  httpEnvSchema,
  requiredSecret,
} from '@ourfather/service-kit';

/**
 * Parsed once, here, at import time. Everything downstream reads `env.X` rather
 * than `process.env.X ?? 'some default'` at the point of use, so a typo in a
 * variable name fails the process at startup with the name in the message
 * instead of silently taking a fallback.
 */
export const env = defineEnv({
  ...baseEnvSchema,
  ...databaseEnvSchema,
  ...httpEnvSchema,
});

export const isProduction = env.NODE_ENV === 'production';

/**
 * Signs the session cookie. Falling back to a checked-in string in production
 * would let anyone who has read the repository forge a session, so
 * `requiredSecret` refuses to start there.
 */
export const sessionSecret = requiredSecret('SESSION_SECRET', 'our-father-dev-session-secret');

export const googleOAuth = {
  clientID: process.env.GOOGLE_CLIENT_ID || 'dummy-google-client-id',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy-google-client-secret',
  callbackURL:
    process.env.GOOGLE_CALLBACK_URL || `${env.BACKEND_URL}/${GLOBAL_PREFIX}/auth/google/callback`,
} as const;

export const stripe = {
  /** The literal placeholder is the signal to run Stripe in simulation. */
  secretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_dummy_key',
  platformFeePercent: Number.parseInt(process.env.PLATFORM_FEE_PERCENT || '5', 10),
} as const;

export const stripeIsSimulated = stripe.secretKey === 'sk_test_dummy_key';
