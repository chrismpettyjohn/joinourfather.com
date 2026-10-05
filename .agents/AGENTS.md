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
- **TypeScript 7 (`tsc`, the native compiler) typechecks everything.** TypeScript
  6 is installed only where a tool still needs the JavaScript compiler API:
  `libs/config-eslint` for typescript-eslint and `apps/web` for svelte-check
  (`--tsgo`, with TypeScript 7 aliased as `@typescript/native`).
- **`verbatimModuleSyntax` is on.** A type-only import is written `import type`
  or `import { type X }`. A class injected through a constructor is a value -
  never mark it `type`, or `emitDecoratorMetadata` has nothing to emit and Nest
  cannot resolve it.

## 1. Workspace Layout

```
apps/api          Nest HTTP API, runs on bun
apps/web          Svelte + vite browser app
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
  copies is how `saints` and `check_ins` ended up as entities with no migration.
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

- **Interaction state lives in `$state`, never in the DOM.** The overlays were
  converted from HTML-mockup handlers that reached for `this`, the global `event`,
  or `e.currentTarget.querySelector(...).style`. Every one of those threw on first
  click - `this` is not the element inside an arrow function, `event` is not in
  scope in a module, and `querySelector` returns `Element | null`. Read the state
  in the template and let Svelte do the updating.
- **Repeated markup is an `{#each}` over data.** The five Q&A rows, the four
  notification toggles and the three parish cards were each copy-pasted blocks with
  their own copy of the same handler.
- **A control that is clicked is a `<button>`.** A `<div onclick>` is invisible to
  the keyboard and to a screen reader, and svelte-check says so. 172 of them were
  converted in one pass; the app went from no keyboard-reachable controls to 43 on
  the home screen alone.
- **Use `.pressable` / `.pressable-tight` / `.pressable-inline`** (in `app.css`) to
  strip the user-agent button styling so the markup lays out exactly as the
  `<div>`/`<span>` it replaced. Which one depends on the _parent_:
  - `.pressable` - the parent lays out in normal block flow. It sets
    `width: stretch`, because a button sizes to its content even at
    `display: block`, and `width: 100%` would overflow by the element's own
    horizontal margins.
  - `.pressable-tight` - the parent is `display: flex` or `grid`, where a div
    sizes to its content. Stretching one of these swallows the whole row.
  - `.pressable-inline` - replaces a `<span>`.
    The reset block must stay **above** `.card`, `.card-padded` and the other
    component classes in `app.css`: it is a reset, and those classes have to win the
    way they would against a plain `<div>`.
- **A `<button>` may not contain another `<button>`.** Where the inner control
  does the _same thing_ as the outer (the map area and its magnifier, the premium
  card and its Upgrade pill), the inner one is an affordance: make it a `<span>`
  and let the outer button own the click. Where it does something _different_ -
  the clergy rows, whose panels carry Email and Call - the container is not the
  control: only the header row becomes a `<button>` and the panel sits outside it,
  which is the ordinary accordion shape.
- **A backdrop that closes a dialog is not a button.** Compare `e.target` to
  `e.currentTarget` instead of adding a `stopPropagation` handler to the panel
  inside it, and give the dialog `aria-modal`, a label, `tabindex="-1"` and an
  Escape key handler.
- **Hover effects belong in CSS, not in `onmouseenter`.** A handler that writes
  inline styles can never fire for a keyboard user; `:hover, :focus-visible` can.
- **An `<a href="...">` that goes somewhere is already accessible.** Do not convert
  it. Only an `<a href="#">` standing in for a button needs changing.
- **An `<a>` needs somewhere to go.** `href="#"` is not a destination - it scrolls
  to the top and dirties the URL. A placeholder that does not navigate yet is a
  `<span>`; it becomes an `<a href>` when the destination exists.
- `bun run typecheck` gates `apps/web` on **errors**. `bun run app:web lint:a11y`
  shows warnings, and both are now at **zero** - keep them there.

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
