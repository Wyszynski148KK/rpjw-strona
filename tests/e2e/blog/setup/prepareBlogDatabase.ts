import { execSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { rmSync } from 'node:fs'
import path from 'node:path'

import { blogE2eEnv } from './blogDatabase'

const preparedFlag = 'E2E_BLOG_DATABASE_PREPARED'

const seedAdminPassword = randomBytes(24).toString('base64url')

function run(command: string) {
  execSync(command, {
    stdio: 'inherit',
    env: {
      ...blogE2eEnv(),
      NODE_ENV: 'production',
      SEED_ADMIN_PASSWORD: seedAdminPassword,
    } as NodeJS.ProcessEnv,
  })
}

export function prepareBlogDatabase(): void {
  if (process.env[preparedFlag]) return
  rmSync(path.join(process.cwd(), '.next', 'cache', 'fetch-cache'), {
    recursive: true,
    force: true,
  })
  run('pnpm exec tsx tests/e2e/blog/setup/resetBlogDatabase.ts')
  run('pnpm payload migrate')
  run('pnpm seed')
  run('pnpm seed:old-posts')
  run('pnpm payload run tests/e2e/blog/setup/seedBlogFixtures.ts')
  process.env[preparedFlag] = '1'
}
