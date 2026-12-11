// SPDX-License-Identifier: AGPL-3.0-or-later
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_WATCH_INTERVAL, MIN_WATCH_INTERVAL } from '../../application/useCases';
import type { Assignment } from '../../domain/models';
import { useFormat } from '../hooks/useFormat';
import { useRunWatch, useSetWatch } from '../hooks/viewModels';
import ui from '../ui.module.css';
import { ErrorMessage } from './ui';

export function WatchPanel({ assignment }: { assignment: Assignment }) {
  const { t } = useTranslation();
  const format = useFormat();
  const setWatch = useSetWatch(assignment);
  const run = useRunWatch(assignment);
  const [enabled, setEnabled] = useState(assignment.watch.enabled);
  const [interval, setInterval] = useState(String(assignment.watch.intervalSeconds));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setWatch.mutate({ enabled, intervalSeconds: Number(interval) });
  };

  return (
    <section className={ui.card} aria-labelledby="watch-title">
      <h2 id="watch-title">{t('watch.title')}</h2>
      <p className={ui.muted}>{t('watch.intro')}</p>
      <form className={ui.form} onSubmit={submit}>
        <label className={ui.check}>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          {t('watch.enabled')}
        </label>
        <label className={ui.field}>
          {t('watch.interval', { min: MIN_WATCH_INTERVAL, max: MAX_WATCH_INTERVAL })}
          <input
            type="number"
            min={MIN_WATCH_INTERVAL}
            max={MAX_WATCH_INTERVAL}
            step={1}
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
          />
        </label>
        <div className={ui.row}>
          <button type="submit" className={ui.primary} disabled={setWatch.isPending}>
            {t('common.save')}
          </button>
          <button
            type="button"
            className={ui.button}
            disabled={run.isPending}
            onClick={() => run.mutate()}
          >
            {t('watch.runNow')}
          </button>
        </div>
      </form>
      <p className={ui.muted}>
        {t('watch.lastRound', { when: format.dateTime(assignment.watch.lastRoundAt) })}
      </p>
      <ErrorMessage error={setWatch.error} />
      {setWatch.isSuccess && (
        <p className={ui.success} role="status">
          {t('watch.saved')}
        </p>
      )}
      <ErrorMessage error={run.error} />
      {run.isSuccess && (
        <p className={ui.success} role="status">
          {t('watch.ran', { count: run.data })}
        </p>
      )}
    </section>
  );
}
