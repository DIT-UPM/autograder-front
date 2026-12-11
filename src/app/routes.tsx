// SPDX-License-Identifier: AGPL-3.0-or-later
import { Navigate, type RouteObject } from 'react-router';
import { LANGUAGES } from '../i18n';
import { Layout } from '../presentation/components/Layout';
import { RequireSession } from '../presentation/components/RequireSession';
import { AssignmentPage } from '../presentation/pages/AssignmentPage';
import { AuditPage } from '../presentation/pages/AuditPage';
import { ClassroomPage } from '../presentation/pages/ClassroomPage';
import { JobPage } from '../presentation/pages/JobPage';
import { JobsPage } from '../presentation/pages/JobsPage';
import { LoginPage } from '../presentation/pages/LoginPage';
import { NotFoundPage } from '../presentation/pages/NotFoundPage';
import { OrganizationPage } from '../presentation/pages/OrganizationPage';
import { OrganizationsPage } from '../presentation/pages/OrganizationsPage';
import { ScoresPage } from '../presentation/pages/ScoresPage';
import { StatusPage } from '../presentation/pages/StatusPage';

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage languages={LANGUAGES} /> },
  {
    element: (
      <RequireSession>
        <Layout languages={LANGUAGES} />
      </RequireSession>
    ),
    children: [
      { index: true, element: <Navigate to="/organizations" replace /> },
      { path: 'organizations', element: <OrganizationsPage /> },
      { path: 'organizations/:organization', element: <OrganizationPage /> },
      { path: 'organizations/:organization/classrooms/:classroom', element: <ClassroomPage /> },
      {
        path: 'organizations/:organization/classrooms/:classroom/assignments/:assignment',
        element: <AssignmentPage />,
      },
      { path: 'jobs', element: <JobsPage /> },
      { path: 'jobs/:id', element: <JobPage /> },
      { path: 'scores', element: <ScoresPage /> },
      { path: 'audit', element: <AuditPage /> },
      { path: 'status', element: <StatusPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
