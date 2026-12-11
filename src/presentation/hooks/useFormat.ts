// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';

/** Dates and numbers in the user's language. */
export function useFormat() {
  const { t, i18n } = useTranslation();
  const dateTime = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
  return {
    dateTime: (value: string | null | undefined) =>
      value ? dateTime.format(new Date(value)) : t('common.none'),
    points: (points: number | null, max: number | null) =>
      points === null || max === null ? t('common.none') : t('common.points', { points, max }),
  };
}
