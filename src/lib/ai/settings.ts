import { aiMonthlyTokenDefaultLimit, aiSamplesDefaultLimit } from '@/config/ai'

import type { Payload } from 'payload'

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

export function isAiMock(): boolean {
  return process.env.AI_MOCK === 'true'
}

export function isAiConfigured(): boolean {
  if (process.env.AI_ENABLED !== 'true') return false
  return isAiMock() || Boolean(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_MODEL)
}

export async function isAiEnabled(payload: Payload): Promise<boolean> {
  if (!isAiConfigured()) return false
  const { aiEnabled } = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: true,
    select: { aiEnabled: true },
  })
  return aiEnabled === true
}

export function getMonthlyTokenLimit(): number {
  return positiveInteger(process.env.AI_MONTHLY_TOKEN_LIMIT, aiMonthlyTokenDefaultLimit)
}

export function getSamplesLimit(): number {
  return positiveInteger(process.env.AI_STYLE_SAMPLES_LIMIT, aiSamplesDefaultLimit)
}
