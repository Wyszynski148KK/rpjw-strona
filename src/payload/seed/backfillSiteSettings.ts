import { defaultTitleTemplate } from '@/lib/seo/titles'

import { gtmIdSeed, legacyTitleTemplate, mapEmbedUrlSeed, replyTimeSeed } from './data/siteSettings'

import type { SiteSetting } from '@/types/payload-types'

export type SiteSettingsBackfill = Pick<
  SiteSetting,
  'mapEmbedUrl' | 'replyTime' | 'gtmId' | 'defaultSeo'
>

function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim() === ''
}

export function getSiteSettingsBackfill(current: SiteSetting): Partial<SiteSettingsBackfill> {
  const backfill: Partial<SiteSettingsBackfill> = {}
  if (isBlank(current.mapEmbedUrl)) backfill.mapEmbedUrl = mapEmbedUrlSeed
  if (isBlank(current.replyTime)) backfill.replyTime = replyTimeSeed
  if (isBlank(current.gtmId) && isBlank(current.ga4Id)) backfill.gtmId = gtmIdSeed
  if (current.defaultSeo?.titleTemplate === legacyTitleTemplate) {
    backfill.defaultSeo = { ...current.defaultSeo, titleTemplate: defaultTitleTemplate }
  }
  return backfill
}
