// SPDX-License-Identifier: AGPL-3.0-or-later
import { render } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import type { Gateways } from '../../src/application/ports';
import { App } from '../../src/app/App';
import { createContainer } from '../../src/app/container';
import { routes } from '../../src/app/routes';
import { createI18n, type Language } from '../../src/i18n';

/** The whole application, at `path`, over fake gateways. */
export function renderApp(gateways: Gateways, path = '/', language: Language = 'en') {
  const { queryClient, useCases } = createContainer(gateways);
  queryClient.setDefaultOptions({ queries: { retry: false } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const i18n = createI18n(language);
  const view = render(
    <App i18n={i18n} queryClient={queryClient} useCases={useCases} router={router} />,
  );
  return { ...view, router, i18n };
}
