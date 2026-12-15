// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

// ---- Arquitectura cebolla: las capas solo pueden depender hacia adentro ----
const restringir = (patterns, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: patterns, message }] }],
});
const HACIA = (capa) => [`@${capa}/*`, `**/${capa}`, `**/${capa}/**`];

const capas = [
  {
    files: ['src/app/domain/**/*.ts'],
    rules: restringir(
      [
        '@angular/*',
        'rxjs',
        'rxjs/*',
        ...HACIA('application'),
        ...HACIA('infrastructure'),
        ...HACIA('presentation'),
      ],
      'domain es TypeScript puro: no puede importar Angular, RxJS ni otras capas.',
    ),
  },
  {
    files: ['src/app/application/**/*.ts'],
    rules: restringir(
      ['@angular/common/http', ...HACIA('infrastructure'), ...HACIA('presentation')],
      'application solo depende de domain.',
    ),
  },
  {
    files: ['src/app/infrastructure/**/*.ts'],
    rules: restringir(HACIA('presentation'), 'infrastructure no puede importar presentation.'),
  },
  {
    files: ['src/app/presentation/**/*.ts'],
    rules: restringir(
      ['@angular/common/http', ...HACIA('infrastructure')],
      'presentation solo usa casos de uso o stores (application); nunca HttpClient ni infrastructure.',
    ),
  },
];

module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },
  ...capas,
);
