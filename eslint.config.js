// SPDX-License-Identifier: AGPL-3.0-or-later
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import i18next from 'eslint-plugin-i18next';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The layers of AGENTS.md: domain <- application <- infrastructure, presentation <- app.
const layers = [
  { type: 'domain', pattern: 'src/domain' },
  { type: 'application', pattern: 'src/application' },
  { type: 'infrastructure', pattern: 'src/infrastructure' },
  { type: 'presentation', pattern: 'src/presentation' },
  { type: 'i18n', pattern: 'src/i18n' },
  { type: 'app', pattern: 'src/app' },
];

const allow = (from, to) => ({
  from: { element: { type: from } },
  allow: { to: { element: { types: to } } },
});

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries, 'react-hooks': reactHooks },
    settings: {
      'boundaries/elements': layers,
      'import/resolver': { node: { extensions: ['.ts', '.tsx', '.js'] } },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            allow('domain', ['domain']),
            allow('application', ['domain', 'application']),
            allow('infrastructure', ['domain', 'application', 'infrastructure']),
            allow('presentation', ['domain', 'application', 'presentation', 'i18n']),
            allow('i18n', ['i18n']),
            allow('app', [
              'domain',
              'application',
              'infrastructure',
              'presentation',
              'i18n',
              'app',
            ]),
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Only src/infrastructure/http talks to the network.' },
        { name: 'localStorage', message: 'Never keep secrets or tokens in the browser.' },
        { name: 'sessionStorage', message: 'Never keep secrets or tokens in the browser.' },
      ],
    },
  },
  {
    // The only places allowed to use fetch and localStorage (the language choice, not secrets).
    files: ['src/infrastructure/http/**', 'src/i18n/**'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    // No literal UI strings: every visible string goes through an i18n key.
    files: ['src/presentation/**/*.tsx', 'src/app/**/*.tsx'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          'jsx-attributes': {
            exclude: [
              'className',
              'style',
              'type',
              'key',
              'id',
              'htmlFor',
              'name',
              'to',
              'href',
              'end',
              'role',
              'autoComplete',
              'inputMode',
              'lang',
              'rel',
              'target',
              'method',
              'data-testid',
              'aria-live',
              'aria-current',
              'variant',
            ],
          },
        },
      ],
    },
  },
  {
    files: ['tests/**', '*.config.ts', 'scripts/**'],
    rules: { 'no-restricted-globals': 'off' },
  },
  prettier,
);
