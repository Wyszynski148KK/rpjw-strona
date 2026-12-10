import { getAbsoluteUrl, getSiteUrl } from './paths'

import type { JsonLdValue } from './jsonLd'
import type { SiteContext } from '@/types/site'

export function buildLegalServiceJsonLd(
  site: SiteContext,
  description?: string | null,
): JsonLdValue {
  const { contact, map, googleProfileUrl } = site
  const data: Record<string, JsonLdValue> = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    '@id': `${getSiteUrl()}/#kancelaria`,
    name: contact.officeName,
    url: getSiteUrl(),
    telephone: contact.phone,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.street,
      postalCode: contact.postalCode,
      addressLocality: contact.city,
      addressCountry: 'PL',
    },
  }
  if (description) data.description = description
  if (contact.nip) data.taxID = contact.nip
  if (map)
    data.geo = { '@type': 'GeoCoordinates', latitude: map.latitude, longitude: map.longitude }
  if (googleProfileUrl) data.sameAs = [googleProfileUrl]
  return data
}

export function buildServiceJsonLd({
  name,
  description,
  path,
  site,
}: {
  name: string
  description: string
  path: string
  site: SiteContext
}): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: getAbsoluteUrl(path),
    areaServed: { '@type': 'Country', name: 'Polska' },
    provider: {
      '@type': 'LegalService',
      '@id': `${getSiteUrl()}/#kancelaria`,
      name: site.contact.officeName,
    },
  }
}
