import { resolve } from 'node:path';

/**
 * Renders the production nginx config from `apps/api/.env`, before compose runs.
 *
 * The production stack has exactly one knob: `apps/api/.env`. `FRONTEND_URL` is the
 * domain the browser app is served from, `BACKEND_URL` the domain the API answers on,
 * and `PORT` the port the API listens on inside its container. nginx has to route by
 * `Host` to honour that, and a baked-in `server_name _` cannot - so the config is
 * generated here, on the host, and bind-mounted into the container the way ./certs
 * already is.
 *
 * `VITE_API_URL` is derived here too and written to `apps/web/.env.prod.generated`, which
 * `prod:up` passes as a second `--env-file`. It cannot be computed in the container:
 * it is a build arg baked into the SPA bundle by `vite build`.
 *
 * Run as `bun --env-file=apps/api/.env ./scripts/prod-config.ts` (the `bun run
 * prod:config` script), the same way `db:reset` feeds `scripts/reset-db.ts`.
 */

const ROOT = resolve(import.meta.dirname, '..');
const CONF_DIR = resolve(ROOT, 'docker', 'web', 'conf.d');
const CONF = resolve(CONF_DIR, 'default.conf');
const GENERATED_ENV = resolve(ROOT, 'apps', 'web', '.env.prod.generated');
const CERT = resolve(ROOT, 'certs', 'cert.pem');

/** Mirrors DEFAULT_HTTP_PORT in libs/service-kit/src/env.ts. */
const DEFAULT_HTTP_PORT = 5200;

const warnings: string[] = [];

function fail(message: string, ...detail: string[]): never {
  console.error(`prod-config: ${message}`);
  for (const line of detail) console.error(`  ${line}`);
  process.exit(1);
}

function warn(message: string): void {
  warnings.push(message);
}

export interface ProdConfig {
  readonly webHost: string;
  readonly apiHost: string;
  readonly apiPort: number;
  /** True when both URLs name the same host: one origin, API under /api/. */
  readonly sameOrigin: boolean;
  /** Baked into the SPA bundle. Includes the API's `api` global prefix. */
  readonly viteApiUrl: string;
}

function parseOrigin(name: string, raw: string | undefined): URL {
  if (raw === undefined || raw.trim() === '') {
    fail(
      `${name} is not set in apps/api/.env`,
      'The production stack reads FRONTEND_URL, BACKEND_URL and PORT from that file.',
    );
  }

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return fail(
      `${name} is not a URL: ${raw}`,
      'Expected a full origin, e.g. https://joinourfather.com',
    );
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    fail(`${name} must be http:// or https://, got ${url.protocol}//`);
  }

  return url;
}

/**
 * Pure: everything the generated config depends on, derived from the environment.
 */
export function derive(env: NodeJS.ProcessEnv): ProdConfig {
  const frontend = parseOrigin('FRONTEND_URL', env.FRONTEND_URL);
  const backend = parseOrigin('BACKEND_URL', env.BACKEND_URL);

  const rawPort = env.PORT ?? String(DEFAULT_HTTP_PORT);
  const apiPort = Number.parseInt(rawPort, 10);

  if (!Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535) {
    fail(`PORT must be an integer between 1 and 65535, got ${rawPort}`);
  }

  const sameOrigin = frontend.hostname === backend.hostname;

  return {
    webHost: frontend.hostname,
    apiHost: backend.hostname,
    apiPort,
    sameOrigin,
    // Relative when one origin serves both, so the session cookie stays same-site
    // and no CORS preflight is involved. Absolute when the API has its own domain.
    // apps/web/src/lib/config.ts consumes this as the full base URL, and the API's
    // global prefix (libs/service-kit/src/http-app.ts) is `api`.
    viteApiUrl: sameOrigin ? '/api' : `${backend.origin}/api`,
  };
}

const SPA_BODY = `    root   /usr/share/nginx/html;
    index  index.html;

    # SPA: any non-file route falls back to index.html so the client router
    # can handle it.
    location / {
        try_files $uri $uri/ /index.html;
    }`;

function proxyLocation(prefix: string): string {
  return `    location ${prefix} {
        proxy_pass         $api_upstream$request_uri;
        proxy_http_version 1.1;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }`;
}

