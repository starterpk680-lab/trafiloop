import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.join(import.meta.dirname, 'src'),
      'server-only': path.join(import.meta.dirname, 'src/test/server-only.ts'),
    },
  },
  // The test files share one database, and some notify every Super Admin while
  // another file removes its test admins, so files run one at a time.
  test: { include: ['src/**/*.test.ts'], environment: 'node', fileParallelism: false },
});
