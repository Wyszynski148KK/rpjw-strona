import { lawyerChamberName, lawyerJobTitle, lawyerName } from '@/config/lawyer'
import { getImage } from '@/lib/payload/media'
import { toOfficeContact } from '@/lib/payload/views/site'
import { aboutPath, getAbsoluteUrl, getSiteUrl, searchPath } from '@/lib/seo/paths'
import { withoutPlaceholder } from '@/lib/utils/placeholder'

import { schemaContext } from './jsonLd'
import { parseOpeningHours } from './openingHours'
import {
  defaultSchemaLogo,
  lawyerId,
  organizationId,
  organizationTypes,
  servedArea,
  websiteId,
} from './references'

import type { JsonLdObject } from './jsonLd'
import type { SiteSetting } from '@/types/payload-types'

export type SiteGraphInput = {
  settings: SiteSetting
  specializationNames: string[]
}

function toUrl(src: string): string {
  return src.startsWith('http') ? src : getAbsoluteUrl(src)
}

function socialProfiles(settings: SiteSetting): string[] {
  return [settings.googleProfileUrl, settings.facebookUrl, settings.linkedinUrl].filter(
    (url): url is string => Boolean(url),
  )
}

export function buildLegalServiceJsonLd({
  settings,
  specializationNames,
}: SiteGraphInput): JsonLdObject {
  const contact = toOfficeContact(settings)
  const { latitude, longitude } = settings.mapCoordinates ?? {}
  const logo = toUrl(getImage(settings.logo)?.src ?? defaultSchemaLogo)
  const description = withoutPlaceholder(settings.defaultSeo?.description)
  const openingHours = parseOpeningHours(contact.meetingHours)
  const sameAs = socialProfiles(settings)
  const data: JsonLdObject = {
    '@type': organizationTypes,
    '@id': organizationId(),
    name: contact.officeName,
    url: getSiteUrl(),
    logo,
    image: toUrl(getImage(settings.defaultSeo?.ogImage, 'og')?.src ?? logo),
    telephone: contact.phone,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.street,
      postalCode: contact.postalCode,
      addressLocality: contact.city,
      addressCountry: 'PL',
    },
    areaServed: servedArea,
    founder: { '@id': lawyerId() },
  }
  if (description) data.description = description
  if (contact.nip) data.taxID = contact.nip
  if (typeof latitude === 'number' && typeof longitude === 'number') {
    data.geo = { '@type': 'GeoCoordinates', latitude, longitude }
  }
  if (openingHours) data.openingHoursSpecification = [openingHours]
  if (settings.consultationPriceGross) data.priceRange = settings.consultationPriceGross
  if (specializationNames.length > 0) data.knowsAbout = specializationNames
  if (sameAs.length > 0) data.sameAs = sameAs
  return data
}

export function buildLawyerJsonLd(settings: SiteSetting): JsonLdObject {
  const data: JsonLdObject = {
    '@type': 'Person',
    '@id': lawyerId(),
    name: lawyerName,
    jobTitle: lawyerJobTitle,
    url: getAbsoluteUrl(aboutPath),
    worksFor: { '@id': organizationId() },
    memberOf: { '@type': 'Organization', name: lawyerChamberName },
  }
  if (settings.registryNumber) {
    data.hasCredential = {
      '@type': 'EducationalOccupationalCredential',
      name: 'Wpis na listę radców prawnych',
      credentialCategory: 'license',
      identifier: settings.registryNumber,
      recognizedBy: { '@type': 'Organization', name: lawyerChamberName },
    }
  }
  return data
}

export function buildWebsiteJsonLd(settings: SiteSetting): JsonLdObject {
  return {
    '@type': 'WebSite',
    '@id': websiteId(),
    url: getSiteUrl(),
    name: settings.officeName,
    inLanguage: 'pl-PL',
    publisher: { '@id': organizationId() },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${getAbsoluteUrl(searchPath)}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function buildSiteGraphJsonLd(input: SiteGraphInput): JsonLdObject {
  return {
    '@context': schemaContext,
    '@graph': [
      buildLegalServiceJsonLd(input),
      buildLawyerJsonLd(input.settings),
      buildWebsiteJsonLd(input.settings),
    ],
  }
}
