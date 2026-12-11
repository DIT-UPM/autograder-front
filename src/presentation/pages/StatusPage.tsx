// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { QueryState, YesNo } from '../components/ui';
import { useHealth, useServiceInfo } from '../hooks/viewModels';
import ui from '../ui.module.css';

export function StatusPage() {
  const { t } = useTranslation();
  const health = useHealth();
  const info = useServiceInfo();
  return (
    <div className={ui.page}>
      <h1>{t('status.title')}</h1>
      <QueryState query={health}>
        {(h) => (
          <section className={ui.card}>
            <p>
              <span className={h.status === 'ok' ? ui.ok : ui.bad}>
                {t(`status.states.${h.status}`)}
              </span>
            </p>
            <dl className={ui.dl}>
              <dt>{t('status.database')}</dt>
              <dd>
                <YesNo value={h.database} />
              </dd>
              <dt>{t('status.sandboxImage')}</dt>
              <dd>
                {h.sandboxImage === null ? (
                  <span className={ui.warn}>{t('status.dockerUnreachable')}</span>
                ) : (
                  <YesNo value={h.sandboxImage} />
                )}
              </dd>
              <dt>{t('status.organizations')}</dt>
              <dd>{h.organizations}</dd>
              <dt>{t('status.organizationsFailing')}</dt>
              <dd>
                <span className={h.organizationsFailing ? ui.bad : undefined}>
                  {h.organizationsFailing}
                </span>
              </dd>
              <dt>{t('status.queued')}</dt>
              <dd>{h.queued}</dd>
              <dt>{t('status.grading')}</dt>
              <dd>{h.grading}</dd>
              <dt>{t('status.pendingScores')}</dt>
              <dd>{h.pendingScores}</dd>
              <dt>{t('status.watchedAssignments')}</dt>
              <dd>{h.watchedAssignments}</dd>
            </dl>
          </section>
        )}
      </QueryState>
      <QueryState query={info}>
        {(i) => (
          <p className={ui.muted}>{t('status.version', { name: i.name, version: i.version })}</p>
        )}
      </QueryState>
    </div>
  );
}
