import { getPayload } from 'payload'

import config from '@payload-config'

import type { Payload } from 'payload'

export function getPayloadClient(): Promise<Payload> {
  return getPayload({ config })
}
