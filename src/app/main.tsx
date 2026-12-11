// SPDX-License-Identifier: AGPL-3.0-or-later
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { createI18n } from '../i18n';
import '../presentation/base.css';
import { App } from './App';
import { createContainer } from './container';
import { routes } from './routes';

const { queryClient, useCases } = createContainer();
const router = createBrowserRouter(routes);
const i18n = createI18n();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App i18n={i18n} queryClient={queryClient} useCases={useCases} router={router} />
  </StrictMode>,
);
