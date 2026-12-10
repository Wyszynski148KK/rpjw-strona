import type { TextField } from 'payload'

export const mapEmbedUrlPrefix = 'https://www.google.com/maps/embed'

const embedUrlPattern = /^https:\/\/www\.google\.com\/maps\/embed(?:[?/]\S*)?$/

const iframeSrcPattern = /<iframe[^>]*\ssrc=["']([^"']+)["']/i

export function normalizeMapEmbedUrl(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  const fromIframe = trimmed.match(iframeSrcPattern)?.[1]
  return (fromIframe ?? trimmed).replace(/&amp;/g, '&')
}

export function validateMapEmbedUrl(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  if (typeof value === 'string' && embedUrlPattern.test(value)) return true
  return `Adres musi zaczynać się od ${mapEmbedUrlPrefix}. Skopiuj go z pola „Umieść mapę” w Mapach Google.`
}

export const mapEmbedUrlField: TextField = {
  name: 'mapEmbedUrl',
  label: 'Link do mapy Google (embed)',
  type: 'text',
  validate: validateMapEmbedUrl,
  hooks: {
    beforeValidate: [({ value }) => normalizeMapEmbedUrl(value)],
  },
  admin: {
    description:
      'Google Maps → wizytówka kancelarii → Udostępnij → Umieść mapę → skopiuj adres z src (zaczyna się od https://www.google.com/maps/embed). Możesz też wkleić cały kod mapy – adres wyciągnę z niego sam.',
  },
}
