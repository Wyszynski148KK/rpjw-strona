const stylelintConfig = {
  extends: ['stylelint-config-standard'],
  plugins: ['./tools/stylelint/no-comments.mjs'],
  ignoreFiles: ['.next/**', 'node_modules/**', '_design/**', 'coverage/**'],
  rules: {
    'rpjw/no-comments': true,
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Klasy w CSS Modules zapisuj w camelCase (np. heroTitle)' },
    ],
    'custom-property-pattern': null,
    'value-keyword-case': [
      'lower',
      { camelCaseSvgKeywords: true, ignoreProperties: ['/^--font/'] },
    ],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
  },
}

export default stylelintConfig
