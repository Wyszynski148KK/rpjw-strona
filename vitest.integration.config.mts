import { fileURLToPath } from 'node:url'

import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

const serverOnlyStub = fileURLToPath(new URL('./tests/stubs/serverOnly.ts', import.meta.url))

export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: { alias: { 'server-only': serverOnlyStub } },
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/integration/**/*.test.ts'],
    globalSetup: ['./tests/integration/globalSetup.ts'],
    setupFiles: ['./tests/integration/env.ts'],
    fileParallelism: false,
    pool: 'forks',
    testTimeout: 60_000,
    hookTimeout: 180_000,
  },
})
