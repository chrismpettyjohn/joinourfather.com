#!/bin/sh
set -e
cd "$(dirname "$0")/.."

# Get the name from first argument, skipping '--' if present
if [ "$1" = "--" ]; then
  NAME="${2:-$(date +%s)}"
else
  NAME="${1:-$(date +%s)}"
fi

npx tsx node_modules/typeorm/cli.js migration:generate \
  -d src/database/data-source.ts \
  "src/database/migrations/$NAME"
