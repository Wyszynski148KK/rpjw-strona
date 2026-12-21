import { readFileSync } from 'node:fs'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { logsDir, parallelWorkers, projectRoot, workspaceDir } from './config'
import { resolveBash, startCommand, stopAllCommands, stopCommand } from './processes'
import { formatSummary, summarizeOutput } from './report'
import {
  assertDockerAvailable,
  assertPortsAvailable,
  createDatabase,
  startServices,
  stopServices,
} from './services'
import { groupSteps, selectSteps } from './steps'
import { prepareWorkspace } from './workspace'

import type { CommandResult } from './processes'
import type { StepResult } from './report'
import type { CiStep } from './steps'

const healthUrl = 'http://localhost:3000/api/health'
const healthAttempts = 60

async function waitForApplication(): Promise<boolean> {
  for (let attempt = 0; attempt < healthAttempts; attempt += 1) {
    const isHealthy = await fetch(healthUrl).then(
      (response) => response.ok,
      () => false,
    )
    if (isHealthy) return true
    await sleep(2000)
  }
  return false
}

async function runSeoAudit(step: CiStep): Promise<CommandResult> {
  const env = step.env ?? {}
  const server = startCommand('pnpm start', env, `${step.id}-server`)
  try {
    if (!(await waitForApplication())) {
      return { exitCode: 1, output: 'Aplikacja do audytu SEO nie wystartowała' }
    }
    return await startCommand(step.command, env, step.id).result
  } finally {
    stopCommand(server.child)
    await server.result
  }
}

function resolveCommand({ action, command, hasParallelTests }: CiStep): string {
  if (action === 'caddyValidation') return command.replace(/^bash/, `"${resolveBash()}"`)
  return hasParallelTests ? `${command} --workers=${parallelWorkers}` : command
}

function runAction(step: CiStep): Promise<CommandResult> {
  if (step.createDatabase) createDatabase(step.createDatabase)
  if (step.action === 'seoAudit') return runSeoAudit(step)
  return startCommand(resolveCommand(step), step.env ?? {}, step.id).result
}

async function runStep(step: CiStep, finished: StepResult[]): Promise<StepResult> {
  const { id, name } = step
  const blocker = finished.find(
    (result) => step.needs?.includes(result.id) && result.status !== 'passed',
  )
  if (blocker) {
    const details = `wymaga: ${blocker.id}`
    return { id, name, status: 'skipped', seconds: 0, flaky: 0, details }
  }
  console.log(`\n=== ${name} [${id}]: ${step.command}`)
  const startedAt = Date.now()
  const { exitCode, output } = await runAction(step)
  return {
    id,
    name,
    status: exitCode === 0 ? 'passed' : 'failed',
    seconds: (Date.now() - startedAt) / 1000,
    ...summarizeOutput(output),
  }
}

function warnAboutNodeVersion() {
  const expected = readFileSync(path.join(projectRoot, '.nvmrc'), 'utf8').trim()
  if (process.versions.node.split('.')[0] === expected.split('.')[0]) return
  console.warn(`Uwaga: CI używa Node ${expected}, lokalnie działa Node ${process.versions.node}.`)
}

function cleanUp() {
  stopAllCommands()
  stopServices()
}

async function main() {
  const { values } = parseArgs({ options: { only: { type: 'string', default: '' } } })
  const steps = selectSteps(values.only.split(',').filter(Boolean))
  warnAboutNodeVersion()
  assertDockerAvailable()
  stopServices()
  await assertPortsAvailable()
  console.log(`Czysta kopia repozytorium: ${workspaceDir} (plików: ${prepareWorkspace()})`)
  const results: StepResult[] = []
  try {
    await startServices()
    for (const group of groupSteps(steps)) {
      results.push(...(await Promise.all(group.map((step) => runStep(step, results)))))
    }
  } finally {
    cleanUp()
  }
  console.log(formatSummary(results))
  console.log(`Logi: ${logsDir}\nRaporty Playwright: ${workspaceDir}`)
  if (results.some(({ status }) => status !== 'passed')) process.exitCode = 1
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    cleanUp()
    process.exit(130)
  })
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
