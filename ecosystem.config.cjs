const { execFileSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');

const root = __dirname;
const logsDir = join(root, 'logs');

// pm2 spawns without a login shell, so `bun` is not necessarily on PATH the way it
// is in a terminal. Resolve it once, here, rather than letting every app fail with
// a bare ENOENT.
function resolveBun() {
  try {
    const found = execFileSync('which', ['bun'], { encoding: 'utf8' }).trim();

    if (found.length > 0) return found;
  } catch {
    // `which` exits non-zero when nothing is found; fall through to the candidates.
  }

  const candidates = [
    process.env.BUN_INSTALL ? join(process.env.BUN_INSTALL, 'bin', 'bun') : null,
    join(homedir(), '.bun', 'bin', 'bun'),
    '/opt/homebrew/bin/bun',
    '/usr/local/bin/bun',
  ];

  for (const candidate of candidates) {
    if (candidate !== null && existsSync(candidate)) return candidate;
  }

  return 'bun';
}

const bun = resolveBun();

function service(name, overrides) {
  return {
    name,
    exec_mode: 'fork',
    instances: 1,
    watch: false,
    autorestart: true,
    restart_delay: 1000,
    min_uptime: 5000,
    max_restarts: 20,
    kill_timeout: 15000,
    kill_signal: 'SIGINT',
    merge_logs: true,
    time: false,
    out_file: join(logsDir, `${name}.log`),
    error_file: join(logsDir, `${name}.error.log`),
    ...overrides,
    env: {
      NODE_ENV: 'development',
      FORCE_COLOR: '1',
      PATH: `${join(root, 'node_modules', '.bin')}:${process.env.PATH ?? ''}`,
      ...(overrides.env ?? {}),
    },
  };
}

// pm2 is a single machine-wide daemon and identifies a process by name alone, so
// these are prefixed: a bare `api` would collide with another checkout's `api` and
// silently restart it under this repository's configuration.
const services = [
  {
    name: 'ourfather-api',
    cwd: join(root, 'apps', 'api'),
    script: bun,
    args: ['--watch', '--no-clear-screen', 'src/main.ts'],
    interpreter: 'none',
  },
  {
    name: 'ourfather-web',
    cwd: join(root, 'apps', 'web'),
    script: bun,
    args: [
      '--bun',
      join(root, 'apps', 'web', 'node_modules', '.bin', 'vite'),
      '--host',
      '127.0.0.1',
    ],
    interpreter: 'none',
  },
];

module.exports = {
  apps: services.map((descriptor) => service(descriptor.name, descriptor)),
};
