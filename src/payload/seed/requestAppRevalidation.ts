import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'

import type { RevalidationTargets } from '@/payload/hooks/revalidatePage'
import type { Payload } from 'payload'

export type RevalidationResult = 'revalidated' | 'skipped' | 'failed'

const requestTimeoutMs = 15_000

export function getAppUrl(): string | null {
  const url = process.env.APP_INTERNAL_URL || process.env.NEXT_PUBLIC_SITE_URL
  return url ? url.replace(/\/+$/, '') : null
}

export async function requestAppRevalidation(
  logger: Pick<Payload['logger'], 'info' | 'warn'>,
  targets?: RevalidationTargets,
): Promise<RevalidationResult> {
  const appUrl = getAppUrl()
  const token = getRevalidateToken()
  if (!appUrl || !token) {
    logger.warn(
      'Seed: brak APP_INTERNAL_URL/NEXT_PUBLIC_SITE_URL albo PAYLOAD_SECRET – pamięć podręczna aplikacji nie została odświeżona',
    )
    return 'skipped'
  }

  const endpoint = `${appUrl}/api/revalidate`
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: targets
        ? { [revalidateTokenHeader]: token, 'Content-Type': 'application/json' }
        : { [revalidateTokenHeader]: token },
      ...(targets ? { body: JSON.stringify(targets) } : {}),
      signal: AbortSignal.timeout(requestTimeoutMs),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    logger.info(`Seed: odświeżono pamięć podręczną aplikacji (${endpoint})`)
    return 'revalidated'
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    logger.warn(
      `Seed: nie udało się odświeżyć pamięci podręcznej aplikacji (${endpoint}: ${reason}). Jeśli aplikacja działa, uruchom ją ponownie albo wywołaj POST /api/revalidate jako administrator.`,
    )
    return 'failed'
  }
}
