import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'

import { formsE2eEnv } from './formsDatabase'

const preparedFlag = 'E2E_FORMS_DATABASE_PREPARED'

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...formsE2eEnv(), NODE_ENV: 'production' } as NodeJS.ProcessEnv,
  })
}

export function prepareFormsDatabase(): void {
  if (process.env[preparedFlag]) return
  rmSync(path.join(process.cwd(), '.next', 'cache', 'fetch-cache'), {
    recursive: true,
    force: true,
  })
  run('pnpm exec tsx tests/e2e/forms/setup/resetFormsDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  process.env[preparedFlag] = '1'
}
