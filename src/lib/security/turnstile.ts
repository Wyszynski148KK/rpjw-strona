export const turnstileVerifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export type TurnstileKeys = {
  siteKey: string
  secretKey: string
}

type Env = Record<string, string | undefined>

export function getTurnstileKeys(env: Env = process.env): TurnstileKeys | null {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim()
  const secretKey = env.TURNSTILE_SECRET_KEY?.trim()
  if (!siteKey || !secretKey) return null
  return { siteKey, secretKey }
}

export function getTurnstileSiteKey(env: Env = process.env): string | null {
  return getTurnstileKeys(env)?.siteKey ?? null
}

export type VerifyTurnstileOptions = {
  secretKey: string
  ip?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

type SiteverifyResponse = {
  success?: boolean
  'error-codes'?: string[]
}

export async function verifyTurnstileToken(
  token: string | undefined,
  { secretKey, ip, fetchImpl = fetch, timeoutMs = 5000 }: VerifyTurnstileOptions,
): Promise<boolean> {
  if (!token) return false
  const body = new URLSearchParams({ secret: secretKey, response: token })
  if (ip) body.set('remoteip', ip)
  try {
    const response = await fetchImpl(turnstileVerifyUrl, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!response.ok) return false
    const result = (await response.json()) as SiteverifyResponse
    return result.success === true
  } catch (error) {
    console.error('Weryfikacja Turnstile nie powiodła się', error)
    return false
  }
}
