# OurFather Development Guidelines & Rules

This project follows a strict set of architectural rules for the runtime, the
workspace layout, data transfer objects (DTOs), API response structures ("Wires"),
database repositories, and type sharing. All future modifications must adhere to
these guidelines.

---

## 0. Runtime & Package Manager

- **Bun, and only Bun.** The lockfile is `bun.lock`, dependencies use the
  `workspace:*` protocol, and every root script shells out to `bun run --cwd`.
  `scripts/only-bun.mjs` runs from `preinstall` and fails the install under npm,
  pnpm or yarn; `engines` plus `engine-strict` in `.npmrc` back it up for the
  managers that read them.
- **The API runs from source.** `bun --watch src/main.ts` in development,
  `bun src/main.ts` otherwise. There is no `nest build`, no webpack step and no
  `dist/`.
- **`tsconfig.json` must `extends` a relative path**, never the
  `@ourfather/config-typescript` package name. Bun does not resolve a package-name
  `extends`, so it silently falls back to TC39 decorators and every Nest and
  TypeORM decorator breaks at runtime. `tsc` resolves both, which is what makes
  the failure so confusing.
- **Reach for the Bun built-in before a dependency.** Passwords go through
  `Bun.password` (`libs/database/src/password.ts`), `.env` is loaded by the
  runtime, one-off Postgres work in scripts and test support uses `Bun.SQL`, and
  scripts use `Bun.file`, `Bun.write`, `Bun.Glob`, `Bun.spawnSync` and
  `Bun.which`. Do not add `bcrypt`, `dotenv` or a `child_process` wrapper back.
  `pg` stays only because TypeORM's postgres driver requires it.
- **`[run] bun = true` in `bunfig.toml`** runs every package script under Bun,
  including CLIs with a node shebang. Nothing here needs Node installed.
- **Shared dependency versions live in the root `workspaces.catalog`.** A package
  that needs one of them declares `"catalog:"`, not a range of its own.
- **TypeScript 7 (`tsc`, the native compiler) typechecks everything**, the web
  app's `.tsx` included. TypeScript 6 is installed only where a tool still needs
  the JavaScript compiler API: `libs/config-eslint`, for typescript-eslint.
- **`verbatimModuleSyntax` is on.** A type-only import is written `import type`
  or `import { type X }`. A class injected through a constructor is a value -
  never mark it `type`, or `emitDecoratorMetadata` has nothing to emit and Nest
  cannot resolve it.

## 1. Workspace Layout

```
apps/api          Nest HTTP API, runs on bun
apps/web          React 19 + vite browser app, built on design-kit
apps/mobile       Capacitor shell around the built web app
libs/database     entities, repositories, DatabaseModule, migrations
libs/service-kit  env parsing, the HTTP pipeline, health, the e2e harness
libs/types        shared structural types - Wires and inputs
libs/sdk          typed client for the API, used by apps/web
scripts/*         one-off jobs (seeds, setup, db reset, run-chain)
```

- **Libraries ship TypeScript source, not a build.** Each declares
  `"exports": { ".": "./src/index.ts" }`; no library has an `outDir`, a `build`
  script, or a `dist/`. A library that resolves one way through `main` and another
  through a tsconfig `paths` entry is how a stale `dist/` gets served to half the
  repo.
- **No `resolve.alias` for workspace libraries in vite.** Bun links them into
  `node_modules` and `exports` points at the source; an alias is a second copy of
  that mapping that has to be maintained by hand.
- `bun scripts/run-chain.ts <script>` discovers every workspace package and runs
  the named script in dependency order, serially, stopping at the first failure.
  `build`, `typecheck`, `test` and `lint` all go through it. A new package is
  picked up with no further edits.

## 2. Configuration

- **Environment is parsed once, through a schema.** `defineEnv` in
  `@ourfather/service-kit` builds a typed object at startup; a bad value fails the
  process immediately with every problem named. **Do not read `process.env`
  outside `apps/api/src/config/env.ts`** - a typo there is a startup failure, a
  typo at the point of use is a silent fallback.
- **A secret never falls back to a checked-in default in production.** Use
  `requiredSecret(name, developmentFallback)`, which returns the fallback in
  development and throws in production.

## 3. Database

- **`synchronize` is off, everywhere, including development.** The schema comes
  from migrations in `libs/database/migrations` and from nothing else. Left on, a
  dev database silently diverges from what the migrations produce and the
  divergence is only found in production.
- **The entity list lives once**, in `libs/database/src/entities.const.ts`.
  `DatabaseModule`, `AppDataSource` and the tests all read it. Three hand-kept
  copies is how `saints` ended up as an entity with no migration.
