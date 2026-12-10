import { getSiteSettingsBackfill } from './backfillSiteSettings'
import { categoriesSeed } from './data/categories'
import { footerSeed, navigationSeed } from './data/navigation'
import { pagesSeed } from './data/pages'
import { postsSeed } from './data/posts'
import { siteSettingsSeed } from './data/siteSettings'
import { specializationsSeed } from './data/specializations'
import { buildSlugIndex, resolveLinks } from './resolveLinks'

import type { SlugIndex } from './resolveLinks'
import type {
  DataFromGlobalSlug,
  Payload,
  RequestContext,
  RequiredDataFromCollectionSlug,
} from 'payload'

export type SeedStepSummary = { created: number; skipped: number }
export type SeedSummary = Record<string, SeedStepSummary>

const context: RequestContext = {
  disableRevalidate: true,
  skipRedirectOnSlugChange: true,
  isSeed: true,
}

async function findIdBySlug(
  payload: Payload,
  collection: keyof SlugIndex,
  slug: string,
): Promise<number | null> {
  const { docs } = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    select: { slug: true },
  })
  return docs[0] ? Number(docs[0].id) : null
}

async function seedAdmin(
  payload: Payload,
): Promise<{ summary: SeedStepSummary; adminId: number | null }> {
  const email = process.env.SEED_ADMIN_EMAIL || siteSettingsSeed.email
  const password = process.env.SEED_ADMIN_PASSWORD
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (docs[0]) return { summary: { created: 0, skipped: 1 }, adminId: Number(docs[0].id) }
  if (!password) {
    payload.logger.warn('Seed: brak SEED_ADMIN_PASSWORD – pomijam tworzenie konta administratora')
    return { summary: { created: 0, skipped: 1 }, adminId: null }
  }
  const admin = await payload.create({
    collection: 'users',
    data: { email, password, name: 'Jerzy Wyszyński', role: 'admin' },
    overrideAccess: true,
    context,
  })
  return { summary: { created: 1, skipped: 0 }, adminId: Number(admin.id) }
}

async function seedSiteSettings(payload: Payload): Promise<SeedStepSummary> {
  const current = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: true,
  })
  if (current.officeName) {
    const backfill = getSiteSettingsBackfill(current)
    if (Object.keys(backfill).length === 0) return { created: 0, skipped: 1 }
    await payload.updateGlobal({
      slug: 'site-settings',
      data: backfill,
      overrideAccess: true,
      context,
    })
    payload.logger.info(
      `Seed: uzupełniono puste pola ustawień: ${Object.keys(backfill).join(', ')}`,
    )
    return { created: 1, skipped: 0 }
  }
  await payload.updateGlobal({
    slug: 'site-settings',
    data: siteSettingsSeed,
    overrideAccess: true,
    context,
  })
  return { created: 1, skipped: 0 }
}

async function seedCategories(payload: Payload): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0 }
  for (const category of categoriesSeed) {
    if (await findIdBySlug(payload, 'categories', category.slug)) {
      summary.skipped++
      continue
    }
    await payload.create({
      collection: 'categories',
      data: category,
      overrideAccess: true,
      context,
    })
    summary.created++
  }
  return summary
}

async function seedSpecializations(payload: Payload): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0 }
  const created: string[] = []
  for (const specialization of specializationsSeed) {
    if (await findIdBySlug(payload, 'specializations', specialization.slug)) {
      summary.skipped++
      continue
    }
    const { related: _related, help, documents, ...rest } = specialization
    await payload.create({
      collection: 'specializations',
      data: {
        ...rest,
        help: help.map((text) => ({ text })),
        documents: documents.map((text) => ({ text })),
        _status: 'published',
      },
      overrideAccess: true,
      context,
    })
    created.push(specialization.slug)
    summary.created++
  }
  const index = await buildSlugIndex(payload)
  for (const slug of created) {
    const specialization = specializationsSeed.find((item) => item.slug === slug)
    const id = index.specializations.get(slug)
    if (!specialization || id === undefined) continue
    const relatedSpecializations = specialization.related
      .map((relatedSlug) => index.specializations.get(relatedSlug))
      .filter((relatedId): relatedId is number => relatedId !== undefined)
    await payload.update({
      collection: 'specializations',
      id,
      data: { relatedSpecializations, _status: 'published' },
      overrideAccess: true,
      context,
    })
  }
  return summary
}

async function seedPages(payload: Payload): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0 }
  for (const page of pagesSeed) {
    if (await findIdBySlug(payload, 'pages', page.slug)) {
      summary.skipped++
      continue
    }
    const index = await buildSlugIndex(payload)
    await payload.create({
      collection: 'pages',
      data: {
        ...resolveLinks(page, index),
        _status: 'published',
      } as RequiredDataFromCollectionSlug<'pages'>,
      overrideAccess: true,
      context,
    })
    summary.created++
  }
  return summary
}

async function seedNavigation(payload: Payload): Promise<SeedStepSummary> {
  const navigation = await payload.findGlobal({
    slug: 'navigation',
    depth: 0,
    overrideAccess: true,
  })
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
  const index = await buildSlugIndex(payload)
  const summary = { created: 0, skipped: 0 }
  if (navigation.menuItems?.length) summary.skipped++
  else {
    await payload.updateGlobal({
      slug: 'navigation',
      data: resolveLinks(navigationSeed, index) as unknown as DataFromGlobalSlug<'navigation'>,
      overrideAccess: true,
      context,
    })
    summary.created++
  }
  if (footer.description) summary.skipped++
  else {
    await payload.updateGlobal({
      slug: 'footer',
      data: resolveLinks(footerSeed, index) as unknown as DataFromGlobalSlug<'footer'>,
      overrideAccess: true,
      context,
    })
    summary.created++
  }
  return summary
}

async function seedPosts(payload: Payload, authorId: number | null): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0 }
  const index = await buildSlugIndex(payload)
  for (const post of postsSeed) {
    if (await findIdBySlug(payload, 'posts', post.slug)) {
      summary.skipped++
      continue
    }
    const { categorySlug, relatedSpecializationSlugs, ...rest } = post
    await payload.create({
      collection: 'posts',
      draft: true,
      data: {
        ...rest,
        category: index.categories.get(categorySlug),
        relatedSpecializations: relatedSpecializationSlugs
          .map((slug) => index.specializations.get(slug))
          .filter((id): id is number => id !== undefined),
        author: authorId ?? undefined,
        _status: 'draft',
      },
      overrideAccess: true,
      context,
    })
    summary.created++
  }
  return summary
}

export async function seed(payload: Payload): Promise<SeedSummary> {
  payload.logger.info('Seed: start')
  const { summary: users, adminId } = await seedAdmin(payload)
  const summary: SeedSummary = {
    users,
    siteSettings: await seedSiteSettings(payload),
    categories: await seedCategories(payload),
    specializations: await seedSpecializations(payload),
    pages: await seedPages(payload),
    navigation: await seedNavigation(payload),
    posts: await seedPosts(payload, adminId),
  }
  payload.logger.info({ msg: 'Seed: zakończono', summary })
  return summary
}
