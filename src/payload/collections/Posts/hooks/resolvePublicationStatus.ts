import type { FieldHook } from 'payload'

export type PublicationStatus = 'published' | 'draft' | 'scheduled'

type StatusDoc = {
  id: number | string
  _status?: 'draft' | 'published' | null
}

export const resolvePublicationStatus =
  (collection: string): FieldHook<StatusDoc, PublicationStatus> =>
  async ({ data, originalDoc, req }) => {
    const doc = originalDoc ?? data
    if (doc?._status === 'published') return 'published'
    if (doc?.id === undefined) return 'draft'
    try {
      const { totalDocs } = await req.payload.count({
        collection: 'payload-jobs',
        overrideAccess: true,
        req,
        where: {
          and: [
            { taskSlug: { equals: 'schedulePublish' } },
            { completedAt: { exists: false } },
            { 'input.type': { not_equals: 'unpublish' } },
            { 'input.doc.relationTo': { equals: collection } },
            {
              or: [
                { 'input.doc.value': { equals: String(doc.id) } },
                { 'input.doc.value': { equals: Number(doc.id) } },
              ],
            },
          ],
        },
      })
      return totalDocs > 0 ? 'scheduled' : 'draft'
    } catch (error) {
      req.payload.logger.warn({
        err: error,
        msg: 'Nie udało się sprawdzić zaplanowanej publikacji',
      })
      return 'draft'
    }
  }
