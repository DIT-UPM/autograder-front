// SPDX-License-Identifier: AGPL-3.0-or-later
// The only code that talks to the network. The session is an HttpOnly cookie the browser sends on
// its own: nothing here reads, keeps or sends a secret, apart from the login request itself.
import { NETWORK_ERROR, ServiceError, UNEXPECTED_RESPONSE } from '../../domain/errors';

export type Query = Record<string, string | number | boolean | null | undefined>;

export interface HttpClient {
  get<T>(path: string, query?: Query): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body?: unknown): Promise<T>;
  delete(path: string): Promise<void>;
}

export interface HttpClientOptions {
  /** Where the API is, as seen from the browser: nginx (and Vite in development) proxy it. */
  baseUrl?: string;
  /** Called when the service answers 401: the session expired or was closed. */
  onUnauthorized?: () => void;
  fetch?: typeof fetch;
}

/** The back end requires it, with the session cookie, on every request that changes something. */
export const CSRF_HEADER = { 'X-Requested-With': 'autograder' };

/** Each segment of a path, encoded: names come from the user and from the service. */
export function path(strings: TemplateStringsArray, ...values: string[]): string {
  return strings.reduce(
    (out, s, i) => out + s + (i < values.length ? encodeURIComponent(values[i]!) : ''),
    '',
  );
}

function withQuery(url: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${url}?${text}` : url;
}

async function toError(response: Response): Promise<ServiceError> {
  try {
    const body = (await response.json()) as { code?: unknown; message?: unknown; params?: unknown };
    if (typeof body.code === 'string') {
      const params = typeof body.params === 'object' && body.params !== null ? body.params : {};
      return new ServiceError(
        body.code,
        String(body.message ?? body.code),
        params as Record<string, unknown>,
      );
    }
  } catch {
    // Not one of the service's errors (a proxy error page, say): fall through.
  }
  return new ServiceError(UNEXPECTED_RESPONSE, `HTTP ${response.status}`, {
    status: response.status,
  });
}

export function createHttpClient(options: HttpClientOptions = {}): HttpClient {
  const baseUrl = options.baseUrl ?? '/api';
  const doFetch = options.fetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args));

  async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (method !== 'GET') Object.assign(headers, CSRF_HEADER);
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response: Response;
    try {
      response = await doFetch(baseUrl + url, {
        method,
        headers,
        credentials: 'same-origin',
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new ServiceError(NETWORK_ERROR, String(error));
    }
    if (!response.ok) {
      const error = await toError(response);
      if (response.status === 401) options.onUnauthorized?.();
      throw error;
    }
    if (response.status === 204) return undefined as T;
    try {
      return (await response.json()) as T;
    } catch {
      throw new ServiceError(UNEXPECTED_RESPONSE, 'the response is not JSON', {
        status: response.status,
      });
    }
  }

  return {
    get: (url, query) => request('GET', withQuery(url, query)),
    post: (url, body) => request('POST', url, body ?? {}),
    put: (url, body) => request('PUT', url, body ?? {}),
    delete: (url) => request('DELETE', url),
  };
}
