export type StepStatus = 'passed' | 'failed' | 'skipped'

export type StepResult = {
  id: string
  name: string
  status: StepStatus
  seconds: number
  flaky: number
  details: string
}

const statusLabels: Record<StepStatus, string> = {
  passed: 'OK',
  failed: 'BŁĄD',
  skipped: 'POMINIĘTE',
}

export function decodeAnnotation(line: string): string {
  if (!line.startsWith('::')) return line
  return line.replaceAll('%0D', '').replaceAll('%0A', '\n').replaceAll('%25', '%')
}

function lastCount(output: string, label: string): number {
  const matches = [
    ...output.matchAll(new RegExp(`^\\s*(?:::notice.*::)?\\s*(\\d+) ${label}\\b`, 'gm')),
  ]
  return Number(matches.at(-1)?.[1] ?? 0)
}

export function summarizeOutput(output: string): Pick<StepResult, 'flaky' | 'details'> {
  const vitest = output.match(/^\s*Tests\s+(.+)$/m)?.[1]
  if (vitest) return { flaky: 0, details: vitest.trim() }
  const counts = ['failed', 'flaky', 'did not run', 'skipped', 'passed']
    .map((label) => ({ label, count: lastCount(output, label) }))
    .filter(({ count }) => count > 0)
  return {
    flaky: counts.find(({ label }) => label === 'flaky')?.count ?? 0,
    details: counts.map(({ label, count }) => `${count} ${label}`).join(', '),
  }
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(Math.round(seconds) % 60).padStart(2, '0')}`
}

export function formatSummary(results: StepResult[]): string {
  const rows = results.map(({ id, name, status, seconds, details }) =>
    [
      statusLabels[status].padEnd(10),
      formatDuration(Math.round(seconds)).padStart(6),
      `  ${name} [${id}]`,
      details && ` – ${details}`,
    ].join(''),
  )
  const failed = results.filter(({ status }) => status !== 'passed')
  const flaky = results.filter((result) => result.flaky > 0)
  const warning = flaky.length
    ? [`Niestabilne (przeszły dopiero po ponowieniu): ${flaky.map(({ id }) => id).join(', ')}`]
    : []
  const verdict = failed.length
    ? `CI LOKALNE: CZERWONE – ${failed.map(({ id }) => id).join(', ')}`
    : 'CI LOKALNE: ZIELONE'
  return ['', 'Podsumowanie ci:local', ...rows, '', ...warning, verdict].join('\n')
}
