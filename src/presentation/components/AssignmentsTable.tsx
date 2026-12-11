// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Assignment } from '../../domain/models';
import { assignmentUrl } from '../urls';
import ui from '../ui.module.css';

export function AssignmentsTable({
  assignments,
  showClassroom,
}: {
  assignments: Assignment[];
  showClassroom: boolean;
}) {
  const { t } = useTranslation();
  if (!assignments.length) return <p className={ui.muted}>{t('assignments.none')}</p>;
  return (
    <div className={ui.tableWrap}>
      <table className={ui.table}>
        <thead>
          <tr>
            {showClassroom && <th>{t('assignments.classroom')}</th>}
            <th>{t('assignments.assignment')}</th>
            <th>{t('assignments.template')}</th>
            <th>{t('assignments.hiddenTests')}</th>
            <th>{t('assignments.watch')}</th>
            <th>{t('assignments.warnings')}</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((a) => (
            <tr key={`${a.classroom}/${a.assignment}`}>
              {showClassroom && <td>{a.classroom}</td>}
              <td>
                <Link to={assignmentUrl(a)}>{a.assignment}</Link>
              </td>
              <td>
                <code>
                  {a.template}@{a.ref}
                </code>
              </td>
              <td>{a.hiddenTests}</td>
              <td>
                {a.watch.enabled ? (
                  <span className={ui.ok}>
                    {t('watch.every', { seconds: a.watch.intervalSeconds })}
                  </span>
                ) : (
                  <span className={ui.badge}>{t('watch.off')}</span>
                )}
              </td>
              <td>
                {a.warnings.length ? <span className={ui.warn}>{a.warnings.length}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
