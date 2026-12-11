// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { AssignmentForm } from '../components/AssignmentForm';
import { GradePanel } from '../components/GradePanel';
import { HiddenTestsEditor } from '../components/HiddenTestsEditor';
import { WatchPanel } from '../components/WatchPanel';
import { Breadcrumbs, ErrorMessage, QueryState, ServiceText } from '../components/ui';
import { useFormat } from '../hooks/useFormat';
import { useAssignment, useRemoveAssignment } from '../hooks/viewModels';
import { classroomUrl, jobsUrl, ORGANIZATIONS_URL, organizationUrl } from '../urls';
import ui from '../ui.module.css';

export function AssignmentPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const navigate = useNavigate();
  const { organization = '', classroom = '', assignment = '' } = useParams();
  const key = { organization, classroom, assignment };
  const query = useAssignment(key);
  const remove = useRemoveAssignment();

  return (
    <div className={ui.page}>
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.organizations'), to: ORGANIZATIONS_URL },
            { label: organization, to: organizationUrl(organization) },
            { label: classroom, to: classroomUrl(organization, classroom) },
            { label: assignment },
          ]}
        />
        <h1>{assignment}</h1>
      </div>
      <QueryState query={query}>
        {(a) => (
          <>
            <ServiceText items={a.warnings} />
            <section className={ui.card} aria-labelledby="settings-title">
              <h2 id="settings-title">{t('assignments.settings')}</h2>
              <dl className={ui.dl}>
                <dt>{t('assignments.created')}</dt>
                <dd>{format.dateTime(a.createdAt)}</dd>
                <dt>{t('assignments.updated')}</dt>
                <dd>{format.dateTime(a.updatedAt)}</dd>
              </dl>
              <AssignmentForm
                key={a.updatedAt}
                organization={organization}
                classroom={classroom}
                existing={a}
              />
              <p>
                <Link to={jobsUrl(key)}>{t('assignments.jobs')}</Link>
              </p>
            </section>
            <GradePanel assignment={key} />
            <WatchPanel key={`watch-${a.updatedAt}`} assignment={a} />
            <HiddenTestsEditor assignment={key} />
            <section className={ui.card} aria-labelledby="remove-title">
              <h2 id="remove-title">{t('assignments.removeTitle')}</h2>
              <p className={ui.muted}>{t('assignments.removeIntro')}</p>
              <button
                type="button"
                className={ui.danger}
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(t('assignments.confirmRemove', { assignment }))) {
                    remove.mutate(key, {
                      onSuccess: () => void navigate(classroomUrl(organization, classroom)),
                    });
                  }
                }}
              >
                {t('assignments.remove')}
              </button>
              <ErrorMessage error={remove.error} />
            </section>
          </>
        )}
      </QueryState>
    </div>
  );
}
