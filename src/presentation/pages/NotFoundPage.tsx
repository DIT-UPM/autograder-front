// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import ui from '../ui.module.css';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className={ui.page}>
      <h1>{t('notFound.title')}</h1>
      <p>
        <Link to="/">{t('notFound.home')}</Link>
      </p>
    </div>
  );
}
