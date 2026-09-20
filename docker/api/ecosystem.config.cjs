const { join } = require('node:path');

const root = '/app';
const logsDir = join(root, 'logs');

module.exports = {
  apps: [
    {
      name: 'ourfather-api',
      cwd: join(root, 'apps', 'api'),
      script: 'bun',
      args: ['src/main.ts'],
      interpreter: 'none',
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      restart_delay: 1000,
      max_restarts: 20,
      kill_timeout: 15000,
      merge_logs: true,
      out_file: join(logsDir, 'api.log'),
      error_file: join(logsDir, 'api.error.log'),
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
