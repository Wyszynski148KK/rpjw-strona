import { getPayload } from 'payload'

import type { Payload } from 'payload'

let instance: Promise<Payload> | null = null

export function getTestPayload(): Promise<Payload> {
  if (!instance) {
    instance = import('@payload-config').then(({ default: config }) => getPayload({ config }))
  }
  return instance
}
