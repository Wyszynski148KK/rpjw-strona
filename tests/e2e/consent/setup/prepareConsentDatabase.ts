import { execSync } from 'node:child_process'

import { consentE2eEnv } from './consentDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_CONSENT_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...consentE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareConsentDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/consent/setup/resetConsentDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm payload run tests/e2e/consent/setup/seedConsentFixtures.ts')
  process.env[preparedFlag] = '1'
}
