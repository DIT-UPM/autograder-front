// SPDX-License-Identifier: AGPL-3.0-or-later
// Composition root: the one place that picks the implementations.
import { QueryClient } from '@tanstack/react-query';
import type { Gateways } from '../application/ports';
import { createUseCases } from '../application/useCases';
import { isUnauthorized } from '../domain/errors';
import { createApiGateways } from '../infrastructure/gateways/apiGateways';
import { createHttpClient } from '../infrastructure/http/httpClient';
import { keys } from '../presentation/hooks/keys';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (count, error) => !isUnauthorized(error) && count < 2,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/** With `gateways`, for tests; otherwise the real API behind /api. */
export function createContainer(gateways?: Gateways) {
  const queryClient = createQueryClient();
  const http = createHttpClient({
    // The session expired or was closed elsewhere: back to the login page.
    onUnauthorized: () => queryClient.setQueryData(keys.session, null),
  });
  const useCases = createUseCases(gateways ?? createApiGateways(http));
  return { queryClient, useCases };
}
