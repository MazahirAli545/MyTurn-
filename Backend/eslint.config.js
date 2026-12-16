// ESLint 9 flat config. Uses the installed @typescript-eslint plugin/parser
// (no new dependency). Honors the underscore-prefix convention for intentionally
// unused parameters, matching tsconfig's noUnusedParameters behavior.
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');

module.exports = [
  { ignores: ['dist/**', 'node_modules/**', 'prisma/**', 'eslint.config.js'] },
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { sourceType: 'module', ecmaVersion: 2022 },
    },
    plugins: { '@typescript-eslint': tsPlugin },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      'prefer-const': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Empty NestJS lifecycle hooks carry an explanatory comment by design.
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
];
