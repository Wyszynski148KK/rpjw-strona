import { writeFileSync } from 'fs'

const userAgent = 'rpjw-strona-import/1.0'

export const maxRetries = 2

const defaultRetryDelayMs = 10_000

const maxRetryDelayMs = 60_000

export type DownloadResult = 'saved' | 'rate-limited' | 'failed'

export type DownloadOptions = {
  fetchImpl?: typeof fetch
  wait?: (ms: number) => Promise<void>
  log?: (message: string) => void
}

function defaultWait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryable(status: number): boolean {
  return status === 429 || status >= 500
}

export function retryDelayMs(retryAfter: string | null, attempt: number): number {
  const seconds = retryAfter ? Number(retryAfter) : Number.NaN
  const delay = Number.isFinite(seconds) ? seconds * 1000 : defaultRetryDelayMs * (attempt + 1)
  return Math.min(Math.max(delay, 0), maxRetryDelayMs)
}

function encodeUrl(url: string): string {
  try {
    return encodeURI(decodeURI(url))
  } catch {
    return url
  }
}

export async function downloadArchiveImage(
  url: string,
  target: string,
  { fetchImpl = fetch, wait = defaultWait, log = console.warn }: DownloadOptions = {},
): Promise<DownloadResult> {
  let lastStatus: number | null = null
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let retryAfter: string | null = null
    try {
      const response = await fetchImpl(encodeUrl(url), { headers: { 'User-Agent': userAgent } })
      const type = response.headers.get('content-type') ?? ''
      if (response.ok && type.startsWith('image/')) {
        writeFileSync(target, Buffer.from(await response.arrayBuffer()))
        return 'saved'
      }
      lastStatus = response.status
      if (!isRetryable(response.status)) {
        log(`  ! pobieranie nieudane (${response.status}, ${type || 'brak typu'})`)
        return 'failed'
      }
      retryAfter = response.headers.get('retry-after')
    } catch (error) {
      lastStatus = null
      log(`  ! błąd połączenia: ${error instanceof Error ? error.message : String(error)}`)
    }
    if (attempt === maxRetries) break
    const delay = retryDelayMs(retryAfter, attempt)
    log(`  … ponowienie ${attempt + 1}/${maxRetries} za ${Math.round(delay / 1000)} s`)
    await wait(delay)
  }
  log(`  ! pominięto obrazek po ${maxRetries} ponowieniach`)
  return lastStatus === 429 ? 'rate-limited' : 'failed'
}
