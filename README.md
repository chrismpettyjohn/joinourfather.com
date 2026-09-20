# Our Father

A Bun monorepo: a Nest HTTP API, a Svelte browser app, a Capacitor mobile shell,
and the libraries they share.

```
apps/api          Nest HTTP API, runs on bun from source
apps/web          Svelte + vite browser app
apps/mobile       Capacitor shell around the built web app
libs/database     entities, repositories, DatabaseModule, migrations
libs/service-kit  env parsing, the HTTP pipeline, health, the e2e harness
libs/types        shared structural types
libs/sdk          typed client for the API
```

## Requirements

- [Bun](https://bun.sh) 1.3+ - the only supported package manager; the install
  refuses to run under npm, pnpm or yarn
- Docker, for Postgres
- Node 24 (`.nvmrc`), used by the install guard and by vite

## First run

```bash
bun run setup
```

Writes `apps/api/.env` and `apps/web/.env` (never overwriting an existing one),
installs dependencies, starts Postgres, applies the migrations and seeds the
prayers and saints.

## The development loop

```bash
bun run dev:up        # postgres + migrations + api and web under pm2
bun run dev:logs      # tail both
bun run dev:status    # what is running
bun run dev:restart   # restart both with the current env
bun run dev:down      # stop the apps; postgres keeps running
```

`dev:up` is `docker compose up -d --wait`, then `bun run migrate`, then pm2. A
failed migration stops it there rather than starting the API against a schema that
does not match.

- api: http://localhost:5200/api
- web: http://localhost:5201
- postgres: `127.0.0.1:5433` (see below)

pm2 is a single machine-wide daemon that identifies processes by name, so these
are registered as `ourfather-api` and `ourfather-web`. A bare `api` would collide
with another checkout's `api` and silently restart it under this repository's
configuration.

Postgres publishes on **5433**, not 5432, so a second project on this machine can
keep the default. Override `DATABASE_PORT` in `apps/api/.env`; compose reads it
via `--env-file ./apps/api/.env`.

## The production stack

```bash
bun run prod:up        # build images, then start postgres + api (pm2) + web (nginx)
bun run prod:restart   # rebuild images and recreate the containers
bun run prod:down      # stop and remove the containers
```

`docker-compose.prod.yml` runs the whole stack in containers: postgres, the API
running from source under pm2, and the web bundle built with `vite build` and
served by nginx. The API image applies migrations before pm2 starts. Configuration
comes from `docker/.env.prod` (copy `docker/.env.prod.example` and fill in
`SESSION_SECRET`). It uses a separate project (`ourfather-prod`) and volume, so it
never touches the development data; its postgres publishes on **5434**.

- web: http://localhost:5201
- api: http://localhost:5200/api
- postgres: `127.0.0.1:5434`

## Everything else

```bash
bun run typecheck     # tsc --noEmit, every package, dependency order
bun run test          # bun test --isolate, every package, dependency order
bun run build         # every package that has a build
bun run lint          # eslint over every TypeScript package
bun run lint:fix
bun run format        # prettier
bun run format:check
```

`typecheck`, `test` and `build` go through `scripts/run-chain.ts`, which discovers
the workspace, orders packages by their `workspace:*` dependencies, runs them one
at a time and stops at the first failure. Add a package and it is picked up with no
further edits; `bun scripts/run-chain.ts test --list` prints the plan without
running it.

`lint` is deliberately **not** per-package: a package without its own `eslint`
dependency silently resolves whatever `bunx` fetches, which is how one library
ended up linted by eslint 10 against a repo pinned to 8.57. One root invocation,
one config.

`.prettierrc` is the single source of truth for formatting, and the root
`overrides` block pins **one** prettier version for the whole workspace. Both
halves are load-bearing: `libs/config-eslint` reads `.prettierrc` and hands it to
`eslint-plugin-prettier`, which otherwise falls back to prettier's default
80-column width; and gts pulls in its own prettier, which formatted union types
differently from the root install. Either mismatch makes `bun run format` and
`bun run lint --fix` undo each other forever.

## Database

```bash
bun run migrate           # apply pending migrations
bun run migrate:show      # what is applied
bun run migrate:revert    # undo the last one
bun run migrate:generate  # diff the entities against the database
bun run db:reset --yes    # drop, recreate, re-migrate (destructive)
bun run seed:prayers
bun run seed:saints
```

**`synchronize` is off everywhere, development included.** The schema comes from
`libs/database/migrations` and from nothing else, so what runs locally is what a
deploy produces. `libs/database/src/schema-drift.test.ts` builds a database from
the migrations alone and fails if TypeORM still has DDL it wants to run - an
entity changed without a migration fails there rather than in production.

## The web app

`bun run typecheck` covers it: `svelte-check --threshold error` gates on errors and
they are at zero. The 363 a11y and unused-export **warnings** are a separate
cleanup, visible with `bun run app:web lint:a11y`.

`svelte-check` reports **0 errors and 0 warnings**, down from 48 and 363. Keep it
there: `bun run typecheck` gates on errors and `bun run app:web lint:a11y` shows
warnings.

Clickable things are `<button>`s. They began as `<div onclick>`, which meant not
one control in the app could be reached with the keyboard; 180 were converted, and
`app.css` carries `.pressable` / `.pressable-tight` / `.pressable-inline` to strip
the user-agent button styling so the layout is unchanged. Which class depends on
whether the parent lays out in block flow or as flex/grid - see `.agents/AGENTS.md`
section 8.

Interactive overlays hold their state in `$state`, not in the DOM. Several were
still carrying their HTML-mockup handlers - `selectOnboardingParish(this)`,
`(event.target as HTMLElement).textContent = ...`, `e.currentTarget.querySelector('div').style.left` -
which threw a `ReferenceError` or `TypeError` on the first click and were invisible
because nothing type-checked the app. If you are adding an interaction, put the
state in `$state` and let the template read it; do not reach into the DOM.

## The mobile shell

`apps/mobile` is a Capacitor wrapper that ships no code of its own: it packages the
built browser bundle into a native project.

```bash
bun run app:mobile cap:add:ios       # once, per platform (needs Xcode)
bun run build                        # builds web, then copies it into the shell
bun run app:mobile cap:open:ios
```

It declares `@ourfather/web` as a dependency, which is what makes `run-chain` build
the bundle before packaging it - without that it "built" the shell first, around a
bundle that did not exist yet.

**`VITE_API_URL` is baked into the bundle at build time**, and `apps/web/.env`
points it at `localhost`. On a device `localhost` is the device, so a shell built
from a development bundle cannot reach the API and fails silently inside the web
view. `apps/mobile/scripts/check-web-bundle.ts` catches that: it warns while no
native platform is installed, and refuses to package once one is. Override with
`ALLOW_LOOPBACK_API=1` for the iOS simulator, which does share the host's
localhost.

## Tests

`bun run test` runs every package's suite serially. The API's e2e suites boot the
real application through the same `configureHttpApp` that `main.ts` uses, against
a throwaway Postgres database created from the migrations and dropped afterwards.
Each suite gets its own database, so the files do not have to agree on fixtures.

A killed run leaves its database behind; the next run sweeps anything named
`ourfather_test_*` that nothing is connected to.
