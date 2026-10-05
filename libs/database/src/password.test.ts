import { describe, expect, it } from 'bun:test';

import { hashPassword, verifyPassword, passwordNeedsRehash } from './password';

// Produced by the `bcrypt` package this module replaced. They stand in for the
// rows already in the users table, which have to keep verifying.
const LEGACY_SHORT = '$2b$04$zCMVJw3z/8kLgoReQBZppeZEwgCFTr9A9sxS9AocjMo.TD/AYbJve';
const LEGACY_LONG = '$2b$04$JLhy7a8tuPWhiQz9JxVVVO5DYYuTeSqQFQM9L4zcBr8M2gc/315xa';

describe('password', () => {
  it('hashes with argon2id and verifies the result', async () => {
    const hash = await hashPassword('Password123');

    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(await verifyPassword('Password123', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword', hash)).toBe(false);
    expect(passwordNeedsRehash(hash)).toBe(false);
  });

  it('verifies a legacy bcrypt hash and flags it for rehash', async () => {
    expect(await verifyPassword('Password123', LEGACY_SHORT)).toBe(true);
    expect(await verifyPassword('WrongPassword', LEGACY_SHORT)).toBe(false);
    expect(passwordNeedsRehash(LEGACY_SHORT)).toBe(true);
  });

  it('verifies a legacy bcrypt hash of a password past the 72 byte limit', async () => {
    expect(await verifyPassword('p'.repeat(100), LEGACY_LONG)).toBe(true);
    expect(await verifyPassword('q'.repeat(100), LEGACY_LONG)).toBe(false);
  });
});