interface ServerBlock {
  readonly tls: boolean;
  readonly serverName: string;
  readonly defaultServer: boolean;
  readonly proxies: boolean;
  readonly apiPort: number;
  readonly body: string;
  readonly comment: string;
}

function serverBlock(block: ServerBlock): string {
  const suffix = block.defaultServer ? ' default_server' : '';

  // Both stacks, explicitly. The nginx image normally bolts the IPv6 listener on
  // at startup by rewriting default.conf, which it cannot do here - the config is
  // bind-mounted read-only - and Cloudflare will use IPv6 if the origin has a AAAA
  // record.
  const listen = block.tls
    ? `    listen 443 ssl${suffix};\n    listen [::]:443 ssl${suffix};\n    http2 on;`
    : `    listen 80${suffix};\n    listen [::]:80${suffix};`;

  const tls = block.tls
    ? '\n    ssl_certificate     /etc/nginx/certs/cert.pem;' +
      '\n    ssl_certificate_key /etc/nginx/certs/key.pem;'
    : '';

  // A literal `proxy_pass http://api:PORT` is resolved once, when nginx loads its
  // config, and the address is cached for the life of the process - so recreating
  // the api container alone leaves nginx 502ing against an address nothing answers
  // on. Going through Docker's embedded resolver and a variable re-queries DNS.
  // `$request_uri` is explicit because a variable proxy_pass changes how nginx
  // derives the upstream path.
  const upstream = block.proxies
    ? `\n    resolver 127.0.0.11 valid=10s ipv6=off;\n    set $api_upstream http://api:${block.apiPort};\n`
    : '';

  return `# ${block.comment}\nserver {\n${listen}\n    server_name ${block.serverName};${tls}\n${upstream}\n${block.body}\n}`;
}

/**
 * Pure: the whole nginx config, as a string.
 *
 * Split hosts get one server block each, routed by `Host`; the API block proxies
 * `location /` rather than `/api/`, because the API's own global prefix is already
 * `api` and the path has to reach it unrewritten. A single host collapses to one
 * block serving the bundle with `/api/` proxied alongside it - two blocks sharing a
 * server_name on one port would make nginx warn and silently use the first.
 */
export function renderNginx(cfg: ProdConfig): string {
  const header = `# Generated by scripts/prod-config.ts from apps/api/.env - do not edit by hand.
#
# Routing comes from FRONTEND_URL (${cfg.webHost}) and BACKEND_URL (${cfg.apiHost});
# the API upstream port comes from PORT (${cfg.apiPort}). Change those in
# apps/api/.env and run \`bun run prod:config\` (or \`bun run prod:restart\`).
#
# cert.pem / key.pem come from ./certs (gitignored), mounted read-only as
# /etc/nginx/certs. Port 80 stays open and unredirected: behind Cloudflare the edge
# does the http -> https redirect, and Full (non-strict) origins are reached on 80.
`;

  const blocks: string[] = [];

  for (const tls of [true, false]) {
    const scheme = tls ? 'https' : 'http';

    if (cfg.sameOrigin) {
      blocks.push(
        serverBlock({
          tls,
          serverName: cfg.webHost,
          defaultServer: true,
          proxies: true,
          apiPort: cfg.apiPort,
          body: `${SPA_BODY}\n\n${proxyLocation('/api/')}`,
          comment: `${scheme}: bundle and API on one origin (${cfg.webHost})`,
        }),
      );
      continue;
    }

    blocks.push(
      serverBlock({
        tls,
        serverName: cfg.webHost,
        // The catch-all too, so a bare-IP or unknown-Host hit lands on the app
        // rather than on whichever block nginx happens to have parsed first.
        defaultServer: true,
        proxies: false,
        apiPort: cfg.apiPort,
        body: SPA_BODY,
        comment: `${scheme}: the web bundle (FRONTEND_URL)`,
      }),
      serverBlock({
        tls,
        serverName: cfg.apiHost,
        defaultServer: false,
        proxies: true,
        apiPort: cfg.apiPort,
        body: proxyLocation('/'),
        comment: `${scheme}: reverse proxy to the API (BACKEND_URL)`,
      }),
    );
  }

  return `${header}\n${blocks.join('\n\n')}\n`;
}

