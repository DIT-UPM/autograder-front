// SPDX-License-Identifier: AGPL-3.0-or-later
import type { AssignmentKey, JobFilter } from '../domain/models';

const e = encodeURIComponent;

export const ORGANIZATIONS_URL = '/organizations';
export const JOBS_URL = '/jobs';

export const organizationUrl = (organization: string) => `/organizations/${e(organization)}`;

export const classroomUrl = (organization: string, classroom: string) =>
  `${organizationUrl(organization)}/classrooms/${e(classroom)}`;

export const assignmentUrl = (k: AssignmentKey) =>
  `${classroomUrl(k.organization, k.classroom)}/assignments/${e(k.assignment)}`;

export const jobUrl = (id: string) => `/jobs/${e(id)}`;

export function jobsUrl(filter: JobFilter = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/jobs?${query}` : '/jobs';
}
