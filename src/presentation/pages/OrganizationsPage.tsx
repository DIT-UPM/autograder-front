// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Organization } from '../../domain/models';
import { ErrorMessage, Loading, QueryState } from '../components/ui';
import { useClassrooms, useOrganizations, useRefreshOrganizations } from '../hooks/viewModels';
import { classroomUrl, organizationUrl } from '../urls';
import ui from '../ui.module.css';

function TokenState({ organization }: { organization: Organization }) {
  const { t } = useTranslation();
  if (organization.reachable === null)
    return <span className={ui.badge}>{t('organizations.notChecked')}</span>;
  return organization.reachable ? (
    <span className={ui.ok}>{t('organizations.reachable')}</span>
  ) : (
    <span className={ui.bad}>{t('organizations.unreachable')}</span>
  );
}

function Classrooms({ organization }: { organization: string }) {
  const { t } = useTranslation();
  const query = useClassrooms(organization);
  if (query.isPending) return <Loading />;
  if (query.error) return <ErrorMessage error={query.error} />;
  if (!query.data.length) return <p className={ui.muted}>{t('organizations.noClassrooms')}</p>;
  return (
    <ul className={ui.list}>
      {query.data.map((classroom) => (
        <li key={classroom}>
          <Link to={classroomUrl(organization, classroom)}>{classroom}</Link>
        </li>
      ))}
    </ul>
  );
}

export function OrganizationsPage() {
  const { t } = useTranslation();
  const query = useOrganizations();
  const refresh = useRefreshOrganizations();
  return (
    <div className={ui.page}>
      <div className={ui.row} style={{ justifyContent: 'space-between' }}>
        <h1>{t('organizations.title')}</h1>
        <button
          type="button"
          className={ui.button}
          disabled={refresh.isPending}
          onClick={() => refresh.mutate()}
        >
          {t('organizations.checkTokens')}
        </button>
      </div>
      <p className={ui.muted}>{t('organizations.intro')}</p>
      <ErrorMessage error={refresh.error} />
      <QueryState query={query}>
        {(organizations) =>
          organizations.length ? (
            organizations.map((o) => (
              <section key={o.name} className={ui.card} aria-label={o.name}>
                <div className={ui.row}>
                  <h2 style={{ margin: 0 }}>
                    <Link to={organizationUrl(o.name)}>{o.name}</Link>
                  </h2>
                  <TokenState organization={o} />
                </div>
                {o.error && (
                  <p className={ui.alert} lang="en">
                    {o.error}
                  </p>
                )}
                {o.reachable !== false && (
                  <>
                    <h3>{t('organizations.classrooms')}</h3>
                    <Classrooms organization={o.name} />
                  </>
                )}
              </section>
            ))
          ) : (
            <p className={ui.muted}>{t('organizations.none')}</p>
          )
        }
      </QueryState>
    </div>
  );
}
