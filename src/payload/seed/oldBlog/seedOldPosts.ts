import { existsSync } from 'fs'
import path from 'path'

import { excerptWithoutContentCopy } from '@/lib/blog/excerpt'
import { blogPath, getDocumentPath } from '@/lib/seo/paths'
import { collectionTag, documentTag, sitemapTag } from '@/payload/hooks/revalidatePage'

import oldPostsJson from '../data/oldPosts.json'
import { buildSlugIndex } from '../resolveLinks'
import { findIdBySlug, seedContext } from '../shared'
import { oldBlogAssetsDir } from './oldBlogPaths'
import { parseOldPostRecords } from './oldPostRecord'
import { legacyPageRedirects } from './oldPostsMapping'

import type { SeedStepSummary, SeedSummary } from '../shared'
import type { OldPostRecord } from './oldPostRecord'
import type { RevalidationTargets } from '@/payload/hooks/revalidatePage'
import type { Payload } from 'payload'

type RedirectTarget =
  | { type: 'custom'; url: string }
  | { type: 'reference'; reference: { relationTo: 'posts'; value: number } }

export function loadOldPosts(): OldPostRecord[] {
  return parseOldPostRecords(oldPostsJson).map((record) => ({
    ...record,
    excerpt: excerptWithoutContentCopy(record.excerpt, record.content),
  }))
}

export function oldPathToRedirectFrom(oldPath: string): string {
  return oldPath.replace(/\/+$/, '') || '/'
}

async function findAdminId(payload: Payload): Promise<number | undefined> {
  const email = process.env.SEED_ADMIN_EMAIL
  const { docs } = await payload.find({
    collection: 'users',
    where: email ? { email: { equals: email } } : { role: { equals: 'admin' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    sort: 'createdAt',
  })
  return docs[0] ? Number(docs[0].id) : undefined
}

export function mediaFileStem(fileName: string): string {
  return fileName.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+$/, '')
}

async function ensureImage(
  payload: Payload,
  image: OldPostRecord['image'],
): Promise<number | undefined> {
  if (!image) return undefined
  const { docs } = await payload.find({
    collection: 'media',
    where: {
      or: [
        { filename: { equals: image.file } },
        {
          and: [{ alt: { equals: image.alt } }, { filename: { like: mediaFileStem(image.file) } }],
        },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (docs[0]) return Number(docs[0].id)
  const filePath = path.join(oldBlogAssetsDir, image.file)
  if (!existsSync(filePath)) {
    payload.logger.warn(`Seed starych wpisów: brak pliku ${image.file} – wpis bez obrazka`)
    return undefined
  }
  const media = await payload.create({
    collection: 'media',
    data: { alt: image.alt },
    filePath,
    overrideAccess: true,
    context: seedContext,
  })
  return Number(media.id)
}

async function ensureRedirect(
  payload: Payload,
  from: string,
  to: RedirectTarget,
): Promise<boolean> {
  const { totalDocs } = await payload.count({
    collection: 'redirects',
    where: { from: { equals: from } },
    overrideAccess: true,
  })
  if (totalDocs > 0) return false
  await payload.create({
    collection: 'redirects',
    data: { from, to, type: '301' },
    overrideAccess: true,
    context: seedContext,
  })
  return true
}

export type OldPostsSeedStepSummary = SeedStepSummary & { updated: number }

export function resolvePublishedAt(record: OldPostRecord, importDate: Date): string {
  return record.publishedAt || importDate.toISOString()
}

export function blogRevalidationTargets(records: OldPostRecord[]): RevalidationTargets {
  const categorySlugs = [...new Set(records.map((record) => record.categorySlug))]
  return {
    tags: [
      collectionTag('posts'),
      collectionTag('categories'),
      sitemapTag,
      ...records.map((record) => documentTag('posts', record.slug)),
      ...categorySlugs.map((slug) => documentTag('categories', slug)),
    ],
    paths: [
      blogPath,
      ...records.map((record) => getDocumentPath('posts', record.slug)),
      ...categorySlugs.map((slug) => getDocumentPath('categories', slug)),
    ],
  }
}

async function seedPosts(
  payload: Payload,
  records: OldPostRecord[],
): Promise<OldPostsSeedStepSummary> {
  const index = await buildSlugIndex(payload)
  const authorId = await findAdminId(payload)
  const importDate = new Date()
  const summary = { created: 0, updated: 0, skipped: 0 }
  for (const record of records) {
    const category = index.categories.get(record.categorySlug)
    const relatedSpecializations = record.relatedSpecializationSlugs
      .map((slug) => index.specializations.get(slug))
      .filter((id): id is number => id !== undefined)
    if (!category || relatedSpecializations.length === 0) {
      throw new Error(
        `Brak kategorii „${record.categorySlug}” albo specjalizacji dla wpisu „${record.slug}” – najpierw uruchom pnpm seed`,
      )
    }
    const data = {
      title: record.title,
      slug: record.slug,
      excerpt: record.excerpt,
      content: record.content,
      publishedAt: resolvePublishedAt(record, importDate),
      tags: record.tags,
      category,
      relatedSpecializations,
      featuredImage: await ensureImage(payload, record.image),
      author: authorId,
      _status: 'published' as const,
    }
    const existingId = await findIdBySlug(payload, 'posts', record.slug)
    if (existingId) {
      await payload.update({
        collection: 'posts',
        id: existingId,
        draft: false,
        data,
        overrideAccess: true,
        context: seedContext,
      })
      summary.updated++
      continue
    }
    await payload.create({
      collection: 'posts',
      draft: false,
      data: { ...data, needsReview: record.needsReview, reviewNote: record.reviewNote },
      overrideAccess: true,
      context: seedContext,
    })
    summary.created++
  }
  return summary
}

async function seedRedirects(payload: Payload, records: OldPostRecord[]): Promise<SeedStepSummary> {
  const summary = { created: 0, skipped: 0 }
  const track = (created: boolean) => (created ? summary.created++ : summary.skipped++)
  for (const record of records) {
    const postId = await findIdBySlug(payload, 'posts', record.slug)
    const from = oldPathToRedirectFrom(record.oldPath)
    if (!postId || from === `/blog/${record.slug}`) continue
    track(
      await ensureRedirect(payload, from, {
        type: 'reference',
        reference: { relationTo: 'posts', value: postId },
      }),
    )
  }
  for (const redirect of legacyPageRedirects) {
    track(await ensureRedirect(payload, redirect.from, { type: 'custom', url: redirect.to }))
  }
  return summary
}

export type OldPostsSeedSummary = SeedSummary & {
  oldPosts: OldPostsSeedStepSummary
  redirects: SeedStepSummary
}

export async function seedOldPosts(payload: Payload): Promise<OldPostsSeedSummary> {
  payload.logger.info('Seed starych wpisów: start')
  const records = loadOldPosts()
  const summary: OldPostsSeedSummary = {
    oldPosts: await seedPosts(payload, records),
    redirects: await seedRedirects(payload, records),
  }
  payload.logger.info({ msg: 'Seed starych wpisów: zakończono', summary })
  return summary
}
