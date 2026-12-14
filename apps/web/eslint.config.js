import base from '@trafiloop/config/eslint';
import next from 'eslint-config-next';
import globals from 'globals';

export default [
  ...base,
  ...next,
  { languageOptions: { globals: { ...globals.browser } } },
  // Plain JavaScript build helpers, outside the TypeScript project.
  { ignores: ['.next/**', 'next-env.d.ts', 'next.config.mjs', 'scripts/**'] },
];
