import { readFileSync, readdirSync } from 'node:fs'

import { decodeAnnotation, formatSummary, summarizeOutput } from '../../scripts/ci-local/report'
import { ciSteps, groupSteps, selectSteps } from '../../scripts/ci-local/steps'

const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
const packageScripts = (
  JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> }
).scripts

function normalizeCommand(command: string): string {
  return command
    .replace(/^run:\s*/, '')
    .replace(/ > .*$/, '')
    .replace(' --with-deps', '')
    .trim()
}

function workflowCommands(): string[] {
  return workflow
    .split('\n')
    .map((line) => line.trim().replace(/^- /, ''))
    .filter((line) => /^(run: )?(pnpm|bash) /.test(line))
    .map(normalizeCommand)
    .filter((command) => command !== 'pnpm start')
}

const unique = (values: string[]) => [...new Set(values)].sort()

describe('pnpm ci:local', () => {
  it('uruchamia dokładnie te same polecenia co workflow CI', () => {
    const installCommand = 'pnpm install --frozen-lockfile'
    const withoutInstall = (commands: string[]) =>
      commands.filter((command) => command !== installCommand)
    expect(withoutInstall(ciSteps.map(({ command }) => command))).toEqual(
      withoutInstall(workflowCommands()),
    )
    expect(workflowCommands()).toContain(installCommand)
  })

  it('obejmuje każdą konfigurację Playwright z katalogu projektu', () => {
    const configs = readdirSync('.').filter((file) => /^playwright\..*config\.ts$/.test(file))
    const usedConfigs = ciSteps
      .map(({ command }) => command.match(/^pnpm (test:e2e[\w:-]*)/)?.[1])
      .filter((script) => script !== undefined)
      .map((script) => packageScripts[script]?.match(/-c (\S+)/)?.[1] ?? 'playwright.config.ts')
    expect(unique(usedConfigs)).toEqual(unique(configs))
  })

  it('wybrana część pociąga za sobą tylko wymagane kroki', () => {
    expect(selectSteps(['e2e-forms']).map(({ id }) => id)).toEqual([
      'install',
      'build',
      'browsers',
      'e2e-forms',
    ])
    expect(() => selectSteps(['nieznana'])).toThrow('Nieznana część')
  })

  it('równolegle idą tylko kroki bez wspólnego serwera i portów', () => {
    const parallelGroups = groupSteps(ciSteps).filter((group) => group.length > 1)
    expect(parallelGroups.map((group) => group.map(({ id }) => id))).toEqual([
      ['lint', 'typecheck', 'unit', 'integration', 'caddy'],
    ])
  })

  it('kilka workerów dostają tylko zestawy z fullyParallel w konfiguracji', () => {
    for (const { command, hasParallelTests } of ciSteps) {
      const script = command.match(/^pnpm (test:e2e:[\w-]+)$/)?.[1]
      if (!script) continue
      const config = packageScripts[script]?.match(/-c (\S+)/)?.[1] ?? ''
      const isFullyParallel = readFileSync(config, 'utf8').includes('fullyParallel: true')
      expect(Boolean(hasParallelTests), script).toBe(isFullyParallel)
    }
  })

  it('odczytuje wynik Playwright i oznacza testy niestabilne', () => {
    const line =
      '::notice title=🎭 Playwright Run Summary::  1 flaky%0A    [mobile] › a.spec.ts%0A  2 skipped%0A  30 passed (1.2m)'
    expect(summarizeOutput(decodeAnnotation(line))).toEqual({
      flaky: 1,
      details: '1 flaky, 2 skipped, 30 passed',
    })
  })

  it('podsumowanie wskazuje części, które nie przeszły', () => {
    const base = { seconds: 61, flaky: 0, details: '' }
    const summary = formatSummary([
      { ...base, id: 'lint', name: 'Lint', status: 'passed' },
      { ...base, id: 'e2e', name: 'Testy e2e', status: 'failed' },
    ])
    expect(summary).toContain('1:01  Lint [lint]')
    expect(summary).toContain('CI LOKALNE: CZERWONE – e2e')
  })
})
