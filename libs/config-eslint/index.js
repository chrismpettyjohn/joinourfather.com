require('@rushstack/eslint-patch/modern-module-resolution');

const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

// eslint-plugin-prettier does not reliably resolve the repository's .prettierrc
// from inside this workspace layout, so it was reformatting at prettier's default
// width of 80 while `bun run format` used the configured 100. The two then
// disagreed permanently: `format` and `lint --fix` undid each other. Reading the
// file here keeps .prettierrc the single source of truth for both.
const prettierOptions = JSON.parse(
  readFileSync(resolve(__dirname, '..', '..', '.prettierrc'), 'utf8'),
);

module.exports = {
  extends: [require.resolve('gts/.eslintrc.json')],
  plugins: ['perfectionist'],
  // eslint-plugin-n derives "is this built-in available?" from the nearest
  // package.json `engines` field, and falls back to Node 8 for a package that
  // does not declare one. That is what flagged `globalThis` and
  // `URLSearchParams`. The repo targets the version in .nvmrc.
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
  overrides: [
    {
      // Command-line entry points. Exiting with a status code is the interface a
      // shell expects from them, so `process.exit` is the correct call here and
      // throwing would print a stack trace instead of a message.
      files: ['**/scripts/**/*.ts', '**/scripts/**/*.mjs', '**/migrations/cli.ts'],
      rules: {
        'n/no-process-exit': 'off',
      },
    },
  ],
};
