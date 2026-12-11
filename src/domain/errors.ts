// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * An error the service reported, or a failure to reach it. `code` is machine-readable and is what
 * the UI translates; `message` is the service's English text, the fallback when a code has no
 * translation.
 */
export class ServiceError extends Error {
  readonly code: string;
  readonly params: Readonly<Record<string, unknown>>;

  constructor(code: string, message: string, params: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
    this.params = params;
  }
}

/** Codes the front end itself produces. */
export const NETWORK_ERROR = 'network_error';
export const UNEXPECTED_RESPONSE = 'unexpected_response';
export const UNAUTHORIZED = 'unauthorized';

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ServiceError && error.code === UNAUTHORIZED;
}
