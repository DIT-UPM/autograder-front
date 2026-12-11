// SPDX-License-Identifier: AGPL-3.0-or-later
// Checks hidden tests before they are sent, with the same structural rules as the grading engine,
// so that the editor can point at the problem. The service validates them again, fully.
import type { HiddenTest } from './models';

export const TEST_TYPES = ['io', 'run', 'function'] as const;
export const NOT_FOR_HIDDEN = ['python'] as const;
export const COMPARISONS = ['included', 'exact', 'regex'] as const;
export const MAX_TIMEOUT = 600;

export type HiddenTestIssue =
  | { code: 'invalid_json'; detail: string }
  | { code: 'not_an_array' }
  | { code: 'not_an_object'; index: number }
  | { code: 'no_name'; index: number }
  | { code: 'duplicate_name'; name: string }
  | { code: 'python_not_allowed'; name: string }
  | { code: 'unknown_type'; name: string }
  | { code: 'no_run'; name: string }
  | { code: 'bad_points'; name: string }
  | { code: 'bad_timeout'; name: string; max: number }
  | { code: 'bad_comparison'; name: string };

export type HiddenTestsCheck =
  { ok: true; tests: HiddenTest[]; points: number } | { ok: false; issues: HiddenTestIssue[] };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

export function checkHiddenTests(text: string): HiddenTestsCheck {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return { ok: false, issues: [{ code: 'invalid_json', detail: String(error) }] };
  }
  if (isObject(data) && 'tests' in data) data = data.tests;
  if (!Array.isArray(data)) return { ok: false, issues: [{ code: 'not_an_array' }] };

  const issues: HiddenTestIssue[] = [];
  const names = new Set<string>();
  let points = 0;
  data.forEach((spec: unknown, i) => {
    const index = i + 1;
    if (!isObject(spec)) {
      issues.push({ code: 'not_an_object', index });
      return;
    }
    const name = spec.name;
    if (typeof name !== 'string' || !name.trim()) {
      issues.push({ code: 'no_name', index });
      return;
    }
    if (names.has(name)) issues.push({ code: 'duplicate_name', name });
    names.add(name);
    const type = spec.type;
    if ((NOT_FOR_HIDDEN as readonly unknown[]).includes(type)) {
      issues.push({ code: 'python_not_allowed', name });
    } else if (!(TEST_TYPES as readonly unknown[]).includes(type)) {
      issues.push({ code: 'unknown_type', name });
    }
    if (typeof spec.run !== 'string' || !spec.run.trim()) issues.push({ code: 'no_run', name });
    const testPoints = spec.points ?? 0;
    if (!isNonNegativeInteger(testPoints)) issues.push({ code: 'bad_points', name });
    else points += testPoints;
    const timeout = spec.timeout ?? 0;
    if (!isNonNegativeInteger(timeout) || timeout > MAX_TIMEOUT) {
      issues.push({ code: 'bad_timeout', name, max: MAX_TIMEOUT });
    }
    const comparison = spec.comparison ?? 'included';
    if (type === 'io' && !(COMPARISONS as readonly unknown[]).includes(comparison)) {
      issues.push({ code: 'bad_comparison', name });
    }
  });
  return issues.length ? { ok: false, issues } : { ok: true, tests: data as HiddenTest[], points };
}

export function formatHiddenTests(tests: HiddenTest[]): string {
  return JSON.stringify(tests, null, 2) + '\n';
}
