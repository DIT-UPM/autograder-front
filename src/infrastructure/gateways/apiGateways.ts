// SPDX-License-Identifier: AGPL-3.0-or-later
// The gateways of the application layer, over the back end's HTTP API.
import type { Gateways } from '../../application/ports';
import type { AssignmentKey, ServiceInfo } from '../../domain/models';
import type {
  AssignmentIn,
  AssignmentOut,
  AuditEntryOut,
  GradeRequestIn,
  GradeResponse,
  HealthOut,
  HiddenTestsIn,
  HiddenTestsOut,
  JobOut,
  LoginIn,
  OrganizationOut,
  PendingScoreOut,
  SavedScoreOut,
  SessionOut,
  StudentOut,
  SyncItemOut,
  SyncRequestIn,
  WatchIn,
} from '../api/types';
import { path, type HttpClient } from '../http/httpClient';
import * as map from './mappers';

const assignmentPath = (k: AssignmentKey) =>
  path`/organizations/${k.organization}/classrooms/${k.classroom}/assignments/${k.assignment}`;

export function createApiGateways(http: HttpClient): Gateways {
  return {
    session: {
      current: async () => ({ expiresAt: (await http.get<SessionOut>('/session')).expires_at }),
      login: async (secret) => {
        const body: LoginIn = { secret };
        return { expiresAt: (await http.post<SessionOut>('/session', body)).expires_at };
      },
      logout: () => http.delete('/session'),
    },

    organizations: {
      list: async (refresh) =>
        (
          await http.get<OrganizationOut[]>('/organizations', { refresh: refresh || undefined })
        ).map(map.toOrganization),
      classrooms: (organization) =>
        http.get<string[]>(path`/organizations/${organization}/classrooms`),
    },

    assignments: {
      list: async (organization, classroom) =>
        (
          await http.get<AssignmentOut[]>(path`/organizations/${organization}/assignments`, {
            classroom,
          })
        ).map(map.toAssignment),
      get: async (key) => map.toAssignment(await http.get<AssignmentOut>(assignmentPath(key))),
      save: async (key, s) => {
        const body: AssignmentIn = {
          template: s.template,
          ref: s.ref,
          publish_release: s.publishRelease,
          save_score: s.saveScore,
        };
        return map.toAssignment(await http.put<AssignmentOut>(assignmentPath(key), body));
      },
      remove: (key) => http.delete(assignmentPath(key)),
      sync: async (organization, o) => {
        const body: SyncRequestIn = {
          classroom: o.classroom,
          remove_missing: o.removeMissing,
          dry_run: o.dryRun,
        };
        return (
          await http.post<SyncItemOut[]>(
            path`/organizations/${organization}/assignments/sync`,
            body,
          )
        ).map(map.toSyncItem);
      },
      setWatch: async (key, w) => {
        const body: WatchIn = { enabled: w.enabled, interval_seconds: w.intervalSeconds };
        return map.toAssignment(
          await http.put<AssignmentOut>(`${assignmentPath(key)}/watch`, body),
        );
      },
      runWatch: async (key) =>
        (await http.post<{ queued?: number }>(`${assignmentPath(key)}/watch/run`)).queued ?? 0,
      hiddenTests: async (key) =>
        map.toHiddenTests(await http.get<HiddenTestsOut>(`${assignmentPath(key)}/hidden-tests`)),
      setHiddenTests: async (key, tests) => {
        const body: HiddenTestsIn = { tests };
        return map.toHiddenTests(
          await http.put<HiddenTestsOut>(`${assignmentPath(key)}/hidden-tests`, body),
        );
      },
      removeHiddenTests: (key) => http.delete(`${assignmentPath(key)}/hidden-tests`),
      students: async (key) =>
        (await http.get<StudentOut[]>(`${assignmentPath(key)}/students`)).map(map.toStudent),
      grade: async (key, r) => {
        const body: GradeRequestIn = { students: r.students, until: r.until, force: r.force };
        return map.toGradeResult(
          await http.post<GradeResponse>(`${assignmentPath(key)}/grade`, body),
        );
      },
    },

    jobs: {
      list: async (f) =>
        (
          await http.get<JobOut[]>('/jobs', {
            organization: f.organization,
            classroom: f.classroom,
            assignment: f.assignment,
            user: f.user,
            status: f.status,
            limit: f.limit,
          })
        ).map(map.toJob),
      get: async (id) => map.toJob(await http.get<JobOut>(path`/jobs/${id}`)),
    },

    scores: {
      pending: async (organization) =>
        (await http.get<PendingScoreOut[]>('/scores/pending', { organization })).map(
          map.toPendingScore,
        ),
      save: async () => (await http.post<SavedScoreOut[]>('/scores/save')).map(map.toSavedScore),
    },

    service: {
      health: async () => map.toHealth(await http.get<HealthOut>('/health')),
      info: async () => {
        const info = await http.get<Record<string, string>>('/');
        const result: ServiceInfo = { name: info.service ?? '', version: info.version ?? '' };
        return result;
      },
      audit: async (organization, limit) =>
        (await http.get<AuditEntryOut[]>('/audit', { organization, limit })).map(map.toAuditEntry),
    },
  };
}
