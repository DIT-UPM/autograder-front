// SPDX-License-Identifier: AGPL-3.0-or-later
// What the UI works with. Infrastructure maps the API's shapes to these.

export interface Session {
  expiresAt: string;
}

export interface Organization {
  name: string;
  /** null: not checked yet. */
  reachable: boolean | null;
  error: string;
}

export interface Watch {
  enabled: boolean;
  intervalSeconds: number;
  lastRoundAt: string | null;
}

export interface AssignmentKey {
  organization: string;
  classroom: string;
  assignment: string;
}

export interface Assignment extends AssignmentKey {
  template: string;
  ref: string;
  publishRelease: boolean;
  saveScore: boolean;
  hiddenTests: number;
  watch: Watch;
  createdAt: string;
  updatedAt: string;
  /** English text from the service. */
  warnings: string[];
}

export interface AssignmentSettings {
  template: string;
  ref: string;
  publishRelease: boolean;
  saveScore: boolean;
}

export const SYNC_ACTIONS = ['added', 'updated', 'unchanged', 'skipped', 'missing', 'removed'];

export interface SyncItem {
  classroom: string;
  assignment: string;
  action: string;
  reason: string;
  template: string | null;
  warnings: string[];
}

export interface SyncOptions {
  classroom: string | null;
  removeMissing: boolean;
  dryRun: boolean;
}

export interface Student {
  user: string;
  repo: string;
  pushedAt: string | null;
}

export interface GradeRequest {
  /** null: every student who accepted the assignment. */
  students: string[] | null;
  /** ISO 8601: grade the last commit pushed before this moment. */
  until: string | null;
  force: boolean;
}

export interface GradeResult {
  jobs: string[];
  students: number;
  alreadyQueued: string[];
}

export const JOB_STATUSES = ['queued', 'grading', 'done', 'error'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export interface TestResult {
  name: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface Job {
  id: string;
  organization: string;
  classroom: string;
  assignment: string;
  user: string;
  source: string;
  status: JobStatus;
  force: boolean;
  until: string | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  outcome: string | null;
  commit: string | null;
  points: number | null;
  maxPoints: number | null;
  late: boolean | null;
  releaseUrl: string | null;
  tests: TestResult[] | null;
  error: string | null;
}

export interface JobFilter {
  organization?: string;
  classroom?: string;
  assignment?: string;
  user?: string;
  status?: JobStatus;
  limit?: number;
}

export interface PendingScore {
  organization: string;
  classroom: string;
  assignment: string;
  user: string;
  score: number;
  maxScore: number;
  gradedAt: string;
  queuedAt: string;
}

export interface SavedScore {
  organization: string;
  classroom: string;
  assignment: string;
  user: string;
  result: 'new' | 'updated' | 'kept';
}

export interface Health {
  status: 'ok' | 'degraded';
  database: boolean;
  /** null: Docker not reachable. */
  sandboxImage: boolean | null;
  organizations: number;
  organizationsFailing: number;
  queued: number;
  grading: number;
  pendingScores: number;
  watchedAssignments: number;
}

export interface ServiceInfo {
  name: string;
  version: string;
}

export interface AuditEntry {
  at: string;
  action: string;
  organization: string;
  classroom: string;
  assignment: string;
  details: Record<string, unknown>;
}

export type HiddenTest = Record<string, unknown>;

export interface HiddenTests {
  tests: HiddenTest[];
  points: number;
}

export function isActive(job: Pick<Job, 'status'>): boolean {
  return job.status === 'queued' || job.status === 'grading';
}
