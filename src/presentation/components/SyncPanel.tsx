// SPDX-License-Identifier: AGPL-3.0-or-later
// Sync with Classroom 50: first a dry run that shows what would change, then apply exactly that.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SYNC_ACTIONS, type SyncItem } from '../../domain/models';
import { useApplySync, usePreviewSync } from '../hooks/viewModels';
import ui from '../ui.module.css';
import { ErrorMessage, ServiceText } from './ui';

function SyncTable({ items }: { items: SyncItem[] }) {
  const { t } = useTranslation();
  if (!items.length) return <p className={ui.muted}>{t('sync.nothing')}</p>;
  return (
    <div className={ui.tableWrap}>
      <table className={ui.table}>
        <thead>
          <tr>
            <th>{t('assignments.classroom')}</th>
            <th>{t('assignments.assignment')}</th>
            <th>{t('sync.action')}</th>
            <th>{t('assignments.template')}</th>
            <th>{t('sync.details')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.classroom}/${item.assignment}`}>
              <td>{item.classroom}</td>
              <td>{item.assignment}</td>
              <td>
                <span className={ui.badge}>
                  {SYNC_ACTIONS.includes(item.action)
                    ? t(`sync.actions.${item.action}`)
                    : item.action}
                </span>
              </td>
              <td>{item.template && <code>{item.template}</code>}</td>
              <td>
                {item.reason && <span lang="en">{item.reason}</span>}
                <ServiceText items={item.warnings} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SyncPanel({
  organization,
  classroom,
}: {
  organization: string;
  /** null: every classroom of the organization. */
  classroom: string | null;
}) {
  const { t } = useTranslation();
  const [removeMissing, setRemoveMissing] = useState(false);
  const preview = usePreviewSync(organization);
  const apply = useApplySync(organization);
  const options = { classroom, removeMissing };
  const changes = preview.data?.filter((i) => !['unchanged', 'skipped'].includes(i.action)) ?? [];

  return (
    <section className={ui.card} aria-labelledby="sync-title">
      <h2 id="sync-title">{t('sync.title')}</h2>
      <p className={ui.muted}>
        {classroom ? t('sync.introClassroom', { classroom }) : t('sync.introOrganization')}
      </p>
      <div className={ui.row}>
        <label className={ui.check}>
          <input
            type="checkbox"
            checked={removeMissing}
            onChange={(e) => {
              setRemoveMissing(e.target.checked);
              preview.reset();
              apply.reset();
            }}
          />
          {t('sync.removeMissing')}
        </label>
        <button
          type="button"
          className={ui.button}
          disabled={preview.isPending}
          onClick={() => {
            apply.reset();
            preview.mutate(options);
          }}
        >
          {t('sync.preview')}
        </button>
      </div>
      <ErrorMessage error={preview.error} />
      {preview.data && !apply.data && (
        <>
          <h3>{t('sync.previewTitle')}</h3>
          <SyncTable items={preview.data} />
          <button
            type="button"
            className={ui.primary}
            disabled={apply.isPending || !changes.length}
            onClick={() => apply.mutate(options)}
          >
            {t('sync.apply', { count: changes.length })}
          </button>
        </>
      )}
      <ErrorMessage error={apply.error} />
      {apply.data && (
        <>
          <p className={ui.success} role="status">
            {t('sync.done')}
          </p>
          <SyncTable items={apply.data} />
        </>
      )}
    </section>
  );
}
