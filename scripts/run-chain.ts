import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dir, '..');

interface PackageJson {
  name?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: string[] | { packages?: string[] };
}

interface WorkspacePackage {
  name: string;
  dir: string;
  scripts: Record<string, string>;
  deps: readonly string[];
}

interface Args {
  script: string;
  listOnly: boolean;
}

function fail(message: string): never {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function readPackageJson(path: string): PackageJson {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as PackageJson;
  } catch (error) {
    return fail(`could not read ${path}: ${(error as Error).message}`);
  }
}

function parseArgs(argv: readonly string[]): Args {
  const listOnly = argv.includes('--list');
  const positional = argv.filter((arg) => !arg.startsWith('-'));

  if (positional.length === 0) {
    return fail('usage: bun scripts/run-chain.ts <scriptName> [--list]');
  }
  if (positional.length > 1) {
    return fail(`expected one script name, got ${positional.length}: ${positional.join(', ')}`);
  }

  return { script: positional[0]!, listOnly };
}

function workspaceGlobs(root: PackageJson): readonly string[] {
  const workspaces = root.workspaces;
  const globs = Array.isArray(workspaces) ? workspaces : workspaces?.packages;

  if (!globs || globs.length === 0) {
    return fail('root package.json declares no workspaces');
  }

  return globs;
}

function workspaceDeps(pkg: PackageJson): readonly string[] {
  const all = { ...pkg.dependencies, ...pkg.devDependencies };

  return [
    ...new Set(
      Object.entries(all)
        .filter(([, range]) => typeof range === 'string' && range.startsWith('workspace:'))
        .map(([name]) => name),
    ),
  ].sort();
}

function discoverPackages(globs: readonly string[]): readonly WorkspacePackage[] {
  const byName = new Map<string, WorkspacePackage>();
  const dirs = new Set<string>();

  for (const pattern of globs) {
    const glob = new Bun.Glob(`${pattern.replace(/\/+$/, '')}/package.json`);

    for (const match of glob.scanSync({ cwd: ROOT, onlyFiles: true })) {
      dirs.add(dirname(match.split('\\').join('/')));
    }
  }

  for (const dir of [...dirs].sort()) {
    const pkg = readPackageJson(resolve(ROOT, dir, 'package.json'));
    const name = pkg.name;

    if (!name) {
      console.warn(`! ${dir}/package.json has no "name" — skipped`);
      continue;
    }

    const existing = byName.get(name);

    if (existing) {
      fail(`duplicate workspace package name '${name}' in ${existing.dir} and ${dir}`);
    }

    byName.set(name, {
      name,
      dir,
      scripts: pkg.scripts ?? {},
      deps: workspaceDeps(pkg),
    });
  }

  if (byName.size === 0) fail('no workspace packages found');

  const names = new Set(byName.keys());

  return [...byName.values()].map((pkg) => ({
    ...pkg,
    deps: pkg.deps.filter((dep) => names.has(dep)),
  }));
}

function findCycle(
  remaining: ReadonlySet<string>,
  depsOf: ReadonlyMap<string, readonly string[]>,
): readonly string[] {
  const state = new Map<string, 'open' | 'done'>();
  const stack: string[] = [];

  const visit = (name: string): readonly string[] | null => {
    if (state.get(name) === 'open') {
      return [...stack.slice(stack.indexOf(name)), name];
    }
    if (state.get(name) === 'done') return null;

    state.set(name, 'open');
    stack.push(name);

    for (const dep of depsOf.get(name) ?? []) {
      if (!remaining.has(dep)) continue;

      const cycle = visit(dep);

      if (cycle) return cycle;
    }

    stack.pop();
    state.set(name, 'done');

    return null;
  };

  for (const name of [...remaining].sort()) {
    const cycle = visit(name);

    if (cycle) return cycle;
  }

  return [...remaining].sort();
}

function topoSort(packages: readonly WorkspacePackage[]): readonly WorkspacePackage[] {
  const byName = new Map(packages.map((pkg) => [pkg.name, pkg]));
  const depsOf = new Map(packages.map((pkg) => [pkg.name, pkg.deps]));
  const pending = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const pkg of packages) {
    pending.set(pkg.name, pkg.deps.length);
    dependents.set(pkg.name, []);
  }

  for (const pkg of packages) {
    for (const dep of pkg.deps) {
      dependents.get(dep)!.push(pkg.name);
    }
  }

  const ready = [...pending.entries()]
    .filter(([, count]) => count === 0)
    .map(([name]) => name)
    .sort();
  const ordered: WorkspacePackage[] = [];

  while (ready.length > 0) {
    const name = ready.shift()!;

    ordered.push(byName.get(name)!);
    pending.delete(name);

    for (const dependent of dependents.get(name)!.sort()) {
      const left = (pending.get(dependent) ?? 0) - 1;

      pending.set(dependent, left);

      if (left === 0) {
        ready.push(dependent);
        ready.sort();
      }
    }
  }

  if (pending.size > 0) {
    const cycle = findCycle(new Set(pending.keys()), depsOf);

    fail(`dependency cycle among workspace packages: ${cycle.join(' -> ')}`);
  }

  return ordered;
}

function printPlan(
  script: string,
  ordered: readonly WorkspacePackage[],
  runnable: readonly WorkspacePackage[],
): void {
  const nameWidth = Math.max(...ordered.map((pkg) => pkg.name.length));
  const dirWidth = Math.max(...ordered.map((pkg) => pkg.dir.length));

  console.log(
    `plan: ${script} — ${runnable.length} of ${ordered.length} workspace packages, serial, dependencies first`,
  );

  let step = 0;

  for (const pkg of ordered) {
    const has = script in pkg.scripts;
    const marker = has ? String(++step).padStart(3) : '   ';
    const status = has ? 'run ' : 'skip';

    console.log(
      `${marker}  ${status}  ${pkg.name.padEnd(nameWidth)}  ${pkg.dir.padEnd(dirWidth)}${
        has ? `  ${pkg.scripts[script]}` : ''
      }`,
    );
  }
}

async function runChain(script: string, runnable: readonly WorkspacePackage[]): Promise<never> {
  const started = Date.now();

  for (const [index, pkg] of runnable.entries()) {
    console.log(`\n--- [${index + 1}/${runnable.length}] ${pkg.name}: ${script} (${pkg.dir})`);

    const proc = Bun.spawn(['bun', 'run', '--cwd', pkg.dir, script], {
      cwd: ROOT,
      stdin: 'inherit',
      stdout: 'inherit',
      stderr: 'inherit',
    });
    const code = await proc.exited;

    if (code !== 0) {
      console.error(
        `\n✖ ${script} failed in ${pkg.name} (${pkg.dir}) — exit code ${code}; ` +
          `${runnable.length - index - 1} package(s) not run`,
      );
      process.exit(code === 0 ? 1 : code);
    }
  }

  const seconds = ((Date.now() - started) / 1000).toFixed(1);

  console.log(`\n✔ ${script} passed in ${runnable.length} package(s) in ${seconds}s`);
  process.exit(0);
}

async function main(): Promise<void> {
  const { script, listOnly } = parseArgs(process.argv.slice(2));
  const root = readPackageJson(resolve(ROOT, 'package.json'));
  const packages = discoverPackages(workspaceGlobs(root));
  const ordered = topoSort(packages);
  const runnable = ordered.filter((pkg) => script in pkg.scripts);

  printPlan(script, ordered, runnable);

  if (listOnly) return;

  if (runnable.length === 0) {
    console.log(`\nnothing to do: no workspace package defines a '${script}' script`);
    return;
  }

  await runChain(script, runnable);
}

await main();
