import { getSiteUrl } from '@/lib/seo/paths'

export type RedirectInput = { from: string; to: string }

export type RedirectErrors = Partial<Record<keyof RedirectInput, string>>

export function stripSiteUrl(value: string): string {
  const trimmed = value.trim()
  const siteUrl = getSiteUrl()
  if (trimmed === siteUrl) return '/'
  return trimmed.startsWith(`${siteUrl}/`) ? trimmed.slice(siteUrl.length) : trimmed
}

export function validateRedirect({ from, to }: RedirectInput): RedirectErrors {
  const errors: RedirectErrors = {}
  if (!from.startsWith('/') || from === '/') {
    errors.from = 'Stary adres musi zaczynać się od „/”, np. /kontakt.html.'
  }
  if (!to.startsWith('/') && !to.startsWith('https://')) {
    errors.to = 'Nowy adres musi zaczynać się od „/” albo „https://”.'
  }
  if (!errors.from && !errors.to && from === to) {
    errors.to = 'Nowy adres musi być inny niż stary.'
  }
  return errors
}
