import { getAbsoluteUrl } from '@/lib/seo/paths'

import { schemaContext } from './jsonLd'
import { organizationReference, servedArea } from './references'

import type { JsonLdObject } from './jsonLd'

export type ServiceSchemaInput = {
  name: string
  description: string
  path: string
  providerName: string
}

export function buildServiceJsonLd({
  name,
  description,
  path,
  providerName,
}: ServiceSchemaInput): JsonLdObject {
  return {
    '@context': schemaContext,
    '@type': 'Service',
    name,
    description,
    serviceType: 'Pomoc prawna',
    url: getAbsoluteUrl(path),
    areaServed: servedArea,
    provider: organizationReference(providerName),
  }
}
