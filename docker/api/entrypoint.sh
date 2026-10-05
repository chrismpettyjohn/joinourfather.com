#!/bin/sh
set -e

echo "[prod] applying database migrations"
cd /app/libs/database
bun ./node_modules/typeorm/cli.js migration:run -d src/data-source.ts

# exec, so Bun is PID 1 and receives the SIGTERM `docker stop` sends. Restarts
# are compose's job (`restart: unless-stopped`), and logs go to stdout for
# `docker compose logs` instead of to files inside the container.
echo "[prod] starting api"
cd /app/apps/api
exec bun src/main.ts
