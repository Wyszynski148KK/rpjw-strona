import { execFileSync } from 'node:child_process'
import { request } from 'node:https'
import path from 'node:path'

export const caddyImage = 'caddy:2-alpine'
export const testDomain = 'localhost'
export const comingSoonPort = 18443
export const appModePort = 18444
export const upstreamBody = 'Aplikacja produkcyjna (atrapa)'

const namePrefix = 'rpjw-coming-soon-e2e'
const networkName = `${namePrefix}-net`
const upstreamName = `${namePrefix}-app-prod`
const deployDir = path.resolve(process.cwd(), 'deploy')

type CaddyInstance = { name: string; port: number; comingSoon: boolean }

const instances: CaddyInstance[] = [
  { name: `${namePrefix}-on`, port: comingSoonPort, comingSoon: true },
  { name: `${namePrefix}-off`, port: appModePort, comingSoon: false },
]

function docker(args: string[]): string {
  return execFileSync('docker', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
}

function dockerQuiet(args: string[]) {
  try {
    docker(args)
  } catch {
    return
  }
}

export function assertDockerAvailable() {
  try {
    docker(['version', '--format', '{{.Server.Version}}'])
  } catch {
    throw new Error(
      'Test strony „w przygotowaniu” wymaga działającego Dockera (Caddy w kontenerze). Uruchom Docker Desktop i powtórz.',
    )
  }
}

function bindMount(source: string, target: string) {
  return ['--mount', `type=bind,source=${source},target=${target},readonly`]
}

function caddyEnv(comingSoon: boolean, authHash: string): string[] {
  const env: Record<string, string> = {
    DOMAIN: testDomain,
    OLD_DOMAIN: `old.${testDomain}`,
    ACME_EMAIL: 'e2e@example.com',
    STAGING_AUTH_USER: 'e2e',
    STAGING_AUTH_HASH: authHash,
    COMING_SOON: String(comingSoon),
  }
  return Object.entries(env).flatMap(([key, value]) => ['-e', `${key}=${value}`])
}

export type RawResponse = {
  status: number
  headers: Record<string, string | string[] | undefined>
  body: string
}

export type RawRequestOptions = {
  port: number
  host?: string
  path?: string
  method?: string
}

export function rawRequest({
  port,
  host = testDomain,
  path: requestPath = '/',
  method = 'GET',
}: RawRequestOptions): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const req = request(
      {
        host: '127.0.0.1',
        port,
        path: requestPath,
        method,
        servername: testDomain,
        headers: { host },
        rejectUnauthorized: false,
        timeout: 5000,
      },
      (res) => {
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('end', () =>
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          }),
        )
      },
    )
    req.on('error', reject)
    req.on('timeout', () =>
      req.destroy(new Error(`Przekroczony czas odpowiedzi ${host}${requestPath}`)),
    )
    req.end()
  })
}

async function isReady(port: number): Promise<boolean> {
  try {
    return (await rawRequest({ port })).status === 200
  } catch {
    return false
  }
}

async function waitForReady(instance: CaddyInstance, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await isReady(instance.port)) return
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  const logs = docker(['logs', '--tail', '40', instance.name])
  throw new Error(`Caddy ${instance.name} nie odpowiada na porcie ${instance.port}.\n${logs}`)
}

export function stopCaddyStack() {
  for (const name of [...instances.map((instance) => instance.name), upstreamName]) {
    dockerQuiet(['rm', '-f', name])
  }
  dockerQuiet(['network', 'rm', networkName])
}

export async function startCaddyStack() {
  assertDockerAvailable()
  stopCaddyStack()

  const authHash = docker([
    'run',
    '--rm',
    caddyImage,
    'caddy',
    'hash-password',
    '--plaintext',
    'e2e-tylko-test',
  ])
  docker(['network', 'create', networkName])
  docker([
    'run',
    '-d',
    '--name',
    upstreamName,
    '--network',
    networkName,
    '--network-alias',
    'app-prod',
    caddyImage,
    'caddy',
    'respond',
    '--listen',
    ':3000',
    '--body',
    upstreamBody,
  ])

  for (const instance of instances) {
    docker([
      'run',
      '-d',
      '--name',
      instance.name,
      '--network',
      networkName,
      '-p',
      `127.0.0.1:${instance.port}:443`,
      ...caddyEnv(instance.comingSoon, authHash),
      ...bindMount(path.join(deployDir, 'Caddyfile'), '/etc/caddy/Caddyfile'),
      ...bindMount(path.join(deployDir, 'coming-soon'), '/srv/coming-soon'),
      caddyImage,
    ])
  }

  await Promise.all(instances.map((instance) => waitForReady(instance)))
}
