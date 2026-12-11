// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import { localDateTimeToIso, parseUserList } from '../../src/domain/students';

describe('parseUserList', () => {
  it('splits on commas, spaces and new lines, drops @ and duplicates', () => {
    expect(parseUserList('alice, @bob\ncarol;alice  ')).toEqual(['alice', 'bob', 'carol']);
  });

  it('gives nothing for blank text', () => {
    expect(parseUserList('  \n ')).toEqual([]);
  });
});

describe('localDateTimeToIso', () => {
  it('is null when empty', () => {
    expect(localDateTimeToIso('')).toBeNull();
  });

  it('converts a local date and time to ISO 8601', () => {
    expect(localDateTimeToIso('2026-12-01T10:30')).toBe(new Date('2026-12-01T10:30').toISOString());
  });
});
