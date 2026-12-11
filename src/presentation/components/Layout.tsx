// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useLogout } from '../hooks/viewModels';
import ui from '../ui.module.css';
import { LanguageSelector } from './LanguageSelector';
import styles from './Layout.module.css';

export function Layout({ languages }: { languages: readonly string[] }) {
  const { t } = useTranslation();
  const logout = useLogout();
  const navigate = useNavigate();
  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          {t('app.name')}
        </Link>
        <nav className={styles.nav} aria-label={t('nav.main')}>
          <NavLink to="/organizations">{t('nav.organizations')}</NavLink>
          <NavLink to="/jobs">{t('nav.jobs')}</NavLink>
          <NavLink to="/scores">{t('nav.scores')}</NavLink>
          <NavLink to="/audit">{t('nav.audit')}</NavLink>
          <NavLink to="/status">{t('nav.status')}</NavLink>
        </nav>
        <div className={styles.tools}>
          <LanguageSelector languages={languages} />
          <button
            type="button"
            className={ui.button}
            disabled={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSettled: () => void navigate('/login') })}
          >
            {t('session.logout')}
          </button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
