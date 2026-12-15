export type NoindexSignalSource = 'X-Robots-Tag' | 'meta robots'

export type NoindexSignal = {
  source: NoindexSignalSource
  value: string
}

export type RobotsDirectiveSources = {
  xRobotsTag: string[]
  metaRobots: string[]
}

const blockingDirectives = new Set(['noindex', 'none'])

export function hasNoindexDirective(value: string): boolean {
  return value
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .map((part) => part.replace(/^[a-z0-9_-]+\s*:\s*/, ''))
    .some((directive) => blockingDirectives.has(directive))
}

export function findNoindexSignals({
  xRobotsTag,
  metaRobots,
}: RobotsDirectiveSources): NoindexSignal[] {
  return [
    ...xRobotsTag
      .filter(hasNoindexDirective)
      .map((value): NoindexSignal => ({ source: 'X-Robots-Tag', value })),
    ...metaRobots
      .filter(hasNoindexDirective)
      .map((value): NoindexSignal => ({ source: 'meta robots', value })),
  ]
}
