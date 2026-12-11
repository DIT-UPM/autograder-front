// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Breadcrumbs, JobStatusBadge, QueryState, YesNo } from '../components/ui';
import { useFormat } from '../hooks/useFormat';
import { useJob } from '../hooks/viewModels';
import { assignmentUrl, JOBS_URL } from '../urls';
import ui from '../ui.module.css';

const OUTCOMES = ['graded', 'already graded'];

export function JobPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const { id = '' } = useParams();
  const query = useJob(id);
  return (
    <div className={ui.page}>
      <div>
        <Breadcrumbs items={[{ label: t('nav.jobs'), to: JOBS_URL }, { label: id }]} />
        <h1>{t('jobs.jobTitle')}</h1>
      </div>
      <QueryState query={query}>
        {(job) => (
          <>
            <section className={ui.card}>
              <dl className={ui.dl}>
                <dt>{t('jobs.statusLabel')}</dt>
                <dd>
                  <JobStatusBadge status={job.status} />
                </dd>
                <dt>{t('jobs.student')}</dt>
                <dd>{job.user}</dd>
                <dt>{t('jobs.assignment')}</dt>
                <dd>
                  <Link to={assignmentUrl(job)}>
                    {job.organization}/{job.classroom}/{job.assignment}
                  </Link>
                </dd>
                <dt>{t('jobs.source')}</dt>
                <dd>{t(`jobs.sources.${job.source}`, { defaultValue: job.source })}</dd>
                <dt>{t('jobs.forced')}</dt>
                <dd>
                  <YesNo value={job.force} />
                </dd>
                <dt>{t('jobs.until')}</dt>
                <dd>{format.dateTime(job.until)}</dd>
                <dt>{t('jobs.created')}</dt>
                <dd>{format.dateTime(job.createdAt)}</dd>
                <dt>{t('jobs.started')}</dt>
                <dd>{format.dateTime(job.startedAt)}</dd>
                <dt>{t('jobs.finished')}</dt>
                <dd>{format.dateTime(job.finishedAt)}</dd>
                <dt>{t('jobs.outcome')}</dt>
                <dd>
                  {job.outcome === null
                    ? t('common.none')
                    : OUTCOMES.includes(job.outcome)
                      ? t(`jobs.outcomes.${job.outcome.replace(' ', '_')}`)
                      : job.outcome}
                </dd>
                <dt>{t('jobs.commit')}</dt>
                <dd>{job.commit ? <code>{job.commit}</code> : t('common.none')}</dd>
                <dt>{t('jobs.points')}</dt>
                <dd>{format.points(job.points, job.maxPoints)}</dd>
                <dt>{t('jobs.late')}</dt>
                <dd>
                  <YesNo value={job.late} />
                </dd>
                <dt>{t('jobs.release')}</dt>
                <dd>
                  {job.releaseUrl ? (
                    <a href={job.releaseUrl} target="_blank" rel="noreferrer noopener">
                      {t('jobs.openRelease')}
                    </a>
                  ) : (
                    t('common.none')
                  )}
                </dd>
              </dl>
            </section>
            {job.error && (
              <section className={ui.card} aria-labelledby="job-error">
                <h2 id="job-error">{t('jobs.error')}</h2>
                <pre className={ui.alert} lang="en">
                  {job.error}
                </pre>
              </section>
            )}
            {job.tests && (
              <section className={`${ui.card} ${ui.tableWrap}`} aria-labelledby="job-tests">
                <h2 id="job-tests">{t('jobs.tests')}</h2>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>{t('jobs.test')}</th>
                      <th>{t('jobs.passed')}</th>
                      <th>{t('jobs.points')}</th>
                      <th>{t('jobs.reason')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {job.tests.map((test) => (
                      <tr key={test.name}>
                        <td>{test.name}</td>
                        <td>
                          <YesNo value={test.passed} />
                        </td>
                        <td>{format.points(test.points, test.maxPoints)}</td>
                        <td lang="en">{test.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </>
        )}
      </QueryState>
    </div>
  );
}
