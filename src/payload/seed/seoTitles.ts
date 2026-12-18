import { applyTitleTemplate } from '@/lib/seo/titles'
import { placeholderMarker } from '@/lib/utils/placeholder'

import { getSiteSettingsBackfill } from './backfillSiteSettings'
import { bookingPageSeed } from './data/pages/booking'
import { seedContext as context } from './shared'
import { seedSiteMapLink } from './siteMapLink'

import type { SluggedCollection, SeedStepSummary, SeedSummary } from './shared'
import type { Category, Page, Post, Specialization } from '@/types/payload-types'
import type { Payload } from 'payload'

type SeoDocument = Page | Post | Specialization | Category

const collections = ['pages', 'specializations', 'posts', 'categories'] as const

const legacyBookingTitle = 'Umów konsultację online lub w kancelarii | radca prawny Katowice'

export function legacyMetaTitles(name: string): string[] {
  return [
    `${name} | Radca prawny Katowice – Jerzy Wyszyński`,
    `${name} – radca prawny Jerzy Wyszyński`,
  ]
}

export type MetaRefresh = { title?: string; description?: null }

export function getMetaRefresh(
  name: string,
  meta: { title?: string | null; description?: string | null } | undefined,
  titleTemplate: string | null | undefined,
): MetaRefresh {
  const refresh: MetaRefresh = {}
  if (meta?.title && legacyMetaTitles(name).includes(meta.title)) {
    refresh.title = applyTitleTemplate(name, titleTemplate)
  }
  if (meta?.title === legacyBookingTitle) refresh.title = bookingPageSeed.meta.title
  if (meta?.description?.includes(placeholderMarker)) refresh.description = null
  return refresh
}

async function refreshCollection(
  payload: Payload,
  collection: SluggedCollection,
  titleTemplate: string | null | undefined,
): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0, updated: 0 }
  const { docs } = await payload.find({
    collection,
    draft: true,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  for (const doc of docs as SeoDocument[]) {
    const name = 'title' in doc ? doc.title : doc.name
    const refresh = getMetaRefresh(name, doc.meta, titleTemplate)
    if (Object.keys(refresh).length === 0) {
      summary.skipped++
      continue
    }
    await payload.update({
      collection,
      id: doc.id,
      draft: '_status' in doc && doc._status === 'draft',
      data: { meta: { ...doc.meta, ...refresh } },
      overrideAccess: true,
      context,
    })
    summary.updated++
  }
  return summary
}

export async function seedSeoTitles(payload: Payload): Promise<SeedSummary> {
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: true,
  })
  const { defaultSeo } = getSiteSettingsBackfill(settings)
  if (defaultSeo) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { defaultSeo },
      overrideAccess: true,
      context,
    })
  }
  const titleTemplate = (defaultSeo ?? settings.defaultSeo)?.titleTemplate
  const summary: SeedSummary = {
    siteSettings: { created: 0, skipped: defaultSeo ? 0 : 1, updated: defaultSeo ? 1 : 0 },
  }
  for (const collection of collections) {
    summary[collection] = await refreshCollection(payload, collection, titleTemplate)
  }
  summary.footer = await seedSiteMapLink(payload)
  payload.logger.info({ msg: 'Seed: tytuły SEO', summary })
  return summary
}
