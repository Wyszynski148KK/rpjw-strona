import { getPayloadClient } from '@/lib/payload/getPayloadClient'

import type { Inquiry } from '@/types/payload-types'

export type NewInquiry = Pick<Inquiry, 'name' | 'email' | 'message' | 'source' | 'consentText'> & {
  phone?: string | null
  topic?: string | null
}

export async function createInquiry(inquiry: NewInquiry, now: Date = new Date()): Promise<Inquiry> {
  const payload = await getPayloadClient()
  return payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: { ...inquiry, consentAt: now.toISOString(), status: 'new' },
  })
}
