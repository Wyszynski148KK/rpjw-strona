import { contactPath, homePageSlug } from '@/lib/seo/paths'

import type { Page, SiteSetting } from '@/types/payload-types'

type PlacementSwitch = 'showOnHome' | 'showOnAbout' | 'showOnContact'

const placementBySlug = new Map<string, PlacementSwitch>([
  [homePageSlug, 'showOnHome'],
  ['o-mnie', 'showOnAbout'],
  [contactPath.slice(1), 'showOnContact'],
])

export function isReviewsSectionEnabled(
  settings: SiteSetting['reviews'] | null,
  pageSlug: string | null | undefined,
): boolean {
  const placement = placementBySlug.get(pageSlug ?? '')
  return placement ? Boolean(settings?.[placement]) : false
}

export function getReviewsPosition(
  page: Pick<Page, 'layout' | 'reviewsAfterBlock'>,
): number | null {
  const blocks = page.layout ?? []
  if (blocks.length === 0) return null
  if (typeof page.reviewsAfterBlock === 'number') return page.reviewsAfterBlock
  return blocks.at(-1)?.blockType === 'cta' ? blocks.length - 1 : blocks.length
}
