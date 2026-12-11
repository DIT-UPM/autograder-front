// SPDX-License-Identifier: AGPL-3.0-or-later
// Add an assignment by hand, or change one's settings.
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Assignment, AssignmentSettings } from '../../domain/models';
import { useSaveAssignment } from '../hooks/viewModels';
import ui from '../ui.module.css';
import { ErrorMessage, ServiceText } from './ui';

const EMPTY: AssignmentSettings = {
  template: '',
  ref: 'main',
  publishRelease: true,
  saveScore: true,
};

export function AssignmentForm({
  organization,
  classroom,
  existing,
  onSaved,
}: {
  organization: string;
  classroom: string;
  existing?: Assignment;
  onSaved?: (assignment: Assignment) => void;
}) {
  const { t } = useTranslation();
  const save = useSaveAssignment();
  const [slug, setSlug] = useState(existing?.assignment ?? '');
  const [settings, setSettings] = useState<AssignmentSettings>(existing ?? EMPTY);
  const set = (patch: Partial<AssignmentSettings>) => setSettings((s) => ({ ...s, ...patch }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate(
      { key: { organization, classroom, assignment: slug.trim() }, settings },
      {
        onSuccess: (saved) => {
          if (!existing) {
            setSlug('');
            setSettings(EMPTY);
          }
          onSaved?.(saved);
        },
      },
    );
  };

  return (
    <form className={ui.form} onSubmit={submit}>
      {!existing && (
        <label className={ui.field}>
          {t('assignments.slug')}
          <input value={slug} required onChange={(e) => setSlug(e.target.value)} />
        </label>
      )}
      <label className={ui.field}>
        {t('assignments.templateRepo')}
        <input
          value={settings.template}
          required
          placeholder={t('assignments.templatePlaceholder')}
          onChange={(e) => set({ template: e.target.value })}
        />
      </label>
      <label className={ui.field}>
        {t('assignments.ref')}
        <input value={settings.ref} onChange={(e) => set({ ref: e.target.value })} />
      </label>
      <label className={ui.check}>
        <input
          type="checkbox"
          checked={settings.publishRelease}
          onChange={(e) => set({ publishRelease: e.target.checked })}
        />
        {t('assignments.publishRelease')}
      </label>
      <label className={ui.check}>
        <input
          type="checkbox"
          checked={settings.saveScore}
          onChange={(e) => set({ saveScore: e.target.checked })}
        />
        {t('assignments.saveScore')}
      </label>
      <div>
        <button type="submit" className={ui.primary} disabled={save.isPending}>
          {existing ? t('common.save') : t('assignments.add')}
        </button>
      </div>
      <ErrorMessage error={save.error} />
      {save.isSuccess && (
        <>
          <p className={ui.success} role="status">
            {t('assignments.saved')}
          </p>
          <ServiceText items={save.data.warnings} />
        </>
      )}
    </form>
  );
}
