// SPDX-License-Identifier: AGPL-3.0-or-later
// Grading requests: every student or some, optionally the last commit before a moment, and
// optionally again even if that commit was already graded.
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { localDateTimeToIso, parseUserList } from '../../domain/students';
import type { AssignmentKey } from '../../domain/models';
import { useFormat } from '../hooks/useFormat';
import { useGrade, useStudents } from '../hooks/viewModels';
import { jobsUrl } from '../urls';
import ui from '../ui.module.css';
import { ErrorMessage, Loading } from './ui';

type Who = 'all' | 'some';

export function GradePanel({ assignment }: { assignment: AssignmentKey }) {
  const { t } = useTranslation();
  const format = useFormat();
  const grade = useGrade(assignment);
  const [who, setWho] = useState<Who>('all');
  const [typed, setTyped] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showStudents, setShowStudents] = useState(false);
  const [until, setUntil] = useState('');
  const [force, setForce] = useState(false);
  const students = useStudents(assignment, showStudents);

  const chosen = [...new Set([...selected, ...parseUserList(typed)])];

  const toggle = (user: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(user)) next.delete(user);
      else next.add(user);
      return next;
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    grade.mutate({
      students: who === 'all' ? null : chosen,
      until: localDateTimeToIso(until),
      force,
    });
  };

  return (
    <section className={ui.card} aria-labelledby="grade-title">
      <h2 id="grade-title">{t('grade.title')}</h2>
      <form className={ui.form} onSubmit={submit}>
        <fieldset className={ui.form}>
          <legend>{t('grade.who')}</legend>
          <label className={ui.check}>
            <input type="radio" name="who" checked={who === 'all'} onChange={() => setWho('all')} />
            {t('grade.all')}
          </label>
          <label className={ui.check}>
            <input
              type="radio"
              name="who"
              checked={who === 'some'}
              onChange={() => setWho('some')}
            />
            {t('grade.some')}
          </label>
          {who === 'some' && (
            <>
              <label className={ui.field}>
                {t('grade.typeUsers')}
                <textarea rows={2} value={typed} onChange={(e) => setTyped(e.target.value)} />
              </label>
              {!showStudents ? (
                <div>
                  <button type="button" className={ui.button} onClick={() => setShowStudents(true)}>
                    {t('grade.loadStudents')}
                  </button>
                </div>
              ) : students.isPending ? (
                <Loading />
              ) : students.error ? (
                <ErrorMessage error={students.error} />
              ) : students.data?.length ? (
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead>
                      <tr>
                        <th>{t('grade.pick')}</th>
                        <th>{t('grade.student')}</th>
                        <th>{t('grade.lastPush')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.data.map((s) => (
                        <tr key={s.user}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={s.user}
                              checked={selected.has(s.user)}
                              onChange={() => toggle(s.user)}
                            />
                          </td>
                          <td>{s.user}</td>
                          <td>{format.dateTime(s.pushedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className={ui.muted}>{t('grade.noStudents')}</p>
              )}
              <p className={ui.muted}>{t('grade.chosen', { count: chosen.length })}</p>
            </>
          )}
        </fieldset>
        <label className={ui.field}>
          {t('grade.until')}
          <input type="datetime-local" value={until} onChange={(e) => setUntil(e.target.value)} />
          <span className={ui.muted}>{t('grade.untilHelp')}</span>
        </label>
        <label className={ui.check}>
          <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} />
          {t('grade.force')}
        </label>
        <div>
          <button type="submit" className={ui.primary} disabled={grade.isPending}>
            {t('grade.submit')}
          </button>
        </div>
      </form>
      <ErrorMessage error={grade.error} />
      {grade.data && (
        <p className={ui.success} role="status">
          {t('grade.queued', { count: grade.data.jobs.length, students: grade.data.students })}{' '}
          {grade.data.alreadyQueued.length > 0 &&
            t('grade.alreadyQueued', { users: grade.data.alreadyQueued.join(', ') })}{' '}
          <Link to={jobsUrl({ ...assignment })}>{t('grade.seeJobs')}</Link>
        </p>
      )}
    </section>
  );
}
