import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

/**
 * Makes sure certs/cert.pem and certs/key.pem exist, are valid, and match before
 * the prod stack boots.
 *
 * nginx refuses to start if a referenced ssl_certificate file is missing - or if
 * it is present but not parseable, in which case it crash-loops with a cryptic
 * "PEM_read_bio_X509_AUX() failed ... Expecting: TRUSTED CERTIFICATE". That is
 * what a swapped pair looks like: the private key sitting in cert.pem. So
 * `prod:up` calls this first and, whenever both files are present, verifies with
 * openssl that cert.pem is a certificate, key.pem is a private key, and that the
 * two belong to the same pair. The real files are the Cloudflare origin
 * certificate (see certs/README.md); when neither is present a self-signed
 * stand-in is minted so the stack boots locally. Never overwrites either file:
 * if only one half of a real pair is present, this stops and asks for the other.
 */

const ROOT = resolve(import.meta.dirname, '..');
const CERTS_DIR = resolve(ROOT, 'certs');
const CERT = resolve(CERTS_DIR, 'cert.pem');
const KEY = resolve(CERTS_DIR, 'key.pem');

mkdirSync(CERTS_DIR, { recursive: true });

function requireOpenssl(): void {
  if (Bun.which('openssl') === null) {
    console.error(
      'openssl was not found on your PATH; certs/cert.pem and certs/key.pem are missing.',
    );
    process.exit(1);
  }
}

function readPem(args: readonly string[]): string {
  const result = Bun.spawnSync(['openssl', ...args], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

  if (result.exitCode !== 0) throw new Error(`openssl ${args[0]} exited with ${result.exitCode}`);

  return result.stdout.toString();
}

function validatePair(): void {
  let certPub: string;
  let keyPub: string;

  try {
    certPub = readPem(['x509', '-in', CERT, '-noout', '-pubkey']);
  } catch {
    console.error('certs/cert.pem is not a valid certificate.');
    console.error(
      'It is probably the private key (the two files are swapped). Fix it so cert.pem holds',
      'the certificate and key.pem the private key (see certs/README.md).',
    );
    process.exit(1);
  }

  try {
    keyPub = readPem(['pkey', '-in', KEY, '-pubout']);
  } catch {
    console.error('certs/key.pem is not a valid private key.');
    console.error(
      'It is probably the certificate (the two files are swapped). Fix it so cert.pem holds',
      'the certificate and key.pem the private key (see certs/README.md).',
    );
    process.exit(1);
  }

  if (certPub !== keyPub) {
    console.error('certs/cert.pem and certs/key.pem do not belong to the same pair.');
    console.error(
      'Download a fresh Cloudflare origin certificate and save both halves together',
      '(see certs/README.md).',
    );
    process.exit(1);
  }
}

const hasCert = await Bun.file(CERT).exists();
const hasKey = await Bun.file(KEY).exists();

if (hasCert && hasKey) {
  requireOpenssl();
  validatePair();
  console.log('certs/cert.pem and certs/key.pem present and matching; nothing to do');
} else if (hasCert || hasKey) {
  console.error('certs/ has cert.pem or key.pem but not both.');
  console.error(
    'Drop in the missing half of the Cloudflare origin certificate (see certs/README.md).',
  );
  process.exit(1);
} else {
  requireOpenssl();

  console.log('certs/ has no certificate; minting a self-signed stand-in.');
  console.log('  Replace it with the Cloudflare origin certificate before pointing a domain here.');

  const minted = Bun.spawnSync(
    [
      'openssl',
      'req',
      '-x509',
      '-nodes',
      '-newkey',
      'rsa:2048',
      '-days',
      '825',
      '-keyout',
      KEY,
      '-out',
      CERT,
      '-subj',
      '/CN=localhost',
      '-addext',
      'subjectAltName=DNS:localhost',
    ],
    { stdio: ['inherit', 'inherit', 'inherit'], cwd: ROOT },
  );

  if (minted.exitCode !== 0) {
    console.error('openssl could not mint the stand-in certificate.');
    process.exit(1);
  }

  console.log('  + certs/cert.pem');
  console.log('  + certs/key.pem');
}
