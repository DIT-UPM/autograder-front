// SPDX-License-Identifier: AGPL-3.0-or-later
// In-memory gateways with sensible defaults; each test overrides what it needs. No network.
import { vi } from 'vitest';
import type { Gateways } from '../../src/application/ports';
import { ServiceError } from '../../src/domain/errors';
import type { Assignment, Job } from '../../src/domain/models';

export const assignment: Assignment = {
  organization: 'example-org',
  classroom: 'group-a',
  assignment: 'lab-1',
  template: 'example-org/lab-1-template',
  ref: 'main',
  publishRelease: true,
  saveScore: true,
  hiddenTests: 1,
  watch: { enabled: false, intervalSeconds: 120, lastRoundAt: null },
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-02T10:00:00Z',
  warnings: [],
};

export const job: Job = {
  id: 'job-1',
  organization: 'example-org',
  classroom: 'group-a',
  assignment: 'lab-1',
  user: 'student-one',
  source: 'api',
  status: 'done',
  force: false,
  until: null,
  createdAt: '2026-12-03T10:00:00Z',
  startedAt: '2026-12-03T10:00:01Z',
  finishedAt: '2026-12-03T10:00:09Z',
  outcome: 'graded',
  commit: 'abc1234',
  points: 5,
  maxPoints: 7,
  late: false,
  releaseUrl: null,
  tests: [
    { name: 'adds two numbers', passed: false, points: 0, maxPoints: 2, reason: 'wrong output' },
  ],
  error: null,
};

export function fakeGateways(
  overrides: Partial<{ [K in keyof Gateways]: Partial<Gateways[K]> }> = {},
) {
  const base: Gateways = {
    session: {
      current: vi.fn().mockResolvedValue({ expiresAt: '2026-12-31T00:00:00Z' }),
      login: vi.fn().mockResolvedValue({ expiresAt: '2026-12-31T00:00:00Z' }),
      logout: vi.fn().mockResolvedValue(undefined),
    },
    organizations: {
      list: vi.fn().mockResolvedValue([
        { name: 'example-org', reachable: true, error: '' },
        { name: 'broken-org', reachable: false, error: 'bad credentials' },
      ]),
      classrooms: vi.fn().mockResolvedValue(['group-a']),
    },
    assignments: {
      list: vi.fn().mockResolvedValue([assignment]),
      get: vi.fn().mockResolvedValue(assignment),
      save: vi.fn().mockResolvedValue(assignment),
      remove: vi.fn().mockResolvedValue(undefined),
      sync: vi.fn().mockResolvedValue([]),
      setWatch: vi.fn().mockResolvedValue(assignment),
      runWatch: vi.fn().mockResolvedValue(0),
      hiddenTests: vi.fn().mockResolvedValue({
        tests: [{ name: 'hidden one', type: 'io', run: 'python main.py', points: 2 }],
        points: 2,
      }),
      setHiddenTests: vi.fn().mockImplementation(async (_, tests) => ({ tests, points: 0 })),
      removeHiddenTests: vi.fn().mockResolvedValue(undefined),
      students: vi.fn().mockResolvedValue([]),
      grade: vi.fn().mockResolvedValue({ jobs: ['j1'], students: 1, alreadyQueued: [] }),
    },
    jobs: {
      list: vi.fn().mockResolvedValue([job]),
      get: vi.fn().mockResolvedValue(job),
    },
    scores: {
      pending: vi.fn().mockResolvedValue([]),
      save: vi.fn().mockResolvedValue([]),
    },
    service: {
      health: vi.fn().mockResolvedValue({
        status: 'ok',
        database: true,
        sandboxImage: true,
        organizations: 2,
        organizationsFailing: 1,
        queued: 0,
        grading: 0,
        pendingScores: 0,
        watchedAssignments: 0,
      }),
      info: vi.fn().mockResolvedValue({ name: 'auto-grader', version: '0.2.0' }),
      audit: vi.fn().mockResolvedValue([]),
    },
  };
  for (const [name, methods] of Object.entries(overrides)) {
    Object.assign(base[name as keyof Gateways], methods);
  }
  return base;
}

export const unauthorized = () => new ServiceError('unauthorized', 'missing API token or session');
