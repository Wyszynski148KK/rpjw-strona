import { serializeJsonLd } from '@/lib/seo/schema/jsonLd'

import type { JsonLdValue } from '@/lib/seo/schema/jsonLd'

export type JsonLdProps = {
  data: JsonLdValue
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
