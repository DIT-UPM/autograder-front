// SPDX-License-Identifier: AGPL-3.0-or-later
// en.json is the source of truth; every other locale has exactly its keys (scripts/check-locales.mjs).
// The language is the one the user chose (kept in localStorage, which holds nothing else), or the
// browser's.
import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import es from './locales/es.json';

export const LANGUAGES = ['en', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];
export const LANGUAGE_STORAGE_KEY = 'autograder.language';

export const resources = { en: { translation: en }, es: { translation: es } } as const;

export function createI18n(language?: Language) {
  const instance = i18next.createInstance();
  if (!language) instance.use(LanguageDetector);
  instance.use(initReactI18next);
  instance.on('languageChanged', (lng) => {
    if (typeof document !== 'undefined') document.documentElement.lang = lng;
  });
  void instance.init({
    resources,
    lng: language,
    fallbackLng: 'en',
    supportedLngs: [...LANGUAGES],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    returnNull: false,
    initAsync: false,
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  });
  return instance;
}
