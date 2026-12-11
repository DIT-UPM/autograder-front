// SPDX-License-Identifier: AGPL-3.0-or-later
// From the API's shapes to the domain's. The generated types make the compiler catch any drift.
import type {
  Assignment,
  AuditEntry,
  GradeResult,
  Health,
  HiddenTests,
  Job,
  Organization,
  PendingScore,
  SavedScore,
  Student,
  SyncItem,
} from '../../domain/models';
import type {
  AssignmentOut,
  AuditEntryOut,
  GradeResponse,
  HealthOut,
  HiddenTestsOut,
  JobOut,
  OrganizationOut,
  PendingScoreOut,
  SavedScoreOut,
  StudentOut,
  SyncItemOut,
} from '../api/types';

export const toOrganization = (o: OrganizationOut): Organization => ({
  name: o.name,
  reachable: o.reachable ?? null,
  error: o.error ?? '',
});

export const toAssignment = (a: AssignmentOut): Assignment => ({
  organization: a.organization,
  classroom: a.classroom,
  assignment: a.assignment,
  template: a.template,
  ref: a.ref,
  publishRelease: a.publish_release,
  saveScore: a.save_score,
  hiddenTests: a.hidden_tests,
  watch: {
    enabled: a.watch.enabled,
    intervalSeconds: a.watch.interval_seconds,
    lastRoundAt: a.watch.last_round_at ?? null,
  },
  createdAt: a.created_at,
  updatedAt: a.updated_at,
  warnings: a.warnings ?? [],
});

export const toSyncItem = (s: SyncItemOut): SyncItem => ({
  classroom: s.classroom,
  assignment: s.assignment,
  action: s.action,
  reason: s.reason ?? '',
  template: s.template ?? null,
  warnings: s.warnings ?? [],
});

export const toStudent = (s: StudentOut): Student => ({
  user: s.user,
  repo: s.repo,
  pushedAt: s.pushed_at ?? null,
});

export const toGradeResult = (g: GradeResponse): GradeResult => ({
  jobs: g.jobs,
  students: g.students,
  alreadyQueued: g.already_queued ?? [],
});

export const toJob = (j: JobOut): Job => ({
  id: j.id,
  organization: j.organization,
  classroom: j.classroom,
  assignment: j.assignment,
  user: j.user,
  source: j.source,
  status: j.status,
  force: j.force,
  until: j.until ?? null,
  createdAt: j.created_at,
  startedAt: j.started_at ?? null,
  finishedAt: j.finished_at ?? null,
  outcome: j.outcome ?? null,
  commit: j.commit ?? null,
  points: j.points ?? null,
  maxPoints: j.max_points ?? null,
  late: j.late ?? null,
  releaseUrl: j.release_url ?? null,
  tests:
    j.tests?.map((t) => ({
      name: t.name,
      passed: t.passed,
      points: t.points,
      maxPoints: t.max_points,
      reason: t.reason ?? '',
    })) ?? null,
  error: j.error ?? null,
});

export const toPendingScore = (p: PendingScoreOut): PendingScore => ({
  organization: p.organization,
  classroom: p.classroom,
  assignment: p.assignment,
  user: p.user,
  score: p.score,
  maxScore: p.max_score,
  gradedAt: p.graded_at,
  queuedAt: p.queued_at,
});

export const toSavedScore = (s: SavedScoreOut): SavedScore => ({
  organization: s.organization,
  classroom: s.classroom,
  assignment: s.assignment,
  user: s.user,
  result: s.result,
});

export const toHealth = (h: HealthOut): Health => ({
  status: h.status,
  database: h.database,
  sandboxImage: h.sandbox_image ?? null,
  organizations: h.organizations,
  organizationsFailing: h.organizations_failing,
  queued: h.queued,
  grading: h.grading,
  pendingScores: h.pending_scores,
  watchedAssignments: h.watched_assignments,
});

export const toAuditEntry = (a: AuditEntryOut): AuditEntry => ({
  at: a.at,
  action: a.action,
  organization: a.organization,
  classroom: a.classroom ?? '',
  assignment: a.assignment ?? '',
  details: (a.details ?? {}) as Record<string, unknown>,
});

export const toHiddenTests = (h: HiddenTestsOut): HiddenTests => ({
  tests: h.tests as HiddenTests['tests'],
  points: h.points,
});
