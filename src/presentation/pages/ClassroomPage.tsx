// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { AssignmentForm } from '../components/AssignmentForm';
import { AssignmentsTable } from '../components/AssignmentsTable';
import { SyncPanel } from '../components/SyncPanel';
import { Breadcrumbs, QueryState } from '../components/ui';
import { useAssignments } from '../hooks/viewModels';
import { ORGANIZATIONS_URL, organizationUrl } from '../urls';
import ui from '../ui.module.css';

export function ClassroomPage() {
  const { t } = useTranslation();
  const { organization = '', classroom = '' } = useParams();
  const assignments = useAssignments(organization, classroom);
  return (
    <div className={ui.page}>
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.organizations'), to: ORGANIZATIONS_URL },
            { label: organization, to: organizationUrl(organization) },
            { label: classroom },
          ]}
        />
        <h1>{t('classroom.title', { classroom })}</h1>
      </div>
      <section className={ui.card} aria-labelledby="assignments-title">
        <h2 id="assignments-title">{t('assignments.title')}</h2>
        <QueryState query={assignments}>
          {(list) => <AssignmentsTable assignments={list} showClassroom={false} />}
        </QueryState>
      </section>
      <SyncPanel organization={organization} classroom={classroom} />
      <section className={ui.card} aria-labelledby="add-title">
        <h2 id="add-title">{t('assignments.addTitle')}</h2>
        <p className={ui.muted}>{t('assignments.addIntro')}</p>
        <AssignmentForm organization={organization} classroom={classroom} />
      </section>
    </div>
  );
}
