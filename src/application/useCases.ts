// SPDX-License-Identifier: AGPL-3.0-or-later
// The operations the UI offers. Most pass straight through to a gateway; the ones with rules of
// their own (hidden tests, grading requests, sync) check their input first.
import { ServiceError } from '../domain/errors';
import { checkHiddenTests } from '../domain/hiddenTests';
import type {
  AssignmentKey,
  AssignmentSettings,
  GradeRequest,
  JobFilter,
  SyncOptions,
  Watch,
} from '../domain/models';
import type { Gateways } from './ports';

export const MIN_WATCH_INTERVAL = 30;
export const MAX_WATCH_INTERVAL = 86_400;
export const DEFAULT_AUDIT_LIMIT = 100;

export function createUseCases(g: Gateways) {
  return {
    currentSession: () => g.session.current(),
    login: (secret: string) => {
      if (!secret.trim()) return Promise.reject(new ServiceError('empty_secret', 'empty secret'));
      return g.session.login(secret);
    },
    logout: () => g.session.logout(),

    listOrganizations: (refresh = false) => g.organizations.list(refresh),
    listClassrooms: (organization: string) => g.organizations.classrooms(organization),

    listAssignments: (organization: string, classroom: string | null = null) =>
      g.assignments.list(organization, classroom),
    getAssignment: (key: AssignmentKey) => g.assignments.get(key),
    saveAssignment: (key: AssignmentKey, settings: AssignmentSettings) => {
      if (!key.assignment.trim() || !settings.template.trim()) {
        return Promise.reject(new ServiceError('missing_fields', 'missing fields'));
      }
      return g.assignments.save(key, {
        ...settings,
        template: settings.template.trim(),
        ref: settings.ref.trim() || 'main',
      });
    },
    removeAssignment: (key: AssignmentKey) => g.assignments.remove(key),

    /** The changes a sync would make, without making them. */
    previewSync: (organization: string, options: Omit<SyncOptions, 'dryRun'>) =>
      g.assignments.sync(organization, { ...options, dryRun: true }),
    applySync: (organization: string, options: Omit<SyncOptions, 'dryRun'>) =>
      g.assignments.sync(organization, { ...options, dryRun: false }),

    setWatch: (key: AssignmentKey, watch: Pick<Watch, 'enabled' | 'intervalSeconds'>) => {
      const interval = watch.intervalSeconds;
      if (
        !Number.isInteger(interval) ||
        interval < MIN_WATCH_INTERVAL ||
        interval > MAX_WATCH_INTERVAL
      ) {
        return Promise.reject(
          new ServiceError('invalid_interval', 'invalid interval', {
            min: MIN_WATCH_INTERVAL,
            max: MAX_WATCH_INTERVAL,
          }),
        );
      }
      return g.assignments.setWatch(key, watch);
    },
    runWatch: (key: AssignmentKey) => g.assignments.runWatch(key),

    getHiddenTests: (key: AssignmentKey) => g.assignments.hiddenTests(key),
    /** Checks the text locally first; the service validates again before saving. */
    saveHiddenTests: (key: AssignmentKey, text: string) => {
      const check = checkHiddenTests(text);
      if (!check.ok) {
        return Promise.reject(
          new ServiceError('invalid_hidden_tests', 'invalid hidden tests', {
            issues: check.issues,
          }),
        );
      }
      return g.assignments.setHiddenTests(key, check.tests);
    },
    removeHiddenTests: (key: AssignmentKey) => g.assignments.removeHiddenTests(key),

    listStudents: (key: AssignmentKey) => g.assignments.students(key),
    grade: (key: AssignmentKey, request: GradeRequest) => {
      if (request.students !== null && request.students.length === 0) {
        return Promise.reject(new ServiceError('no_students', 'no students selected'));
      }
      return g.assignments.grade(key, request);
    },

    listJobs: (filter: JobFilter) => g.jobs.list(filter),
    getJob: (id: string) => g.jobs.get(id),

    pendingScores: (organization: string | null = null) => g.scores.pending(organization),
    saveScores: () => g.scores.save(),

    health: () => g.service.health(),
    serviceInfo: () => g.service.info(),
    audit: (organization: string | null = null, limit = DEFAULT_AUDIT_LIMIT) =>
      g.service.audit(organization, limit),
  };
}

export type UseCases = ReturnType<typeof createUseCases>;
