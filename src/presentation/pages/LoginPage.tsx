// SPDX-License-Identifier: AGPL-3.0-or-later
// The administrator secret is sent once and exchanged for an HttpOnly session cookie; it is never
// kept anywhere in the browser.
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { LanguageSelector } from '../components/LanguageSelector';
import { ErrorMessage } from '../components/ui';
import { useLogin, useSession } from '../hooks/viewModels';
import ui from '../ui.module.css';

export function LoginPage({ languages }: { languages: readonly string[] }) {
  const { t } = useTranslation();
  const session = useSession();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const [secret, setSecret] = useState('');
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (session.data) return <Navigate to={from} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate(secret, {
      onSuccess: () => void navigate(from, { replace: true }),
      onSettled: () => setSecret(''),
    });
  };

  return (
    <main style={{ maxWidth: '26rem', margin: '10vh auto', padding: '1rem' }}>
      <div className={ui.card}>
        <div className={ui.row} style={{ justifyContent: 'space-between' }}>
          <h1>{t('app.name')}</h1>
          <LanguageSelector languages={languages} />
        </div>
        <p className={ui.muted}>{t('login.intro')}</p>
        <form className={ui.form} onSubmit={submit}>
          <label className={ui.field}>
            {t('login.secret')}
            <input
              type="password"
              autoComplete="current-password"
              value={secret}
              required
              onChange={(e) => setSecret(e.target.value)}
            />
          </label>
          <div>
            <button type="submit" className={ui.primary} disabled={login.isPending}>
              {t('login.submit')}
            </button>
          </div>
          <ErrorMessage error={login.error} />
        </form>
      </div>
    </main>
  );
}
