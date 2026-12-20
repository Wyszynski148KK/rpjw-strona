import { cachedQuery } from '@/lib/payload/queries/cachedQuery'
import { blockToMarkdown, richTextToMarkdown } from '@/lib/seo/markdown/blockToMarkdown'
import { bulletList, joinBlocks, joinInline } from '@/lib/seo/markdown/parts'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cleanFragments } from './fragments'

import type { SiteSample } from './types'
import type { PageBlockType } from '@/types/blocks'
import type { Page, Specialization } from '@/types/payload-types'
import type { Payload, Where } from 'payload'

const textBlockTypes: ReadonlySet<PageBlockType> = new Set([
  'hero',
  'text',
  'cards',
  'faq',
  'cta',
  'consultationPlans',
  'feeForms',
])

const publishedAndVerified: Where = {
  and: [
    { _status: { equals: 'published' } },
    { needsReview: { not_equals: true } },
    { or: [{ aiGenerated: { not_equals: true } }, { aiVerified: { equals: true } }] },
  ],
}

type ReviewState = Pick<Page, 'needsReview' | 'aiGenerated' | 'aiVerified'>

export function isVerifiedContent({ needsReview, aiGenerated, aiVerified }: ReviewState): boolean {
  return !needsReview && (!aiGenerated || Boolean(aiVerified))
}

function specializationText(specialization: Specialization): string {
  const { shortDescription, lead, intro, help, steps, faq } = specialization
  return joinBlocks([
    shortDescription,
    lead,
    intro,
    bulletList((help ?? []).map(({ text }) => text)),
    bulletList((steps ?? []).map(({ title, description }) => joinInline([title, description]))),
    ...(faq ?? []).map(({ question, answer }) => answer && joinInline([question, answer], '\n')),
  ])
}

function pageText(page: Page): string {
  return joinBlocks([
    richTextToMarkdown(page.pageHeader?.lead),
    ...(page.layout ?? [])
      .filter(({ blockType }) => textBlockTypes.has(blockType))
      .map(blockToMarkdown),
  ])
}

export function toSiteSamples(specializations: Specialization[], pages: Page[]): SiteSample[] {
  const samples: SiteSample[] = [
    ...specializations.filter(isVerifiedContent).map((doc) => ({
      collection: 'specializations' as const,
      id: doc.id,
      title: doc.name,
      kind: 'specialization' as const,
      text: cleanFragments(specializationText(doc)),
    })),
    ...pages
      .filter((page) => (page.type ?? 'standard') === 'standard' && isVerifiedContent(page))
      .map((doc) => ({
        collection: 'pages' as const,
        id: doc.id,
        title: doc.title,
        kind: 'page' as const,
        text: cleanFragments(pageText(doc)),
      })),
  ]
  return samples.filter(({ text }) => text.length > 0)
}

export async function findSiteSamples(payload: Payload): Promise<SiteSample[]> {
  const common = {
    where: publishedAndVerified,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  } as const
  const [specializations, pages] = await Promise.all([
    payload.find({ ...common, collection: 'specializations', sort: ['_order', 'id'] }),
    payload.find({ ...common, collection: 'pages', sort: 'id' }),
  ])
  return toSiteSamples(specializations.docs, pages.docs)
}

export async function getSiteSamples(payload: Payload): Promise<SiteSample[]> {
  try {
    return await cachedQuery(
      ['ai', 'site-samples'],
      [collectionTag('pages'), collectionTag('specializations')],
      () => findSiteSamples(payload),
    )
  } catch {
    return findSiteSamples(payload)
  }
}
