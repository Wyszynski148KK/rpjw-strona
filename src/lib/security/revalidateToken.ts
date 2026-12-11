import { createHmac } from 'node:crypto'

export const revalidateTokenHeader = 'x-revalidate-token'

export function getRevalidateToken(secret = process.env.PAYLOAD_SECRET): string | null {
  if (!secret) return null
  return createHmac('sha256', secret).update('revalidate-all-content').digest('hex')
}
