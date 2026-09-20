#!/bin/sh
set -e

echo "[prod] applying database migrations"
cd /app/libs/database
bun ./node_modules/typeorm/cli.js migration:run -d src/data-source.ts

echo "[prod] starting api under pm2"
cd /app
exec pm2-runtime start /app/docker/api/ecosystem.config.cjs
