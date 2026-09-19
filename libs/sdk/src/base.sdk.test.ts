import { afterEach, describe, expect, it } from 'bun:test';

import { ApiError, BaseSDK } from './base.sdk';

class ProbeSDK extends BaseSDK {
  buildQuery(
    params: Record<string, string | number | boolean | undefined | null | readonly string[]>,
  ) {
    return this.query(params);
  }

  fetchJson<T>(path: string) {
    return this.get<T>(path);
  }

  sendJson<T>(path: string, body: unknown) {
    return this.post<T>(path, body);
  }
}

const originalFetch = globalThis.fetch;

function respondWith(status: number, body: string, contentType = 'application/json'): void {
  const stub = async () =>
    new Response(body.length > 0 ? body : null, {
      status,
      headers: { 'content-type': contentType },
    });

  globalThis.fetch = stub as unknown as typeof fetch;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('BaseSDK.query', () => {
  const sdk = new ProbeSDK('http://localhost:5200/api');

  it('omits undefined and null instead of stringifying them', () => {
    expect(sdk.buildQuery({ page: 1, pageSize: 20, parishId: undefined, cursor: null })).toBe(
      '?page=1&pageSize=20',
    );
  });

  it('joins an array on commas and drops an empty one', () => {
    expect(sdk.buildQuery({ tags: ['a', 'b'] })).toBe('?tags=a%2Cb');
    expect(sdk.buildQuery({ tags: [] })).toBe('');
  });

  it('returns an empty string rather than a bare question mark', () => {
    expect(sdk.buildQuery({})).toBe('');
    expect(sdk.buildQuery({ page: undefined })).toBe('');
  });
});

describe('BaseSDK trailing slash', () => {
  it('does not double the slash between base and path', () => {
    const withSlash = new ProbeSDK('http://localhost:5200/api/');
    const withoutSlash = new ProbeSDK('http://localhost:5200/api');

    expect(withSlash.buildQuery({ a: 1 })).toBe(withoutSlash.buildQuery({ a: 1 }));
  });
});

describe('BaseSDK.request', () => {
  const sdk = new ProbeSDK('http://localhost:5200/api');

  it('decodes a JSON body', async () => {
    respondWith(200, JSON.stringify({ id: 'p1' }));

    expect(await sdk.fetchJson<{ id: string }>('/parish/p1')).toEqual({ id: 'p1' });
  });

  it('returns undefined for 204', async () => {
    respondWith(204, '');

    expect(await sdk.fetchJson('/prayer/p1')).toBeUndefined();
  });

  it('throws ApiError carrying the status', async () => {
    respondWith(409, JSON.stringify({ message: 'Slug already exists' }));

    const error = (await sdk.sendJson('/prayer', {}).catch((caught) => caught)) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.isConflict).toBe(true);
    expect(error.message).toBe('Slug already exists');
  });

  it('flattens the ValidationPipe message array', async () => {
    respondWith(400, JSON.stringify({ message: ['name must be a string', 'slug must match'] }));

    const error = (await sdk.sendJson('/prayer', {}).catch((caught) => caught)) as ApiError;

    expect(error.status).toBe(400);
    expect(error.message).toBe('name must be a string, slug must match');
  });

  it('falls back to the status when the error body is not JSON', async () => {
    respondWith(502, '<html>bad gateway</html>', 'text/html');

    const error = (await sdk.fetchJson('/parish').catch((caught) => caught)) as ApiError;

    expect(error.status).toBe(502);
    expect(error.message).toBe('Request failed with status 502');
  });

  it('reports an unparseable 200 body rather than returning undefined', async () => {
    respondWith(200, '<html>proxy error</html>', 'text/html');

    const error = (await sdk.fetchJson('/parish').catch((caught) => caught)) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toContain('Expected JSON');
  });
});
