import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
/**
 * First-run setup: writes the two .env files, starts the backing services, applies
 * the migrations and seeds the shipped content.
 *
 * Safe to re-run. It never overwrites an .env that already exists, and both the
 * migrations and the seeds are idempotent.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

const ROOT = resolve(import.meta.dirname, '..');

function ask(question: string, fallback: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  return new Promise((done) =>
    rl.question(`> ${question} (${fallback}): `, (answer) => {
      rl.close();
      done(answer.trim().length > 0 ? answer.trim() : fallback);
    }),
  );
}

function run(command: string, args: readonly string[]): void {
  execFileSync(command, [...args], { stdio: 'inherit', cwd: ROOT });
}

function has(command: string): boolean {
  try {
    return execFileSync('which', [command], { encoding: 'utf8' }).trim().length > 0;
  } catch {
    return false;
  }
}

function writeIfAbsent(path: string, contents: string): boolean {
  if (existsSync(path)) {
    console.log(`  = ${path.slice(ROOT.length + 1)} already exists, left alone`);

    return false;
  }

  writeFileSync(path, contents);
  console.log(`  + ${path.slice(ROOT.length + 1)}`);

  return true;
}

if (!has('docker')) {
  console.error('\nThe docker CLI was not found on your PATH.');
  console.error('Postgres runs from docker-compose.yml, so install Docker Desktop first:');
  console.error('  https://docs.docker.com/desktop/\n');
  process.exit(1);
}

console.log('\nOur Father - development setup\n');

const apiPort = await ask('API port', '5200');
const webPort = await ask('Web port', '5201');
const dbPort = await ask('Postgres host port', '5433');
const dbName = await ask('Database name', 'parish_haven');
const dbUser = await ask('Database user', 'root');
const dbPassword = await ask('Database password', 'password');

console.log('\nwriting env files:');

writeIfAbsent(
  resolve(ROOT, 'apps/api/.env'),
  [
    `PORT=${apiPort}`,
    'NODE_ENV=development',
    '',
    '# Database - DATABASE_PORT is the host port docker compose publishes',
    'DATABASE_HOST=localhost',
    `DATABASE_PORT=${dbPort}`,
    `DATABASE_NAME=${dbName}`,
    `DATABASE_USER=${dbUser}`,
    `DATABASE_PASSWORD=${dbPassword}`,
    '',
    '# Signs the session cookie. Required in production; the fallback is refused there.',
    'SESSION_SECRET=our-father-dev-session-secret',
    '',
    `FRONTEND_URL=http://localhost:${webPort}`,
    `BACKEND_URL=http://localhost:${apiPort}`,
    '',
    '# Optional. Left blank, Google login is wired up but unusable.',
    'GOOGLE_CLIENT_ID=',
    'GOOGLE_CLIENT_SECRET=',
    `GOOGLE_CALLBACK_URL=http://localhost:${apiPort}/api/auth/google/callback`,
    '',
    '# Optional. Left blank, donations run against a simulated Stripe.',
    'STRIPE_SECRET_KEY=',
    'PLATFORM_FEE_PERCENT=5',
    '',
  ].join('\n'),
);

writeIfAbsent(
  resolve(ROOT, 'apps/web/.env'),
  [
    '# Base URL of the API, including the /api global prefix.',
    `VITE_API_URL=http://localhost:${apiPort}/api`,
    '',
  ].join('\n'),
);

console.log('\ninstalling dependencies ...');
run('bun', ['install']);

console.log('\nstarting postgres ...');
run('docker', ['compose', '--env-file', './apps/api/.env', 'up', '-d', '--wait']);

console.log('\napplying migrations ...');
run('bun', ['run', 'migrate']);

console.log('\nseeding prayers and saints ...');
run('bun', ['run', 'seed:prayers']);
run('bun', ['run', 'seed:saints']);

console.log('\nSetup complete.\n');
console.log('  bun run dev:up      # postgres + migrations + api and web under pm2');
console.log('  bun run dev:logs    # tail both');
console.log('  bun run dev:down    # stop the apps (postgres keeps running)');
console.log(`\n  api  http://localhost:${apiPort}/api`);
console.log(`  web  http://localhost:${webPort}\n`);
