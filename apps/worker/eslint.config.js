import base from '@trafiloop/config/eslint';

export default [
  ...base,
  {
    rules: {
      // Nest needs real (not type-only) imports for constructor injection.
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },
];
