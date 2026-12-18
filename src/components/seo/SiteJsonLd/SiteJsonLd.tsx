import { JsonLd } from '@/components/seo/JsonLd'
import { buildSiteGraphJsonLd } from '@/lib/seo/schema'

import type { SiteSetting } from '@/types/payload-types'

export type SiteJsonLdProps = {
  settings: SiteSetting
  specializationNames: string[]
}

export function SiteJsonLd({ settings, specializationNames }: SiteJsonLdProps) {
  if (!settings.officeName) return null
  return <JsonLd data={buildSiteGraphJsonLd({ settings, specializationNames })} />
}
