import type { CollectionSlug, Payload } from 'payload'

type DraftCollection = Extract<CollectionSlug, 'pages' | 'specializations' | 'posts'>

type ScheduledInput = {
  type?: string | null
  doc?: { relationTo?: string; value?: unknown } | null
}

function readId(value: unknown): number | null {
  const raw = typeof value === 'object' && value !== null && 'id' in value ? value.id : value
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function getScheduledPublications(
  payload: Payload,
  collection: DraftCollection,
): Promise<Map<number, string | null>> {
  const { docs } = await payload.find({
    collection: 'payload-jobs',
    where: {
      and: [
        { taskSlug: { equals: 'schedulePublish' } },
        { completedAt: { exists: false } },
        { 'input.type': { not_equals: 'unpublish' } },
        { 'input.doc.relationTo': { equals: collection } },
      ],
    },
    pagination: false,
    depth: 0,
  })
  const scheduled = new Map<number, string | null>()
  for (const { input, waitUntil } of docs) {
    const id = readId((input as ScheduledInput | null)?.doc?.value)
    if (id) scheduled.set(id, waitUntil ?? null)
  }
  return scheduled
}

export async function getIdsWithUnpublishedChanges(
  payload: Payload,
  collection: DraftCollection,
  ids: number[],
): Promise<Set<number>> {
  if (ids.length === 0) return new Set()
  const { docs } = await payload.findVersions({
    collection,
    where: {
      and: [
        { latest: { equals: true } },
        { 'version._status': { equals: 'draft' } },
        { parent: { in: ids } },
      ],
    },
    pagination: false,
    depth: 0,
  })
  return new Set(docs.map(({ parent }) => Number(parent)))
}
