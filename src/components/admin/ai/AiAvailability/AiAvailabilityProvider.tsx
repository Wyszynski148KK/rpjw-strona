import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'
import { isAiEnabled } from '@/lib/ai/settings'

import type { Payload } from 'payload'
import type { ReactNode } from 'react'

export type AiAvailabilityProviderProps = {
  payload: Payload
  children: ReactNode
}

export async function AiAvailabilityProvider({ payload, children }: AiAvailabilityProviderProps) {
  const enabled = await isAiEnabled(payload)
  return <AiAvailabilityContextProvider enabled={enabled}>{children}</AiAvailabilityContextProvider>
}