- **`libs/database/src/schema-drift.test.ts` must stay green.** It builds a
  database from the migrations alone and asserts TypeORM has no DDL left to run.
  An entity change without a migration fails there.
- **Connection settings arrive through the `DATABASE_CONFIG` token**, not from
  `process.env` inside the module factory. That is what lets a test point one
  suite at its own database and a script connect without a `.env`.
- **Relations are typed `Relation<T>`** (a type-only import from `typeorm`).
  Without the wrapper, `emitDecoratorMetadata` emits a runtime reference to the
  related class and any cycle - `post <-> like`, `post <-> comment` - throws
  "Cannot access 'PostEntity' before initialization" the moment the entities load
  as ESM.
- **All database access goes through a custom repository** extending
  `BaseRepository`. Do not inject `@InjectRepository(Entity) Repository<Entity>`.
  Custom queries (`getFeed`, `findAllPaginated`) are methods on the repository.
- **No CRUD-only services.** A controller calls the repository directly. A service
  exists only where there is real behaviour (`DonationService`, `AuthService`).

## 4. Request Inputs & DTO Validation

- All incoming bodies use a DTO class decorated with `class-validator`, and
  implement the matching interface from `@ourfather/types` (e.g.
  `export class AuthRegisterInputDTO implements AuthRegisterInput`).
- Use the `@GetUser()` parameter decorator to inject the authenticated user rather
  than reading it off `@Req()`.

## 5. API Responses ("Wires")

- Endpoints return Wire DTOs (`UserWireDTO`, `ParishWireDTO`) or arrays of them.
  Do not wrap them in ad hoc envelopes.
- Entity-to-wire conversion is a static `fromEntity(...)` on the Wire DTO.
  Controllers contain no mapping code.
- Paginated endpoints return the generic `PaginatedWire<T>` from
  `@ourfather/types`. Do not define `PaginatedParishWireDTO` and friends.

## 6. Typings & Shared Libraries

- Everything in `libs/types` is exported from the barrel `libs/types/src/index.ts`.
- `libs/sdk` mirrors the controllers' return types exactly. Its `BaseSDK` throws
  `ApiError`, which carries the HTTP status - callers branch on
  `isUnauthorized` / `isConflict` rather than matching on message text. Build query
  strings with the inherited `this.query({...})`, which drops `undefined` instead
  of stringifying it.
- The SDK base URL already contains the `/api` prefix. A path here starts at the
  controller: `/parish`, not `/api/parish`.
- Custom request interfaces (`RequestWithUser`, `AuthenticatedRequest`) live in
  `apps/api/src/app.d.ts`.

## 7. Tests

- `bun test --isolate`, always. Every file needs its own fresh global: passport's
  serializers, TypeORM's metadata store and the class-validator registry are all
  module-level singletons, and without isolation one suite's closed DataSource
  services another suite's request.
- **e2e suites run against a real Postgres database built from the migrations.**
  `useE2E` in `apps/api/src/testing/e2e.ts` creates a throwaway database per suite
  and drops it afterwards. There is no sqlite and no `synchronize` anywhere in the
  test path - that combination is what hid two missing migrations and a missing
  `uuid-ossp` extension.
- **e2e suites boot through `createTestApp`**, never by assembling an app by hand.
  It applies `configureHttpApp`, the same function `main.ts` uses, so a test cannot
  exercise a differently-configured application than the one that ships.
- Test files are named `*.test.ts` (`*.e2e.test.ts` for e2e), which is what bun
  discovers by default.

## 8. The browser app

`apps/web` is React 19 on `@ex-operato/design-kit`. The kit owns type, surfaces
and components (`ListSection`/`Cell`, `Sheet`, `Segmented`, `Navbar`, ...);
`src/app.css` holds only the brand palette (`--of-*`, which also sets `--dk-tint`),
the app shell and the layouts the kit has no component for.

- **App state is one zustand store, `useApp`, in `src/lib/state.ts`; actions are
  plain functions beside it.** Components read with a selector -
  `useApp((s) => s.thing)` - never the whole store, or every change re-renders
  them. Actions use `useApp.getState()` / `useApp.setState()`, which are
  synchronous, so `setUrl()` always sees the state just written.
- **A selector returns a primitive or an existing reference**, never a fresh
  object, array or element: zustand compares with `Object.is`, so a new value
  each call re-renders on every store change (or loops).
- **State local to one screen is `useState`.** Lift it into the store only when
  another screen or the URL needs it.
- **Derive, do not sync.** A value computable from props or state is computed in
  render (or `useMemo`), not copied into state by a `useEffect` - see the map
  overlay's selection. `react-hooks/set-state-in-effect` enforces it.
