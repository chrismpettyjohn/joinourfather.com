/**
 * Password hashing through `Bun.password`, which is built into the runtime: no
 * native addon to compile on install and no build toolchain in the image.
 *
 * New hashes are argon2id. Rows written before the switch hold bcrypt hashes from
 * the `bcrypt` package; `Bun.password.verify` reads the algorithm out of the hash
 * itself, so those keep working, and `passwordNeedsRehash` lets a successful
 * login upgrade them in place.
 */

/** bcrypt reads at most this many bytes of a password. */
const BCRYPT_MAX_BYTES = 72;

function isBcryptHash(hash: string): boolean {
  return hash.startsWith('$2');
}

export async function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password, 'argon2id');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (isBcryptHash(hash)) {
    const bytes = Buffer.from(password, 'utf8');

    // The `bcrypt` package silently truncated a long password to bcrypt's limit;
    // Bun instead pre-hashes one with SHA-512. Truncate the same way here or every
    // legacy hash of a password past the limit would stop verifying.
    if (bytes.length > BCRYPT_MAX_BYTES) {
      return Bun.password.verify(bytes.subarray(0, BCRYPT_MAX_BYTES), hash);
    }
  }

  return Bun.password.verify(password, hash);
}

/** True for a hash that verifies today but was not produced by `hashPassword`. */
export function passwordNeedsRehash(hash: string): boolean {
  return !hash.startsWith('$argon2id$');
}
