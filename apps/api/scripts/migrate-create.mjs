import { execSync } from 'child_process';
import { resolve } from 'path';

const name = process.argv[2];
if (!name) {
  console.error('Usage: pnpm db:migrate-create <MigrationName>');
  process.exit(1);
}

const migrationsDir = resolve(import.meta.dirname, '../src/database/migrations');
const cmd = `typeorm migration:create ${migrationsDir}/${name}`;

execSync(cmd, { stdio: 'inherit', cwd: resolve(import.meta.dirname, '..') });
