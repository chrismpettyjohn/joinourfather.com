#!/usr/bin/env node
// Fails the install when it was started by anything other than Bun.
//
// This is a Bun workspace and only a Bun workspace. The dependency graph uses the
// `workspace:*` protocol, the lockfile is bun.lock, every lib resolves through
// `exports` straight to TypeScript source, and every root script shells out to
// `bun run --cwd`. npm or pnpm resolving this tree writes a competing lockfile and
// a differently-shaped node_modules, which is how `@ourfather/*` ends up
// unresolvable at runtime while the install itself reports success.
//
// Runs from the root `preinstall`, which npm, pnpm and yarn 1 all honour. Bun runs
// it too and passes. `--ignore-scripts` skips it, so `engines` in package.json plus
// engine-strict in .npmrc back it up for the managers that read them.

const agent = process.env.npm_config_user_agent ?? '';
const manager = agent.split(' ')[0].split('/')[0];

// No user agent means this was not run by a package manager at all - nothing to block.
if (!manager || manager === 'bun') {
  process.exit(0);
}

console.error(`
  This repository requires Bun. \`${manager}\` cannot install it.

  bun.lock, the workspace:* dependencies and every root script (app:api,
  app:web, lib:database, ...) assume Bun. Another package manager will write a
  competing lockfile and a node_modules layout the apps cannot resolve.

    curl -fsSL https://bun.sh/install | bash
    bun install
`);

process.exit(1);
