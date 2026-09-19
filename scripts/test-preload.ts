// Loaded before every `bun test` process (see [test].preload in bunfig.toml).
//
// TypeORM and Nest both read decorator metadata through the reflect-metadata
// polyfill, which has to be installed before the first decorated class is
// evaluated. In an app that is `main.ts`'s first import; under the test runner
// there is no single entrypoint, so it goes here.
import 'reflect-metadata';
