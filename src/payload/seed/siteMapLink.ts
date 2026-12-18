import { siteMapPath } from '@/lib/seo/paths'

import { siteMapLinkSeed } from './data/navigation'
import { seedContext as context } from './shared'

import type { SeedStepSummary } from './shared'
import type { Footer } from '@/types/payload-types'
import type { DataFromGlobalSlug, Payload } from 'payload'

type LegalLinks = Footer['legalLinks']

export function withSiteMapLink(links: LegalLinks): LegalLinks | null {
  if (links?.some(({ url }) => url === siteMapPath)) return null
  return [...(links ?? []), siteMapLinkSeed] as LegalLinks
}

export async function seedSiteMapLink(payload: Payload): Promise<SeedStepSummary> {
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
  const legalLinks = withSiteMapLink(footer.legalLinks)
  if (!legalLinks) return { created: 0, skipped: 1, updated: 0 }
  await payload.updateGlobal({
    slug: 'footer',
    data: { legalLinks } as DataFromGlobalSlug<'footer'>,
    overrideAccess: true,
    context,
  })
  return { created: 0, skipped: 0, updated: 1 }
}
