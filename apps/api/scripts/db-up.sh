#!/bin/sh
cd "$(dirname "$0")/.."
npx tsx node_modules/typeorm/cli.js migration:run \
  -d src/database/data-source.ts
