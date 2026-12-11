// SPDX-License-Identifier: AGPL-3.0-or-later
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorMessage, QueryState } from '../components/ui';
import { useFormat } from '../hooks/useFormat';
import { useOrganizations, usePendingScores, useSaveScores } from '../hooks/viewModels';
import ui from '../ui.module.css';

export function ScoresPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const [organization, setOrganization] = useState<string | null>(null);
  const organizations = useOrganizations();
  const pending = usePendingScores(organization);
  const save = useSaveScores();

  return (
    <div className={ui.page}>
      <h1>{t('scores.title')}</h1>
      <p className={ui.muted}>{t('scores.intro')}</p>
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
        <button
          type="button"
          className={ui.primary}
          disabled={save.isPending}
          onClick={() => save.mutate()}
        >
          {t('scores.saveNow')}
        </button>
      </div>
      <ErrorMessage error={save.error} />
      {save.data && (
        <section className={ui.card} aria-labelledby="saved-title">
          <h2 id="saved-title">{t('scores.savedTitle', { count: save.data.length })}</h2>
          {save.data.length > 0 && (
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th>{t('scores.where')}</th>
                    <th>{t('scores.student')}</th>
                    <th>{t('scores.result')}</th>
                  </tr>
                </thead>
                <tbody>
                  {save.data.map((s) => (
                    <tr key={`${s.organization}/${s.classroom}/${s.assignment}/${s.user}`}>
                      <td>
                        {s.organization}/{s.classroom}/{s.assignment}
                      </td>
                      <td>{s.user}</td>
                      <td>{t(`scores.results.${s.result}`)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <section className={ui.card} aria-labelledby="pending-title">
        <h2 id="pending-title">{t('scores.pendingTitle')}</h2>
        <QueryState query={pending}>
          {(list) =>
            list.length ? (
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>{t('scores.where')}</th>
                      <th>{t('scores.student')}</th>
                      <th>{t('scores.score')}</th>
                      <th>{t('scores.gradedAt')}</th>
                      <th>{t('scores.queuedAt')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((s) => (
                      <tr key={`${s.organization}/${s.classroom}/${s.assignment}/${s.user}`}>
                        <td>
                          {s.organization}/{s.classroom}/{s.assignment}
                        </td>
                        <td>{s.user}</td>
                        <td>{format.points(s.score, s.maxScore)}</td>
                        <td>{format.dateTime(s.gradedAt)}</td>
                        <td>{format.dateTime(s.queuedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={ui.muted}>{t('scores.none')}</p>
            )
          }
        </QueryState>
      </section>
    </div>
  );
}
