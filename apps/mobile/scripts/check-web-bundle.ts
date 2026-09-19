import { join, resolve } from 'node:path';
/**
 * Refuses to package a browser bundle that points at a loopback address.
 *
 * `VITE_API_URL` is baked in at build time, and `apps/web/.env` sets it to
 * http://localhost:5200/api for development. On a phone `localhost` is the phone,
 * so a shell built from that bundle cannot reach the API at all - and it fails
 * silently, as a network error inside the web view, long after the build.
 *
 * The check only bites once a native platform exists. Without ios/ or android/,
 * `cap copy` has nothing to copy to and the URL cannot hurt anyone yet, so the
 * mismatch is reported and the build carries on.
 *
 * Set ALLOW_LOOPBACK_API=1 to package a loopback build deliberately - the iOS
 * simulator does share the host's localhost.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const ROOT = resolve(import.meta.dirname, '..');
const WEB_DIST = resolve(ROOT, '..', 'web', 'dist');
const PLATFORMS = ['ios', 'android'] as const;

const LOOPBACK = /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?[^"'`\s]*/g;

function bundleFiles(): string[] {
  const assets = join(WEB_DIST, 'assets');

  if (!existsSync(assets)) return [];

  return readdirSync(assets)
    .filter((name) => name.endsWith('.js'))
    .map((name) => join(assets, name));
}

const installedPlatforms = PLATFORMS.filter((name) => existsSync(join(ROOT, name)));
const files = bundleFiles();

if (files.length === 0) {
  // Nothing built yet; `cap copy` reports that far better than this script can.
  process.exit(0);
}

const found = new Set<string>();

for (const file of files) {
  for (const match of readFileSync(file, 'utf8').matchAll(LOOPBACK)) {
    found.add(match[0]);
  }
}

if (found.size === 0) process.exit(0);

const urls = [...found]
  .sort()
  .map((url) => `    ${url}`)
  .join('\n');

if (installedPlatforms.length === 0) {
  console.warn(
    `\n  note: the web bundle points at a loopback address:\n${urls}\n` +
      '  No native platform is installed yet, so nothing is packaged from it.\n' +
      '  Set VITE_API_URL in apps/web/.env to a reachable host before `cap add ios`.\n',
  );
  process.exit(0);
}

if (process.env.ALLOW_LOOPBACK_API === '1') {
  console.warn(
    `\n  ALLOW_LOOPBACK_API=1: packaging a loopback bundle for ${installedPlatforms.join(', ')}.\n`,
  );
  process.exit(0);
}

console.error(
  `\n  Refusing to package this bundle for ${installedPlatforms.join(', ')}.\n\n` +
    `  It points at a loopback address, which on a device is the device itself:\n${urls}\n\n` +
    '  Set VITE_API_URL in apps/web/.env to a host the device can reach, rebuild\n' +
    '  the web app, and try again. To package it anyway - the iOS simulator does\n' +
    "  share the host's localhost - re-run with ALLOW_LOOPBACK_API=1.\n",
);
process.exit(1);
