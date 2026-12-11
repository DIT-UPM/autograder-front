// SPDX-License-Identifier: AGPL-3.0-or-later
// The hidden tests of an assignment, as JSON in the Classroom 50 test format. Checked here as it
// is typed, and again by the service when saved. Only the teacher sees this page.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { checkHiddenTests, formatHiddenTests } from '../../domain/hiddenTests';
import type { AssignmentKey, HiddenTests } from '../../domain/models';
import { useHiddenTests, useRemoveHiddenTests, useSaveHiddenTests } from '../hooks/viewModels';
import ui from '../ui.module.css';
import { ErrorMessage, QueryState } from './ui';

function Editor({ assignment, saved }: { assignment: AssignmentKey; saved: HiddenTests }) {
  const { t } = useTranslation();
  const [text, setText] = useState(() => formatHiddenTests(saved.tests));
  const save = useSaveHiddenTests(assignment);
  const remove = useRemoveHiddenTests(assignment);
  const check = checkHiddenTests(text);
  const changed = text !== formatHiddenTests(saved.tests);

  return (
    <>
      <p className={ui.muted}>
        {t('hiddenTests.summary', { count: saved.tests.length, points: saved.points })}
      </p>
      <label className={ui.field}>
        {t('hiddenTests.label')}
        <textarea
          className={`code ${ui.editor}`}
          spellCheck={false}
          value={text}
          aria-invalid={!check.ok}
          aria-describedby="hidden-tests-check"
          onChange={(e) => {
            setText(e.target.value);
            save.reset();
          }}
        />
      </label>
      <div id="hidden-tests-check" aria-live="polite">
        {check.ok ? (
          <p className={ui.muted}>
            {t('hiddenTests.valid', { count: check.tests.length, points: check.points })}
          </p>
        ) : (
          <ul className={`${ui.alert} ${ui.list}`}>
            {check.issues.map((issue, i) => (
              <li key={i}>{t(`hiddenTests.issues.${issue.code}`, { ...issue })}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={ui.row}>
        <button
          type="button"
          className={ui.primary}
          disabled={!check.ok || !changed || save.isPending}
          onClick={() => save.mutate(text)}
        >
          {t('common.save')}
        </button>
        <button
          type="button"
          className={ui.button}
          disabled={!changed}
          onClick={() => setText(formatHiddenTests(saved.tests))}
        >
          {t('hiddenTests.discard')}
        </button>
        <button
          type="button"
          className={ui.danger}
          disabled={!saved.tests.length || remove.isPending}
          onClick={() => {
            if (window.confirm(t('hiddenTests.confirmRemove'))) {
              remove.mutate(undefined, { onSuccess: () => setText(formatHiddenTests([])) });
            }
          }}
        >
          {t('hiddenTests.remove')}
        </button>
      </div>
      <ErrorMessage error={save.error} />
      <ErrorMessage error={remove.error} />
      {save.isSuccess && (
        <p className={ui.success} role="status">
          {t('hiddenTests.saved')}
        </p>
      )}
    </>
  );
}

export function HiddenTestsEditor({ assignment }: { assignment: AssignmentKey }) {
  const { t } = useTranslation();
  const query = useHiddenTests(assignment);
  return (
    <section className={ui.card} aria-labelledby="hidden-tests-title">
      <h2 id="hidden-tests-title">{t('hiddenTests.title')}</h2>
      <p className={ui.muted}>{t('hiddenTests.intro')}</p>
      <QueryState query={query}>
        {(saved) => <Editor key={query.dataUpdatedAt} assignment={assignment} saved={saved} />}
      </QueryState>
    </section>
  );
}
