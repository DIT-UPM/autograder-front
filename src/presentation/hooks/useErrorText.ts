// SPDX-License-Identifier: AGPL-3.0-or-later
// Errors in the user's language: by code, with the service's English message as the fallback.
import { useTranslation } from 'react-i18next';
import { ServiceError } from '../../domain/errors';
import type { HiddenTestIssue } from '../../domain/hiddenTests';

export function useErrorText() {
  const { t } = useTranslation();
  return (error: unknown): string => {
    if (!(error instanceof ServiceError)) return t('errors.unknown');
    if (error.code === 'invalid_hidden_tests') {
      const issues = (error.params.issues ?? []) as HiddenTestIssue[];
      return issues.map((issue) => t(`hiddenTests.issues.${issue.code}`, { ...issue })).join('\n');
    }
    return t(`errors.${error.code}`, {
      ...error.params,
      message: error.message,
      defaultValue: error.message,
    });
  };
}
