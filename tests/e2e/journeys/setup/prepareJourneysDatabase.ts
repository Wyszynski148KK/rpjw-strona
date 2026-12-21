import { execSync } from 'node:child_process'

import { journeysE2eEnv } from './journeysDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_JOURNEYS_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...journeysE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareJourneysDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/journeys/setup/resetJourneysDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm seed:old-posts')
  run('pnpm payload run tests/e2e/journeys/setup/seedHeroPortrait.ts')
  process.env[preparedFlag] = '1'
}
