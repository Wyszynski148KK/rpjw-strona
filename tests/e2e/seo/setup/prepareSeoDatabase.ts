import { execSync } from 'node:child_process'

import { seoE2eEnv } from './seoDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_SEO_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...seoE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareSeoDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/seo/setup/resetSeoDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm seed:old-posts')
  process.env[preparedFlag] = '1'
}
