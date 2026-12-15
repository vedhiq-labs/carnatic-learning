import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/',
      '_site/',
      'coverage/',
      'test-results/',
      'playwright-report/',
      'blob-report/',
      'design/screenshots/',
      'original-artifacts/',
      'private-content/',
    ],
  },
  js.configs.recommended,
  {
    // Code shipped to the browser.
    files: ['assets/**/*.js', 'modules/**/*.js', 'design/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    // Tooling, tests and configuration run by Node.
    files: ['scripts/**/*.{js,mjs}', 'tests/**/*.js', '*.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
  {
    // Playwright callbacks passed to page.evaluate() run inside the browser.
    files: ['tests/e2e/**/*.js', 'tests/e2e/support/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
];
