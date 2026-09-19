/**
 * Thrown for any non-2xx response. Carries the status alongside the message so a
 * caller can branch on it - a 401 means "log in", a 409 means "already exists",
 * and before this existed both arrived as an indistinguishable `Error`.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }
}

export type QueryValue = string | number | boolean | undefined | null;

export abstract class BaseSDK {
  protected readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  /** Drops undefined and null entries so `?page=1` never becomes `?page=1&tags=undefined`. */
  protected query(params: Record<string, QueryValue | readonly string[]>): string {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;

      if (Array.isArray(value)) {
        if (value.length > 0) search.append(key, value.join(','));
        continue;
      }

      search.append(key, String(value));
    }

    const encoded = search.toString();

    return encoded.length > 0 ? `?${encoded}` : '';
  }

  protected async request<T>(
    path: string,
    method: string,
    body?: unknown,
    options: RequestInit = {},
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) ?? {}),
    };

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
    });

    const text = await response.text().catch(() => '');
    const parsed = parseJson(text);

    if (!response.ok) {
      throw new ApiError(response.status, messageFrom(parsed, response.status), parsed);
    }

    // 204, and any 2xx with an empty body, carry no value to decode.
    if (response.status === 204 || text.length === 0) {
      return undefined as T;
    }

    if (parsed === undefined) {
      throw new ApiError(
        response.status,
        `Expected JSON from ${method} ${path}, got: ${text.slice(0, 120)}`,
      );
    }

    return parsed as T;
  }

  protected get<T>(path: string, options?: RequestInit): Promise<T> {
    return this.request<T>(path, 'GET', undefined, options);
  }

  protected post<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(path, 'POST', body, options);
  }

  protected put<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(path, 'PUT', body, options);
  }

  protected patch<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(path, 'PATCH', body, options);
  }

  protected delete<T>(path: string, options?: RequestInit): Promise<T> {
    return this.request<T>(path, 'DELETE', undefined, options);
  }
}

function parseJson(text: string): unknown {
  if (text.length === 0) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Nest's exception filter puts the useful text in `message`, which may be an array from the ValidationPipe. */
function messageFrom(body: unknown, status: number): string {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as { message: unknown }).message;

    if (typeof message === 'string' && message.length > 0) return message;
    if (Array.isArray(message) && message.length > 0) return message.join(', ');
  }

  return `Request failed with status ${status}`;
}
