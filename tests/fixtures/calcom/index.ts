import { readFileSync } from 'node:fs'
import path from 'node:path'

export const calcomFixtureNames = [
  'booking-created-online',
  'booking-paid-online',
  'booking-cancelled-online',
  'booking-created-office',
  'booking-rescheduled-office',
  'booking-requested-client',
  'booking-rejected-client',
  'booking-requested-external',
  'booking-created-external',
  'ping',
] as const

export type CalcomFixtureName = (typeof calcomFixtureNames)[number]

export function readCalcomFixture(name: CalcomFixtureName): string {
  return readFileSync(path.join(import.meta.dirname, `${name}.json`), 'utf8')
}

export function loadCalcomFixture(name: CalcomFixtureName): unknown {
  return JSON.parse(readCalcomFixture(name))
}
