import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'unit', include: ['src/**/*.spec.ts'] },
      },
      {
        test: {
          name: 'e2e',
          include: ['test/**/*.e2e-spec.ts'],
          // Every e2e file empties the same test database, so run them in turn.
          fileParallelism: false,
        },
      },
    ],
  },
});
