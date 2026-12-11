// SPDX-License-Identifier: AGPL-3.0-or-later
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_AUDIT_LIMIT } from '../../application/useCases';
import { QueryState } from '../components/ui';
import { useFormat } from '../hooks/useFormat';
import { useAudit, useOrganizations } from '../hooks/viewModels';
import ui from '../ui.module.css';

const ACTIONS = [
  'assignment_removed',
  'grading_forced',
  'hidden_tests_removed',
  'hidden_tests_set',
];

export function AuditPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const [organization, setOrganization] = useState<string | null>(null);
  const [limit, setLimit] = useState(DEFAULT_AUDIT_LIMIT);
  const organizations = useOrganizations();
  const audit = useAudit(organization, limit);

  return (
    <div className={ui.page}>
      <h1>{t('audit.title')}</h1>
      <p className={ui.muted}>{t('audit.intro')}</p>
      <div className={ui.row}>
        <label className={ui.field}>
          {t('scores.organization')}
          <select
            value={organization ?? ''}
            onChange={(e) => setOrganization(e.target.value || null)}
          >
            <option value="">{t('scores.allOrganizations')}</option>
            {organizations.data?.map((o) => (
              <option key={o.name} value={o.name}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <label className={ui.field}>
          {t('jobs.filter.limit')}
          <input
            type="number"
            min={1}
            max={1000}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value) || DEFAULT_AUDIT_LIMIT)}
          />
        </label>
      </div>
      <QueryState query={audit}>
        {(entries) =>
          entries.length ? (
            <div className={`${ui.card} ${ui.tableWrap}`}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th>{t('audit.when')}</th>
                    <th>{t('audit.action')}</th>
                    <th>{t('audit.where')}</th>
                    <th>{t('audit.details')}</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => (
                    <tr key={`${e.at}-${i}`}>
                      <td>{format.dateTime(e.at)}</td>
                      <td>
                        {ACTIONS.includes(e.action) ? t(`audit.actions.${e.action}`) : e.action}
                      </td>
                      <td>
                        {[e.organization, e.classroom, e.assignment].filter(Boolean).join('/')}
                      </td>
                      <td>
                        {Object.keys(e.details).length > 0 && (
                          <code>{JSON.stringify(e.details)}</code>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={ui.muted}>{t('audit.none')}</p>
          )
        }
      </QueryState>
    </div>
  );
}
