import { offerPageSeed, offerPageSlug } from './data/pages/offer'
import { buildSlugIndex, resolveLinks } from './resolveLinks'
import { findIdBySlug, seedContext as context } from './shared'

import type { SeedSummary } from './shared'
import type { Payload, RequiredDataFromCollectionSlug } from 'payload'

export async function seedOfferPage(payload: Payload): Promise<SeedSummary> {
  const index = await buildSlugIndex(payload)
  const data = {
    ...resolveLinks(offerPageSeed, index),
    _status: 'published',
  } as RequiredDataFromCollectionSlug<'pages'>
  const existingId = await findIdBySlug(payload, 'pages', offerPageSlug)
  if (existingId) {
    await payload.update({
      collection: 'pages',
      id: existingId,
      data,
      overrideAccess: true,
      context,
    })
    payload.logger.info('Seed: nadpisano stronę Oferta')
    return { offerPage: { created: 0, skipped: 0, updated: 1 } }
  }
  await payload.create({ collection: 'pages', data, overrideAccess: true, context })
  payload.logger.info('Seed: utworzono stronę Oferta')
  return { offerPage: { created: 1, skipped: 0, updated: 0 } }
}
