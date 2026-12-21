import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

const serverOnlyStub = fileURLToPath(new URL('./tests/stubs/serverOnly.ts', import.meta.url))

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  resolve: { alias: { 'server-only': serverOnlyStub } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/deploy/**/*.test.ts', 'tests/ci/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'tests/e2e'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
