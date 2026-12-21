import { databaseUrl, mailpitHttpUrl, mailpitSmtpPort, serviceHost } from './config'

export type StepAction = 'command' | 'caddyValidation' | 'seoAudit'

export type CiStep = {
  id: string
  name: string
  command: string
  action?: StepAction
  createDatabase?: string
  env?: Record<string, string>
  needs?: string[]
  runsInParallel?: boolean
  hasParallelTests?: boolean
}

const mailpitEnv = {
  E2E_MAILPIT_URL: mailpitHttpUrl,
  E2E_MAILPIT_SMTP_HOST: serviceHost,
  E2E_MAILPIT_SMTP_PORT: String(mailpitSmtpPort),
}

const commonEnv = {
  CI: 'true',
  NEXT_TELEMETRY_DISABLED: '1',
}

const qualityEnv = {
  ...commonEnv,
  TEST_DATABASE_URL: databaseUrl('rpjw_test'),
}

const e2eEnv = {
  ...commonEnv,
  DATABASE_URL: databaseUrl('rpjw_ci'),
  PAYLOAD_SECRET: 'sekret-tylko-dla-ci-nieuzywany-nigdzie-indziej',
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  NEXT_PUBLIC_SITE_ENV: 'production',
  E2E_SERVER: 'build',
}

const installStep: CiStep = {
  id: 'install',
  name: 'Instalacja zależności',
  command: 'pnpm install --frozen-lockfile',
  env: commonEnv,
}

const qualitySteps: CiStep[] = [
  { id: 'lint', name: 'Lint', command: 'pnpm lint' },
  { id: 'typecheck', name: 'Typy', command: 'pnpm typecheck' },
  { id: 'unit', name: 'Testy jednostkowe', command: 'pnpm test' },
  { id: 'integration', name: 'Testy integracyjne', command: 'pnpm test:integration' },
].map((step) => ({ ...step, env: qualityEnv, needs: ['install'], runsInParallel: true }))

const caddyStep: CiStep = {
  id: 'caddy',
  name: 'Caddyfile (COMING_SOON i OLD_DOMAIN)',
  command: 'bash tools/caddy/validate.sh',
  action: 'caddyValidation',
  runsInParallel: true,
  env: commonEnv,
}

function isolatedE2eStep(suite: string, name: string, env: Record<string, string> = {}): CiStep {
  const variable = `E2E_${suite.toUpperCase()}_DATABASE_URL`
  return {
    id: `e2e-${suite}`,
    name,
    command: `pnpm test:e2e:${suite}`,
    env: { ...env, [variable]: databaseUrl(`rpjw_ci_e2e_${suite}`) },
    needs: ['build', 'browsers'],
  }
}

const applicationSteps: CiStep[] = [
  { id: 'build', name: 'Build', command: 'pnpm build', needs: ['install'] },
  { id: 'migrate', name: 'Migracje bazy', command: 'pnpm migrate', needs: ['install'] },
  {
    id: 'browsers',
    name: 'Instalacja przeglądarek Playwright',
    command: 'pnpm exec playwright install chromium webkit firefox',
    needs: ['install'],
  },
  {
    id: 'e2e-seed',
    name: 'E2E pierwszego seeda',
    command: 'pnpm test:e2e:seed',
    env: { E2E_SEED_DATABASE_URL: databaseUrl('rpjw_ci') },
    needs: ['build', 'migrate', 'browsers'],
  },
  { id: 'seed', name: 'Dane startowe (seed)', command: 'pnpm seed', needs: ['migrate'] },
  {
    id: 'e2e',
    name: 'Testy e2e strony',
    command: 'pnpm test:e2e',
    hasParallelTests: true,
    needs: ['build', 'seed', 'browsers'],
  },
  {
    ...isolatedE2eStep('blog', 'E2E bloga'),
    createDatabase: 'rpjw_ci_e2e_blog',
    hasParallelTests: true,
  },
  { ...isolatedE2eStep('forms', 'E2E formularzy', mailpitEnv), hasParallelTests: true },
  { ...isolatedE2eStep('consent', 'E2E zgód na cookies'), hasParallelTests: true },
  isolatedE2eStep('reviews', 'E2E opinii Google'),
  isolatedE2eStep('ai', 'E2E asystenta AI w panelu'),
  isolatedE2eStep('panel', 'E2E panelu administracyjnego', mailpitEnv),
  isolatedE2eStep('seo', 'E2E SEO'),
  { ...isolatedE2eStep('journeys', 'E2E ścieżek klienta'), hasParallelTests: true },
  {
    id: 'lighthouse',
    name: 'Lighthouse (budżety jakości)',
    command: 'pnpm lighthouse',
    env: {
      DATABASE_URL: databaseUrl('rpjw_ci_e2e_journeys'),
      APP_INTERNAL_URL: 'http://localhost:3600',
    },
    needs: ['build', 'e2e-journeys'],
  },
  {
    id: 'e2e-coming-soon',
    name: 'E2E strony „w przygotowaniu”',
    command: 'pnpm test:e2e:coming-soon',
    hasParallelTests: true,
    needs: ['browsers'],
  },
  {
    id: 'seo-audit',
    name: 'Audyt SEO zbudowanej aplikacji',
    command: 'pnpm seo:audit',
    action: 'seoAudit',
    env: {
      DATABASE_URL: databaseUrl('rpjw_ci_e2e_seo'),
      SEO_AUDIT_BASE_URL: 'http://localhost:3000',
    },
    needs: ['build', 'e2e-seo'],
  },
  {
    id: 'build-staging',
    name: 'Build stagingu',
    command: 'pnpm build',
    env: { NEXT_PUBLIC_SITE_ENV: 'staging' },
    needs: ['install'],
  },
  {
    id: 'e2e-staging',
    name: 'E2E SEO stagingu',
    command: 'pnpm test:e2e seo.spec.ts --project=desktop-chrome --project=webkit-desktop',
    env: { NEXT_PUBLIC_SITE_ENV: 'staging' },
    needs: ['build-staging', 'seed', 'browsers'],
  },
]

const e2eSteps = applicationSteps.map((step) => ({
  ...step,
  env: { ...e2eEnv, ...step.env },
}))

export const ciSteps: CiStep[] = [installStep, ...qualitySteps, caddyStep, ...e2eSteps]

export function selectSteps(onlyIds: string[]): CiStep[] {
  if (onlyIds.length === 0) return ciSteps
  const selected = new Set<string>()
  const include = (id: string) => {
    const step = ciSteps.find((candidate) => candidate.id === id)
    if (!step) {
      throw new Error(`Nieznana część „${id}”. Dostępne: ${ciSteps.map((s) => s.id).join(', ')}`)
    }
    selected.add(id)
    step.needs?.forEach(include)
  }
  onlyIds.forEach(include)
  return ciSteps.filter(({ id }) => selected.has(id))
}

export function groupSteps(steps: CiStep[]): CiStep[][] {
  return steps.reduce<CiStep[][]>((groups, step) => {
    const previous = groups.at(-1)
    if (step.runsInParallel && previous?.every(({ runsInParallel }) => runsInParallel)) {
      previous.push(step)
      return groups
    }
    return [...groups, [step]]
  }, [])
}
