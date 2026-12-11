// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it, vi } from 'vitest';
import { ServiceError } from '../../src/domain/errors';
import { createApiGateways } from '../../src/infrastructure/gateways/apiGateways';
import { createHttpClient, path } from '../../src/infrastructure/http/httpClient';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function client(response: Response | Error, onUnauthorized = vi.fn()) {
  const fetch = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  return {
    http: createHttpClient({ fetch: fetch as typeof globalThis.fetch, onUnauthorized }),
    fetch,
    onUnauthorized,
  };
}

const call = (fetch: ReturnType<typeof vi.fn>) => fetch.mock.calls[0] as [string, RequestInit];

describe('httpClient', () => {
  it('sends GET under /api without the CSRF header, with the cookie of the same origin', async () => {
    const { http, fetch } = client(json(200, []));
    await http.get('/jobs', { user: 'alice', status: undefined, limit: 5 });
    const [url, init] = call(fetch);
    expect(url).toBe('/api/jobs?user=alice&limit=5');
    expect(init.credentials).toBe('same-origin');
    expect(init.headers).not.toHaveProperty('X-Requested-With');
  });

  it('sends X-Requested-With on every request that changes something', async () => {
    for (const method of ['post', 'put', 'delete'] as const) {
      const { http, fetch } = client(new Response(null, { status: 204 }));
      await http[method]('/x');
      expect(call(fetch)[1].headers).toHaveProperty('X-Requested-With', 'autograder');
    }
  });

  it("turns the service's errors into ServiceError with code, message and params", async () => {
    const { http } = client(
      json(404, {
        code: 'organization_not_found',
        message: 'not served',
        params: { organization: 'x' },
      }),
    );
    await expect(http.get('/organizations/x/classrooms')).rejects.toMatchObject({
      code: 'organization_not_found',
      message: 'not served',
      params: { organization: 'x' },
    });
  });

  it('tells the app when the session is gone', async () => {
    const { http, onUnauthorized } = client(
      json(401, { code: 'unauthorized', message: 'no', params: {} }),
    );
    await expect(http.get('/jobs')).rejects.toBeInstanceOf(ServiceError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('reports a network failure and a page that is not the API', async () => {
    await expect(client(new TypeError('offline')).http.get('/')).rejects.toMatchObject({
      code: 'network_error',
    });
    await expect(
      client(new Response('<html>', { status: 502 })).http.get('/'),
    ).rejects.toMatchObject({
      code: 'unexpected_response',
      params: { status: 502 },
    });
  });

  it('encodes every path segment', () => {
    expect(path`/organizations/${'a/b'}/classrooms/${'c d'}`).toBe(
      '/organizations/a%2Fb/classrooms/c%20d',
    );
  });
});

describe('API gateways', () => {
  it('map the API shapes to the domain and back', async () => {
    const { http, fetch } = client(
      json(200, [
        {
          classroom: 'g',
          assignment: 'a',
          action: 'added',
          reason: '',
          template: 'o/t',
          warnings: ['w'],
        },
      ]),
    );
    const items = await createApiGateways(http).assignments.sync('org', {
      classroom: 'g',
      removeMissing: true,
      dryRun: true,
    });
    const [url, init] = call(fetch);
    expect(url).toBe('/api/organizations/org/assignments/sync');
    expect(JSON.parse(String(init.body))).toEqual({
      classroom: 'g',
      remove_missing: true,
      dry_run: true,
    });
    expect(items).toEqual([
      {
        classroom: 'g',
        assignment: 'a',
        action: 'added',
        reason: '',
        template: 'o/t',
        warnings: ['w'],
      },
    ]);
  });

  it('reads how many submissions a watch round queued', async () => {
    const { http } = client(json(200, { queued: 3 }));
    const queued = await createApiGateways(http).assignments.runWatch({
      organization: 'o',
      classroom: 'c',
      assignment: 'a',
    });
    expect(queued).toBe(3);
  });
});
