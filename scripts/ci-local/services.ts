import { execFileSync } from 'node:child_process'
import { connect } from 'node:net'
import { setTimeout as sleep } from 'node:timers/promises'

import {
  applicationPorts,
  mailpitHttpPort,
  mailpitHttpUrl,
  mailpitSmtpPort,
  postgresPort,
  serviceHost,
} from './config'

const postgresContainer = 'rpjw-ci-local-postgres'
const mailpitContainer = 'rpjw-ci-local-mailpit'
const readinessAttempts = 60

function docker(...args: string[]): string {
  return execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function succeeds(check: () => unknown): boolean {
  try {
    check()
    return true
  } catch {
    return false
  }
}

function accepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port })
    const finish = (isOpen: boolean) => {
      socket.destroy()
      resolve(isOpen)
    }
    socket.setTimeout(1000, () => finish(false))
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
  })
}

async function isPortBusy(port: number): Promise<boolean> {
  return (await accepts('127.0.0.1', port)) || (await accepts('::1', port))
}

async function waitUntil(label: string, isReady: () => boolean | Promise<boolean>) {
  for (let attempt = 0; attempt < readinessAttempts; attempt += 1) {
    if (await isReady()) return
    await sleep(1000)
  }
  throw new Error(`${label} nie odpowiada`)
}

export function stopServices(): void {
  succeeds(() => docker('rm', '-f', '-v', postgresContainer, mailpitContainer))
}

export async function assertPortsAvailable(): Promise<void> {
  const ports = [...applicationPorts, postgresPort, mailpitSmtpPort, mailpitHttpPort]
  const busy: number[] = []
  for (const port of ports) if (await isPortBusy(port)) busy.push(port)
  if (busy.length === 0) return
  throw new Error(
    `Zajęte porty: ${busy.join(', ')}. Zatrzymaj pnpm dev lub inny program i uruchom ponownie.`,
  )
}

export async function startServices(): Promise<void> {
  docker(
    'run',
    '-d',
    '--name',
    postgresContainer,
    '-e',
    'POSTGRES_PASSWORD=postgres',
    '-e',
    'POSTGRES_DB=rpjw_ci',
    '-p',
    `${serviceHost}:${postgresPort}:5432`,
    'postgres:16-alpine',
  )
  docker(
    'run',
    '-d',
    '--name',
    mailpitContainer,
    '-p',
    `${serviceHost}:${mailpitSmtpPort}:1025`,
    '-p',
    `${serviceHost}:${mailpitHttpPort}:8025`,
    'axllent/mailpit:latest',
  )
  await waitUntil('PostgreSQL', () =>
    succeeds(() =>
      docker('exec', postgresContainer, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres'),
    ),
  )
  await waitUntil('Mailpit', () =>
    fetch(`${mailpitHttpUrl}/readyz`).then(
      (response) => response.ok,
      () => false,
    ),
  )
}

export function assertDockerAvailable(): void {
  if (succeeds(() => docker('version', '--format', '{{.Server.Version}}'))) return
  throw new Error('Docker nie działa. Uruchom Docker Desktop i powtórz.')
}

export function createDatabase(name: string): void {
  docker('exec', postgresContainer, 'psql', '-U', 'postgres', '-c', `CREATE DATABASE ${name}`)
}
