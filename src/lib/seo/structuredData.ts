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

export function buildBlogPostingJsonLd({
  title,
  description,
  path,
  publishedAt,
  modifiedAt,
  authorName,
  image,
  site,
}: {
  title: string
  description: string
  path: string
  publishedAt?: string | null
  modifiedAt?: string | null
  authorName?: string | null
  image?: string | null
  site: SiteContext
}): JsonLdValue {
  const url = getAbsoluteUrl(path)
  const data: Record<string, JsonLdValue> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'pl-PL',
    publisher: {
      '@type': 'LegalService',
      '@id': `${getSiteUrl()}/#kancelaria`,
      name: site.contact.officeName,
    },
  }
  if (publishedAt) data.datePublished = publishedAt
  if (modifiedAt) data.dateModified = modifiedAt
  if (authorName) data.author = { '@type': 'Person', name: authorName }
  if (image) data.image = image.startsWith('http') ? image : getAbsoluteUrl(image)
  return data
}
