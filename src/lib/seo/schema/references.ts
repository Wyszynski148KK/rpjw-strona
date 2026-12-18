import { getSiteUrl } from '@/lib/seo/paths'

import type { JsonLdObject } from './jsonLd'

export const organizationTypes = ['LegalService', 'Attorney']

export const defaultSchemaLogo = '/brand/sygnet-kancelaria-radcy-prawnego.png'

export const servedArea: JsonLdObject = { '@type': 'Country', name: 'Polska' }

export function organizationId(): string {
  return `${getSiteUrl()}/#kancelaria`
}

export function lawyerId(): string {
  return `${getSiteUrl()}/#jerzy-wyszynski`
}

export function websiteId(): string {
  return `${getSiteUrl()}/#strona`
}

export function organizationReference(name: string): JsonLdObject {
  return { '@type': organizationTypes, '@id': organizationId(), name }
}
