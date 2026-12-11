// SPDX-License-Identifier: AGPL-3.0-or-later

/** GitHub user names typed by hand: separated by commas, spaces or new lines; no duplicates. */
export function parseUserList(text: string): string[] {
  const seen = new Set<string>();
  for (const part of text.split(/[\s,;]+/)) {
    const user = part.trim().replace(/^@/, '');
    if (user) seen.add(user);
  }
  return [...seen];
}

/** A local date and time from an <input type="datetime-local"> as ISO 8601, or null if empty. */
export function localDateTimeToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
