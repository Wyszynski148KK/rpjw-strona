import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'
import jsxA11y from 'eslint-plugin-jsx-a11y'

const eslintConfig = [
  {
    ignores: [
      '.next/',
      'node_modules/',
      '_design/',
      'coverage/',
      'playwright-report/',
      'playwright-report-seed/',
      'playwright-report-consent/',
      'playwright-report-reviews/',
      'playwright-report-ai/',
      'playwright-report-panel/',
      'playwright-report-seo/',
      'playwright-report-coming-soon/',
      'playwright-report-journeys/',
      '.lighthouseci/',
      'lighthouse-report/',
      'test-results/',
      'next-env.d.ts',
      'src/types/payload-types.ts',
      'src/payload/migrations/',
      'src/app/(payload)/',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'jsx-a11y/no-noninteractive-tabindex': ['error', { tags: [], roles: ['tabpanel', 'region'] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'type'],
          pathGroups: [
            { pattern: '@payload-config', group: 'internal', position: 'before' },
            { pattern: '@/**', group: 'internal' },
          ],
          pathGroupsExcludedImportTypes: ['builtin', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-duplicates': 'error',
    },
  },
  prettier,
]

export default eslintConfig
