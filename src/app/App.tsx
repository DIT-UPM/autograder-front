// SPDX-License-Identifier: AGPL-3.0-or-later
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { i18n as I18n } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { RouterProvider, type createBrowserRouter } from 'react-router';
import type { UseCases } from '../application/useCases';
import { UseCasesProvider } from '../presentation/useCasesContext';

export interface AppProps {
  i18n: I18n;
  queryClient: QueryClient;
  useCases: UseCases;
  router: ReturnType<typeof createBrowserRouter>;
}

export function App({ i18n, queryClient, useCases, router }: AppProps) {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <UseCasesProvider value={useCases}>
          <RouterProvider router={router} />
        </UseCasesProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}
