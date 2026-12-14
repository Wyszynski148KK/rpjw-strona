type HeaderReader = Pick<Headers, 'get'>

export const unknownClientIp = 'unknown'

export function getClientIp(headers: HeaderReader): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  return headers.get('x-real-ip')?.trim() || unknownClientIp
}
