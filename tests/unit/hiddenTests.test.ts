// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import { checkHiddenTests, formatHiddenTests } from '../../src/domain/hiddenTests';

const valid = { name: 'adds', type: 'io', run: 'python main.py', points: 2 };

describe('checkHiddenTests', () => {
  it('accepts valid tests and adds up their points', () => {
    const check = checkHiddenTests(
      JSON.stringify([valid, { ...valid, name: 'b', type: 'run', points: 3 }]),
    );
    expect(check).toEqual({ ok: true, tests: expect.any(Array), points: 5 });
  });

  it('accepts an object with a tests array, as the test files do', () => {
    expect(checkHiddenTests(JSON.stringify({ tests: [valid] })).ok).toBe(true);
  });

  it('accepts an empty array (no hidden tests)', () => {
    expect(checkHiddenTests('[]')).toEqual({ ok: true, tests: [], points: 0 });
  });

  it('rejects text that is not JSON', () => {
    const check = checkHiddenTests('[{');
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.issues[0]?.code).toBe('invalid_json');
  });

  it('rejects python tests: they would run student-controlled pytest code', () => {
    const check = checkHiddenTests(JSON.stringify([{ ...valid, type: 'python' }]));
    expect(check).toEqual({ ok: false, issues: [{ code: 'python_not_allowed', name: 'adds' }] });
  });

  it.each([
    [[{ ...valid, type: 'shell' }], 'unknown_type'],
    [[{ ...valid, run: ' ' }], 'no_run'],
    [[{ ...valid, points: -1 }], 'bad_points'],
    [[{ ...valid, points: 1.5 }], 'bad_points'],
    [[{ ...valid, timeout: 601 }], 'bad_timeout'],
    [[{ ...valid, comparison: 'fuzzy' }], 'bad_comparison'],
    [[valid, valid], 'duplicate_name'],
    [[{ type: 'io', run: 'x' }], 'no_name'],
    [['adds'], 'not_an_object'],
    [{ name: 'adds' }, 'not_an_array'],
  ])('reports %j as %s', (data, code) => {
    const check = checkHiddenTests(JSON.stringify(data));
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.issues.map((i) => i.code)).toContain(code);
  });

  it('formats tests so that a saved set reads back unchanged', () => {
    const text = formatHiddenTests([valid]);
    const check = checkHiddenTests(text);
    expect(check.ok && formatHiddenTests(check.tests)).toBe(text);
  });
});
