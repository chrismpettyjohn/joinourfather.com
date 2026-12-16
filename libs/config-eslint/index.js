const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const gts = require('gts');
const { defineConfig } = require('eslint/config');
const perfectionist = require('eslint-plugin-perfectionist');
const reactHooks = require('eslint-plugin-react-hooks');

// This package pins TypeScript 6 while the rest of the repository compiles with
// TypeScript 7. typescript-eslint parses through the JavaScript compiler API,
// which the native TypeScript 7 package no longer ships, so the parser needs the
// last release that has it. Only linting goes through this copy.

// eslint-plugin-prettier does not reliably resolve the repository's .prettierrc
// from inside this workspace layout, so it was reformatting at prettier's default
// width of 80 while `bun run format` used the configured 100. The two then
// disagreed permanently: `format` and `lint --fix` undid each other. Reading the
// file here keeps .prettierrc the single source of truth for both.
const prettierOptions = JSON.parse(
  readFileSync(resolve(__dirname, '..', '..', '.prettierrc'), 'utf8'),
);

module.exports = defineConfig([
  {
    ignores: ['**/node_modules/', '**/dist/', '**/coverage/', '**/*.tsbuildinfo'],
  },
  ...gts,
  {
    // Scoped to the files gts registers the typescript-eslint plugin for; a rule
    // from that plugin in an unscoped block fails on every other file type.
    files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
    plugins: { perfectionist },
    // gts points the parser at a single ./tsconfig.json. Each workspace package
    // has its own, so let the parser find the nearest one per file instead.
    languageOptions: {
      parserOptions: {
        project: null,
        projectService: true,
        tsconfigRootDir: resolve(__dirname, '..', '..'),
      },
    },
    // eslint-plugin-n derives "is this built-in available?" from the nearest
    // package.json `engines` field, and falls back to an old Node for a package
    // that does not declare one. That is what flagged `globalThis` and
    // `URLSearchParams`. Bun implements the Node 24 API surface.
    settings: {
      node: {
        version: '>=24.0.0',
      },
    },
    rules: {
      'prettier/prettier': ['error', prettierOptions],
      '@typescript-eslint/no-explicit-any': 'warn',
      'perfectionist/sort-imports': [
        'error',
        {
          type: 'line-length',
          order: 'asc',
        },
      ],
    },
  },
  {
    // The browser app is React: catch a hook called conditionally, a stale
    // closure from a missing dependency, and state set during render.
    files: ['**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // Command-line entry points. Exiting with a status code is the interface a
    // shell expects from them, so `process.exit` is the correct call here and
    // throwing would print a stack trace instead of a message.
    files: ['**/scripts/**/*.ts', '**/scripts/**/*.mjs', '**/migrations/cli.ts'],
    rules: {
      'n/no-process-exit': 'off',
    },
  },
]);
