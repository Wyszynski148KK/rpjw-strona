import type { SeedCollection } from './data/links'
import type { Payload } from 'payload'

export type SlugIndex = Record<SeedCollection, Map<string, number>>

type InternalLinkSeed = {
  type: 'internal'
  label?: string
  to: { collection: SeedCollection; slug: string }
}

const seedCollections: SeedCollection[] = ['pages', 'specializations', 'posts', 'categories']

export async function buildSlugIndex(payload: Payload): Promise<SlugIndex> {
  const entries = await Promise.all(
    seedCollections.map(async (collection) => {
      const { docs } = await payload.find({
        collection,
        limit: 0,
        pagination: false,
        depth: 0,
        overrideAccess: true,
        select: { slug: true },
      })
      const map = new Map<string, number>()
      docs.forEach((doc) => {
        if (doc.slug) map.set(doc.slug, Number(doc.id))
      })
      return [collection, map] as const
    }),
  )
  return Object.fromEntries(entries) as SlugIndex
}

function isInternalLinkSeed(value: unknown): value is InternalLinkSeed {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { type?: unknown }).type === 'internal' &&
    typeof (value as { to?: unknown }).to === 'object'
  )
}

export function resolveLinks<T>(value: T, index: SlugIndex): T {
  if (Array.isArray(value)) return value.map((item) => resolveLinks(item, index)) as T
  if (typeof value !== 'object' || value === null) return value
  if (isInternalLinkSeed(value)) {
    const { to, ...rest } = value
    const id = index[to.collection].get(to.slug)
    if (id === undefined) {
      throw new Error(
        `Seed: nie znaleziono dokumentu ${to.collection}/${to.slug} dla linku „${value.label ?? ''}”`,
      )
    }
    return { ...rest, reference: { relationTo: to.collection, value: id } } as T
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, resolveLinks(item, index)]),
  ) as T
}
