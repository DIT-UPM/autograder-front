// SPDX-License-Identifier: AGPL-3.0-or-later
// The filters live in the URL, so a filtered list can be linked to and survives a reload.
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { JOB_STATUSES, type JobFilter, type JobStatus } from '../../domain/models';
import { JobStatusBadge, QueryState } from '../components/ui';
import { useFormat } from '../hooks/useFormat';
import { useJobs } from '../hooks/viewModels';
import { jobUrl } from '../urls';
import ui from '../ui.module.css';

const TEXT_FIELDS = ['organization', 'classroom', 'assignment', 'user'] as const;
const DEFAULT_LIMIT = 100;

function filterFrom(params: URLSearchParams): JobFilter {
  const filter: JobFilter = { limit: Number(params.get('limit')) || DEFAULT_LIMIT };
  for (const field of TEXT_FIELDS) {
    const value = params.get(field);
    if (value) filter[field] = value;
  }
  const status = params.get('status');
  if ((JOB_STATUSES as readonly string[]).includes(status ?? ''))
    filter.status = status as JobStatus;
  return filter;
}

export function JobsPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const [params, setParams] = useSearchParams();
  const filter = filterFrom(params);
  const [draft, setDraft] = useState<JobFilter>(filter);
  const jobs = useJobs(filter);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(draft)) {
      if (value !== undefined && value !== '' && !(key === 'limit' && value === DEFAULT_LIMIT)) {
        next.set(key, String(value));
      }
    }
    setParams(next);
  };

  return (
    <div className={ui.page}>
      <h1>{t('jobs.title')}</h1>
      <form className={`${ui.card} ${ui.row}`} onSubmit={submit} aria-label={t('jobs.filters')}>
        {TEXT_FIELDS.map((field) => (
          <label key={field} className={ui.field}>
            {t(`jobs.filter.${field}`)}
            <input
              value={draft[field] ?? ''}
              onChange={(e) => setDraft({ ...draft, [field]: e.target.value || undefined })}
            />
          </label>
        ))}
        <label className={ui.field}>
          {t('jobs.filter.status')}
          <select
            value={draft.status ?? ''}
            onChange={(e) =>
              setDraft({ ...draft, status: (e.target.value || undefined) as JobStatus | undefined })
            }
          >
            <option value="">{t('jobs.filter.any')}</option>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`jobs.status.${s}`)}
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
            value={draft.limit ?? DEFAULT_LIMIT}
            onChange={(e) => setDraft({ ...draft, limit: Number(e.target.value) || DEFAULT_LIMIT })}
          />
        </label>
        <button type="submit" className={ui.primary}>
          {t('jobs.filter.apply')}
        </button>
      </form>
      <QueryState query={jobs}>
        {(list) =>
          list.length ? (
            <div className={`${ui.card} ${ui.tableWrap}`}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th>{t('jobs.created')}</th>
                    <th>{t('jobs.student')}</th>
                    <th>{t('jobs.assignment')}</th>
                    <th>{t('jobs.source')}</th>
                    <th>{t('jobs.statusLabel')}</th>
                    <th>{t('jobs.points')}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <Link to={jobUrl(job.id)}>{format.dateTime(job.createdAt)}</Link>
                      </td>
                      <td>{job.user}</td>
                      <td>
                        {job.organization}/{job.classroom}/{job.assignment}
                      </td>
                      <td>{t(`jobs.sources.${job.source}`, { defaultValue: job.source })}</td>
                      <td>
                        <JobStatusBadge status={job.status} />
                      </td>
                      <td>{format.points(job.points, job.maxPoints)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={ui.muted}>{t('jobs.none')}</p>
          )
        }
      </QueryState>
    </div>
  );
}
