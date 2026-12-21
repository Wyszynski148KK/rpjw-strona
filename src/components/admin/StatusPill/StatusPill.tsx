import type { PillStatus } from './statuses'

export type StatusPillProps = { status: PillStatus }

export function StatusPill({ status }: StatusPillProps) {
  return <span className={`pill p-${status.tone}`}>{status.label}</span>
}
