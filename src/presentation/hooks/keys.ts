// SPDX-License-Identifier: AGPL-3.0-or-later
import type { AssignmentKey, JobFilter } from '../../domain/models';

export const keys = {
  session: ['session'] as const,
  organizations: ['organizations'] as const,
  classrooms: (organization: string) => ['organizations', organization, 'classrooms'] as const,
  assignments: (organization: string, classroom: string | null) =>
    ['assignments', organization, classroom ?? '*'] as const,
  allAssignments: ['assignments'] as const,
  assignment: (k: AssignmentKey) =>
    ['assignment', k.organization, k.classroom, k.assignment] as const,
  hiddenTests: (k: AssignmentKey) =>
    ['hidden-tests', k.organization, k.classroom, k.assignment] as const,
  students: (k: AssignmentKey) => ['students', k.organization, k.classroom, k.assignment] as const,
  jobs: (filter: JobFilter) => ['jobs', filter] as const,
  allJobs: ['jobs'] as const,
  job: (id: string) => ['job', id] as const,
  pendingScores: (organization: string | null) =>
    ['scores', 'pending', organization ?? '*'] as const,
  allScores: ['scores'] as const,
  health: ['health'] as const,
  info: ['info'] as const,
  audit: (organization: string | null, limit: number) =>
    ['audit', organization ?? '*', limit] as const,
};
