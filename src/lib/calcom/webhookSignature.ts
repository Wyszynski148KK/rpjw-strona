import { createHmac } from 'node:crypto'

import { secretsMatch } from '@/lib/security/secretsMatch'

export const calcomSignatureHeader = 'x-cal-signature-256'

const unsignedPlaceholder = 'no-secret-provided'

export function signCalcomPayload(rawBody: string, secret: string): string {
  return createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex')
}

export function verifyCalcomSignature(
  rawBody: string,
  signature: string | null | undefined,
  secret: string | null | undefined,
): boolean {
  if (!secret || !signature) return false
  const normalized = signature
    .trim()
    .toLowerCase()
    .replace(/^sha256=/, '')
  if (!normalized || normalized === unsignedPlaceholder) return false
  return secretsMatch(normalized, signCalcomPayload(rawBody, secret))
}
