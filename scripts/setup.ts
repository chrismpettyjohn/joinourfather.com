import { resolve } from 'node:path';
/**
 * First-run setup: writes the two .env files, starts the backing services, applies
 * the migrations and seeds the shipped content.
 *
 * Safe to re-run. It never overwrites an .env that already exists, and both the
 * migrations and the seeds are idempotent.
 */

const ROOT = resolve(import.meta.dirname, '..');

function ask(question: string, fallback: string): string {
  const answer = prompt(`> ${question} (${fallback}):`)?.trim() ?? '';

  return answer.length > 0 ? answer : fallback;
}

function run(command: string, args: readonly string[]): void {
  const { exitCode } = Bun.spawnSync([command, ...args], {
    cwd: ROOT,
    stdio: ['inherit', 'inherit', 'inherit'],
  });

  if (exitCode !== 0) {
    console.error(`\n${command} ${args.join(' ')} exited with code ${exitCode}`);
    process.exit(exitCode);
  }
}

async function writeIfAbsent(path: string, contents: string): Promise<boolean> {
  if (await Bun.file(path).exists()) {
    console.log(`  = ${path.slice(ROOT.length + 1)} already exists, left alone`);

    return false;
  }

  await Bun.write(path, contents);
  console.log(`  + ${path.slice(ROOT.length + 1)}`);

  return true;
}

if (Bun.which('docker') === null) {
  console.error('\nThe docker CLI was not found on your PATH.');
  console.error('Postgres runs from docker-compose.yml, so install Docker Desktop first:');
  console.error('  https://docs.docker.com/desktop/\n');
  process.exit(1);
}

console.log('\nOur Father - development setup\n');

const apiPort = ask('API port', '5200');
const webPort = ask('Web port', '5201');
const dbPort = ask('Postgres host port', '5433');
const dbName = ask('Database name', 'parish_haven');
const dbUser = ask('Database user', 'root');
const dbPassword = ask('Database password', 'password');

console.log('\nwriting env files:');

await writeIfAbsent(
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

await writeIfAbsent(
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
