import type { DraftStreamEvent } from '@/lib/ai/streamEvents'

const encoder = new TextEncoder()

export function encodeEvent(event: DraftStreamEvent): Uint8Array {
  return encoder.encode(`${JSON.stringify(event)}\n`)
}
