import { defineConfig } from 'vitest/config';

// A Lambdák tesztjei (npm run test:server) – Node-környezetben, AWS nélkül (hamisítványokkal).
export default defineConfig({
  test: { root: 'server', environment: 'node', include: ['test/**/*.test.ts'] },
});
