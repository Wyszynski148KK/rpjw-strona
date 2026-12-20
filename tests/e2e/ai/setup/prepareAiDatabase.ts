import { execSync } from 'node:child_process'

import { aiE2eEnv } from './aiDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_AI_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...aiE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareAiDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/ai/setup/resetAiDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  process.env[preparedFlag] = '1'
}
