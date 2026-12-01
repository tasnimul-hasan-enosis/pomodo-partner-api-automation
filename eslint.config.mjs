import tseslint from 'typescript-eslint';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

/** Code standard: every function, class and method in src/, scripts/, tests helpers and k6 has JSDoc. */
const jsdocRules = {
  'jsdoc/require-jsdoc': [
    'error',
    {
      publicOnly: false,
      require: { FunctionDeclaration: true, MethodDefinition: true, ClassDeclaration: true, ArrowFunctionExpression: false },
      contexts: ['ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression'],
      checkConstructors: true,
      checkGetters: true,
    },
  ],
  'jsdoc/require-description': 'error',
  'jsdoc/require-param': ['error', { checkDestructured: false }],
  'jsdoc/require-param-description': 'error',
  'jsdoc/check-param-names': 'error',
  'jsdoc/require-returns': ['error', { checkGetters: false }],
  'jsdoc/require-returns-description': 'error',
};

export default tseslint.config(
  { ignores: ['node_modules/**', 'artifacts/**', 'postman/*.json', 'playwright-report/**', 'test-results/**'] },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'scripts/**/*.ts', 'tests/**/helpers/**/*.ts'],
    plugins: { jsdoc },
    rules: { ...jsdocRules, 'jsdoc/no-types': 'error' },
  },
  {
    files: ['k6/**/*.js'],
    plugins: { jsdoc },
    languageOptions: { globals: { ...globals.es2021, __ENV: 'readonly', __VU: 'readonly', __ITER: 'readonly' } },
    rules: { ...jsdocRules, 'jsdoc/require-param-type': 'error', 'jsdoc/require-returns-type': 'error' },
  },
  {
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
  {
    // These files read untyped JSON produced by k6 and Playwright, or return arbitrary API bodies.
    files: ['scripts/**/*.ts', 'src/api/PartnerApiClient.ts', 'src/reporting/bugReportReporter.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
  {
    // Playwright fixtures must destructure their dependencies even when they only enforce order.
    files: ['src/fixtures/index.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off', 'no-empty-pattern': 'off' },
  },
);
