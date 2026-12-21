import { availableParallelism, tmpdir } from 'node:os'
import path from 'node:path'

export const projectRoot = path.resolve(import.meta.dirname, '..', '..')
export const ciRoot = path.join(tmpdir(), 'rpjw-ci-local')
export const workspaceDir = path.join(ciRoot, 'repo')
export const logsDir = path.join(ciRoot, 'logs')

export const serviceHost = '127.0.0.1'
export const postgresPort = 55432
export const mailpitSmtpPort = 11025
export const mailpitHttpPort = 18025
export const mailpitHttpUrl = `http://${serviceHost}:${mailpitHttpPort}`
export const applicationPorts = [3000, 3100, 3200, 3300, 3400, 3500, 3600, 18443, 18444]

export const parallelWorkers = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 3)))

export const databaseUrl = (name: string) =>
  `postgres://postgres:postgres@${serviceHost}:${postgresPort}/${name}`
