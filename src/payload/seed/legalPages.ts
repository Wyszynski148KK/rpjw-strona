import { legalPagesSeed } from './data/pages/legal'
import { seedContext as context } from './shared'

import type { SeedSummary } from './shared'
import type { Payload, RequiredDataFromCollectionSlug } from 'payload'

export async function seedLegalPages(payload: Payload): Promise<SeedSummary> {
  const summary = { created: 0, skipped: 0, updated: 0 }
  for (const page of legalPagesSeed) {
    const data = { ...page, _status: 'published' } as RequiredDataFromCollectionSlug<'pages'>
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    const existing = docs[0]
    if (!existing) {
      await payload.create({ collection: 'pages', data, overrideAccess: true, context })
      summary.created++
      continue
    }
    if (!existing.needsReview) {
      payload.logger.info(`Seed: pominięto „${existing.title}” – treść jest już zweryfikowana`)
      summary.skipped++
      continue
    }
    await payload.update({
      collection: 'pages',
      id: existing.id,
      data,
      overrideAccess: true,
      context,
    })
    summary.updated++
  }
  payload.logger.info({ msg: 'Seed: dokumenty prawne', summary })
  return { legalPages: summary }
}
