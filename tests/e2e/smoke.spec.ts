// SPDX-License-Identifier: AGPL-3.0-or-later
// Smoke test of the production build: log in, browse to an assignment, switch language. The API is
// answered here, so no back end is needed; it checks the requests the browser really sends.
import { expect, test, type Route } from '@playwright/test';

const assignment = {
  organization: 'example-org',
  classroom: 'group-a',
  assignment: 'lab-1',
  template: 'example-org/lab-1-template',
  ref: 'main',
  publish_release: true,
  save_score: true,
  hidden_tests: 0,
  watch: { enabled: false, interval_seconds: 120, last_round_at: null },
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
  warnings: [],
};

test('log in, open an assignment and switch to Spanish', async ({ page }) => {
  let loggedIn = false;
  const json = (route: Route, body: unknown, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api/, '');
    const method = request.method();
    if (path === '/session' && method === 'POST') {
      expect(request.headers()['x-requested-with']).toBe('autograder');
      expect(request.postDataJSON()).toEqual({ secret: 'smoke-secret' });
      loggedIn = true;
      return json(route, { expires_at: '2026-12-31T00:00:00Z' });
    }
    if (!loggedIn) {
      return json(route, { code: 'unauthorized', message: 'no session', params: {} }, 401);
    }
    if (path === '/session') return json(route, { expires_at: '2026-12-31T00:00:00Z' });
    if (path === '/organizations') {
      return json(route, [{ name: 'example-org', reachable: true, error: '' }]);
    }
    if (path === '/organizations/example-org/classrooms') return json(route, ['group-a']);
    if (path === '/organizations/example-org/assignments') return json(route, [assignment]);
    if (path.endsWith('/assignments/lab-1')) return json(route, assignment);
    if (path.endsWith('/hidden-tests')) return json(route, { tests: [], points: 0 });
    return json(route, { code: 'not_found', message: `no fake for ${path}`, params: {} }, 404);
  });

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Language').selectOption('en');
  await page.getByLabel('Administrator secret').fill('smoke-secret');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('heading', { name: 'Organizations' })).toBeVisible();
  await page.getByRole('link', { name: 'group-a' }).click();
  await page.getByRole('link', { name: 'lab-1' }).click();
  await expect(page.getByRole('heading', { name: 'lab-1', level: 1 })).toBeVisible();
  await expect(page.getByLabel('Hidden tests (JSON)')).toHaveValue('[]\n');

  await page.getByLabel('Language').selectOption('es');
  await expect(page.getByRole('heading', { name: 'Tests ocultos' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tests ocultos' })).toBeVisible();
});
