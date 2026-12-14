export const minimumFillTimeMs = 3000

export type SpamCheck = {
  website: string
  elapsedMs: number
}

export function isHoneypotFilled(website: string): boolean {
  return website.trim().length > 0
}

export function isFilledTooFast(elapsedMs: number): boolean {
  return elapsedMs < minimumFillTimeMs
}

export function looksLikeSpam({ website, elapsedMs }: SpamCheck): boolean {
  return isHoneypotFilled(website) || isFilledTooFast(elapsedMs)
}
