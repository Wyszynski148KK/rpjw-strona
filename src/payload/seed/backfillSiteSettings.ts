import { mapEmbedUrlSeed, replyTimeSeed } from './data/siteSettings'

import type { SiteSetting } from '@/types/payload-types'

export type SiteSettingsBackfill = Pick<SiteSetting, 'mapEmbedUrl' | 'replyTime'>

function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim() === ''
}

export function getSiteSettingsBackfill(current: SiteSetting): Partial<SiteSettingsBackfill> {
  const backfill: Partial<SiteSettingsBackfill> = {}
  if (isBlank(current.mapEmbedUrl)) backfill.mapEmbedUrl = mapEmbedUrlSeed
  if (isBlank(current.replyTime)) backfill.replyTime = replyTimeSeed
  return backfill
}