- **A ref is not read or written during render.** Update a "latest value" ref
  from an effect (`useLayoutEffect` when effects in the same commit read it).
- **Interaction state lives in React state, never in the DOM.** Do not reach for
  `querySelector(...).style`.
- **Repeated markup is a `.map()` over data with a stable `key`**, not
  copy-pasted blocks.
- **`eslint-plugin-react-hooks` runs on every `.tsx`.** A disabled
  `exhaustive-deps` needs a comment saying why (see `ParishMap`, whose Leaflet
  setup is deliberately mount-only).
- **Use design-kit before writing CSS.** A settings row is a `Cell`, a group of
  them a `ListSection`, a modal a `Sheet`, a toggle group `Segmented`. Brand
  colours are `var(--of-primary)` and friends; never hard-code the palette.
- **A control that is clicked is a `<button>`** (or a kit component that renders
  one: `Cell` with `onClick`, `Chip`, `Button`). A `<div onClick>` is invisible to
  the keyboard and to a screen reader.
- **A `<button>` may not contain another `<button>`.** Where the inner control
  does the _same thing_ as the outer (the map preview and its "Open map" pill),
  the inner one is an affordance: a `<span>` (`<span class="dk-btn sm">` looks
  like a button) and the outer button owns the click. Where it does something
  _different_, the container is not the control - see the map overlay's rows,
  where the row body and its View button are sibling buttons.
- **Dialogs are design-kit `Sheet`s**, which are native `<dialog>`s: focus, Escape
  and the backdrop are handled. Do not hand-roll a backdrop.
- **Hover effects belong in CSS, inside `@media (hover: hover)`**, not in
  `onMouseEnter`. A handler that writes inline styles never fires for a keyboard
  user.
- **An `<a href="...">` that goes somewhere is already accessible.** Do not convert
  it. A placeholder that does not navigate yet is a `<button>` or a `<span>`, never
  `<a href="#">`.
- **Leaflet is a global** (loaded from a CDN in `index.html`) and its marker HTML
  is injected at runtime, so the pin styles live in the global `app.css` and any
  text put into marker HTML is escaped first.
- `bun run typecheck` gates `apps/web` on errors with `tsc`; `bun run lint` covers
  its `.tsx` with the rest of the repository.

## 9. Lint and formatting

- **One root `eslint` invocation covers every TypeScript package.** Do not add a
  per-package `lint` script: a package that does not depend on `eslint` itself
  resolves whatever `bunx` downloads. The config is flat (`eslint.config.js` at
  the root, the rules in `libs/config-eslint`).
- **`.prettierrc` is the only formatting config, and one prettier version serves
  the whole workspace** (pinned by `overrides` in the root package.json). Two
  separate things made `bun run format` and `bun run lint --fix` undo each other:
  `eslint-plugin-prettier` does not resolve `.prettierrc` on its own in this
  layout, so `libs/config-eslint` reads the file and passes it in; and gts brings
  its own prettier, which broke union types onto separate lines where the root
  version kept them on one. Same config, different version, permanent argument.
- **Adding a `prettier` dependency anywhere means re-checking the pin.** Run
  `bun run format && bun run lint:fix` twice and confirm both stay clean - if they
  keep changing the same file back and forth, two prettiers are installed again.
- **`eslint --fix` is not trusted blind.** It once truncated a call expression in
  `parish.controller.ts` mid-run. Diff the result before accepting it, and never
  put `--fix` inside the `lint` script itself - that is why 142 errors went
  unnoticed for so long.
- `.prettierignore` excludes the prayer markdown (content, where line breaks are
  part of the text) and the generated TypeORM migrations.
- `any` is a warning, not an error, but new ones need a reason. The casts in
  `BaseRepository` are the sanctioned kind: TypeORM cannot prove a generic
  `T extends ObjectLiteral` has an `id`.

## 10. The mobile shell

- `apps/mobile` ships no code of its own. It packages the built browser bundle, so
  it **declares `@ourfather/web` as a dependency** - that is what makes
  `run-chain` build the bundle before packaging it.
- `webDir` in `capacitor.config.ts` must match vite's output directory
  (`../web/dist`). It said `../web/build`, so `cap copy` failed outright.
- **`VITE_API_URL` is baked into the bundle at build time.** A development bundle
  points at `localhost`, which on a device is the device itself, and the resulting
  app fails silently inside the web view.
  `apps/mobile/scripts/check-web-bundle.ts` guards this: a warning while no native
  platform is installed, a hard failure once one is, and `ALLOW_LOOPBACK_API=1` for
  the iOS simulator, which does share the host's localhost.
- `ios/` and `android/` are generated by `cap add` and are not in the repo. They
  hold real native configuration, so commit them once they exist rather than
  ignoring them.
