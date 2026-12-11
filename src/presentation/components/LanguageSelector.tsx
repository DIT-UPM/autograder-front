// SPDX-License-Identifier: AGPL-3.0-or-later
import { useTranslation } from 'react-i18next';

/** Each language is named in itself, so anyone can find theirs. */
export function LanguageSelector({ languages }: { languages: readonly string[] }) {
  const { t, i18n } = useTranslation();
  const current = languages.find((l) => i18n.resolvedLanguage === l) ?? languages[0];
  return (
    <select
      aria-label={t('language.label')}
      value={current}
      onChange={(e) => void i18n.changeLanguage(e.target.value)}
    >
      {languages.map((language) => (
        <option key={language} value={language}>
          {t(`language.names.${language}`, { lng: language })}
        </option>
      ))}
    </select>
  );
}
