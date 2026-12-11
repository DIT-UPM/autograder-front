// SPDX-License-Identifier: AGPL-3.0-or-later
import { createContext, useContext, type ReactNode } from 'react';
import type { UseCases } from '../application/useCases';

const UseCasesContext = createContext<UseCases | null>(null);

export function UseCasesProvider({ value, children }: { value: UseCases; children: ReactNode }) {
  return <UseCasesContext.Provider value={value}>{children}</UseCasesContext.Provider>;
}

export function useUseCases(): UseCases {
  const value = useContext(UseCasesContext);
  if (!value) throw new Error('UseCasesProvider is missing');
  return value;
}
