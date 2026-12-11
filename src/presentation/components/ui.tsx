// SPDX-License-Identifier: AGPL-3.0-or-later
// Small shared pieces: loading and error states, badges, breadcrumbs.
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { JobStatus } from '../../domain/models';
import { useErrorText } from '../hooks/useErrorText';
import ui from '../ui.module.css';

export function Loading() {
  const { t } = useTranslation();
  return (
    <p className={ui.muted} role="status">
      {t('common.loading')}
    </p>
  );
}

export function ErrorMessage({ error }: { error: unknown }) {
  const text = useErrorText();
  if (!error) return null;
  return (
    <div className={ui.alert} role="alert">
      {text(error)}
    </div>
  );
}

/** The loading and error states of a query, then its content. */
export function QueryState<T>({
  query,
  children,
}: {
  query: { data: T | undefined; error: unknown; isPending: boolean };
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <Loading />;
  if (query.data === undefined) return <ErrorMessage error={query.error} />;
  return <>{children(query.data)}</>;
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const { t } = useTranslation();
  const style = { queued: ui.badge, grading: ui.warn, done: ui.ok, error: ui.bad }[status];
  return <span className={style}>{t(`jobs.status.${status}`)}</span>;
}

export function YesNo({ value }: { value: boolean | null }) {
  const { t } = useTranslation();
  if (value === null) return <span className={ui.badge}>{t('common.unknown')}</span>;
  return <span className={value ? ui.ok : ui.bad}>{t(value ? 'common.yes' : 'common.no')}</span>;
}

/** Text the service wrote in English (warnings, reasons): shown as it is, marked as such. */
export function ServiceText({ items }: { items: string[] }) {
  const { t } = useTranslation();
  if (!items.length) return null;
  return (
    <div className={ui.notice}>
      <strong>{t('common.serviceWarnings')}</strong>
      <ul className={ui.list} lang="en">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation();
  return (
    <nav className={ui.breadcrumbs} aria-label={t('nav.breadcrumbs')}>
      {items.map((item, i) => (
        <span key={`${i}-${item.label}`}>
          {i > 0 && <span aria-hidden>/ </span>}
          {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
        </span>
      ))}
    </nav>
  );
}
