#!/bin/sh
cd "$(dirname "$0")/.."
npx tsx node_modules/typeorm/cli.js migration:revert \
  -d src/database/data-source.ts
