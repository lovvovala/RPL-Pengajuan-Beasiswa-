const globals = require('globals');
const { builtinRules } = require('eslint/use-at-your-own-risk');

// Menggunakan aturan recommended bawaan ESLint agar konfigurasi tetap ringan tanpa plugin eksternal.
const recommendedRules = Object.fromEntries(
  Array.from(builtinRules.entries())
    .filter(([, rule]) => rule.meta && rule.meta.docs && rule.meta.docs.recommended)
    .map(([name]) => [name, 'error'])
);

module.exports = [
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      ...recommendedRules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      ...recommendedRules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['public/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      ...recommendedRules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
