// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { AssignmentsTable } from '../components/AssignmentsTable';
import { SyncPanel } from '../components/SyncPanel';
import { Breadcrumbs, QueryState } from '../components/ui';
import { useAssignments, useClassrooms } from '../hooks/viewModels';
import { classroomUrl, ORGANIZATIONS_URL } from '../urls';
import ui from '../ui.module.css';

export function OrganizationPage() {
  const { t } = useTranslation();
  const { organization = '' } = useParams();
  const classrooms = useClassrooms(organization);
  const assignments = useAssignments(organization, null);
  return (
    <div className={ui.page}>
      <div>
        <Breadcrumbs
          items={[
            { label: t('nav.organizations'), to: ORGANIZATIONS_URL },
            { label: organization },
          ]}
        />
        <h1>{organization}</h1>
      </div>
      <section className={ui.card} aria-labelledby="classrooms-title">
        <h2 id="classrooms-title">{t('organizations.classrooms')}</h2>
        <QueryState query={classrooms}>
          {(list) =>
            list.length ? (
              <ul className={ui.list}>
                {list.map((classroom) => (
                  <li key={classroom}>
                    <Link to={classroomUrl(organization, classroom)}>{classroom}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={ui.muted}>{t('organizations.noClassrooms')}</p>
            )
          }
        </QueryState>
      </section>
      <section className={ui.card} aria-labelledby="assignments-title">
        <h2 id="assignments-title">{t('assignments.title')}</h2>
        <QueryState query={assignments}>
          {(list) => <AssignmentsTable assignments={list} showClassroom />}
        </QueryState>
      </section>
      <SyncPanel organization={organization} classroom={null} />
    </div>
  );
}
