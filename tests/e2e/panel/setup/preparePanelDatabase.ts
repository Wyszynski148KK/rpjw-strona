import { execSync } from 'node:child_process'

import { panelE2eEnv } from './panelDatabase'
import { clearDataCacheDirs } from '../../helpers/dataCache'

const preparedFlag = 'E2E_PANEL_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...panelE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function preparePanelDatabase(): void {
  if (process.env[preparedFlag]) return
  clearDataCacheDirs()
  run('pnpm exec tsx tests/e2e/panel/setup/resetPanelDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm payload run tests/e2e/panel/setup/seedPanelData.ts')
  process.env[preparedFlag] = '1'
}
