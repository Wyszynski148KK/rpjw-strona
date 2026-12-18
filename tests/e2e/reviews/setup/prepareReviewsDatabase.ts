import { execSync } from 'node:child_process'

import { reviewsE2eEnv } from './reviewsDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_REVIEWS_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...reviewsE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareReviewsDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/reviews/setup/resetReviewsDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm seed:reviews')
  process.env[preparedFlag] = '1'
}