/** DNS names the certificate in ./certs actually covers, or undefined if unreadable. */
async function certHostnames(): Promise<readonly string[] | undefined> {
  if (!(await Bun.file(CERT).exists()) || Bun.which('openssl') === null) return undefined;

  const result = Bun.spawnSync(
    ['openssl', 'x509', '-in', CERT, '-noout', '-ext', 'subjectAltName'],
    { stdio: ['ignore', 'pipe', 'ignore'] },
  );

  if (result.exitCode !== 0) return undefined;

  return [...result.stdout.toString().matchAll(/DNS:([^\s,]+)/g)].map((match) => match[1]!);
}

/** Exact match, or a single-label wildcard the way TLS defines it. */
function covers(sans: readonly string[], host: string): boolean {
  return sans.some(
    (san) =>
      san === host ||
      (san.startsWith('*.') &&
        host.endsWith(san.slice(1)) &&
        host.split('.').length === san.split('.').length),
  );
}

async function collectWarnings(cfg: ProdConfig, env: NodeJS.ProcessEnv): Promise<void> {
  // nginx binds host 80 and 443. A URL naming any other port sends the browser
  // somewhere nothing is listening - which is the shape of the original bug.
  for (const [name, raw] of [
    ['FRONTEND_URL', env.FRONTEND_URL],
    ['BACKEND_URL', env.BACKEND_URL],
  ] as const) {
    const port = new URL(raw!.trim()).port;
    if (port !== '') {
      warn(`${name} names port ${port}, but the prod stack binds host 80 and 443.`);
    }
  }

  if (!env.FRONTEND_URL?.startsWith('https:') || !env.BACKEND_URL?.startsWith('https:')) {
    warn('FRONTEND_URL/BACKEND_URL are not both https - Cloudflare Full (strict) needs https.');
  }

  if (env.SESSION_SECRET === undefined || env.SESSION_SECRET.trim() === '') {
    warn('SESSION_SECRET is empty - the API refuses to start in production without it.');
  } else if (/\b(dev|change|example|placeholder|secret)\b/i.test(env.SESSION_SECRET)) {
    warn('SESSION_SECRET looks like a placeholder - production sessions are signed with it.');
  }

  if (env.NODE_ENV !== 'production') {
    warn(
      `NODE_ENV is '${env.NODE_ENV ?? 'unset'}' in apps/api/.env; the api container forces production.`,
    );
  }

  const sans = await certHostnames();
  if (sans === undefined) {
    warn('could not read the SANs from certs/cert.pem; hostname coverage unverified.');
  } else {
    const uncovered = [cfg.webHost, cfg.apiHost].filter((host) => !covers(sans, host));
    if (uncovered.length > 0) {
      warn(
        `certs/cert.pem does not cover ${uncovered.join(' or ')} (it covers ${sans.join(', ')}). ` +
          'Cloudflare Full (strict) will answer 526 - see certs/README.md.',
      );
    }
  }
}

async function main(): Promise<void> {
  const cfg = derive(process.env);

  await collectWarnings(cfg, process.env);

  // Bun.write creates docker/web/conf.d when it is missing.
  await Bun.write(CONF, renderNginx(cfg));

  await Bun.write(
    GENERATED_ENV,
    '# Generated by scripts/prod-config.ts from apps/api/.env - do not edit by hand.\n' +
      '# Passed to docker compose as a second --env-file; VITE_API_URL is a build arg,\n' +
      '# baked into the SPA bundle, so it cannot be derived inside the container.\n' +
      `VITE_API_URL=${cfg.viteApiUrl}\n`,
  );

  console.log('prod-config: derived from apps/api/.env');
  console.log(`  web            ${cfg.webHost}  -> the SPA bundle`);
  console.log(`  api            ${cfg.apiHost}  -> http://api:${cfg.apiPort}`);
  console.log(
    `  routing        ${cfg.sameOrigin ? 'one origin, API under /api/' : 'split hosts, routed by Host'}`,
  );
  console.log(`  VITE_API_URL   ${cfg.viteApiUrl}`);
  console.log('  wrote          docker/web/conf.d/default.conf, apps/web/.env.prod.generated');

  for (const message of warnings) console.warn(`prod-config: warning: ${message}`);
}

await main();
