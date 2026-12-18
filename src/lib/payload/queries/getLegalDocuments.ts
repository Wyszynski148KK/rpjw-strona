import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

export type DocumentLink = {
  id: number
  title: string
  href: string
}

export function getLegalDocuments(): Promise<DocumentLink[]> {
  return cachedQuery(['pages', 'legal'], [collectionTag('pages')], async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      where: { and: [{ _status: { equals: 'published' } }, { type: { equals: 'legal' } }] },
      sort: 'id',
      depth: 0,
      pagination: false,
      select: { title: true, slug: true },
    })
    return docs.map(({ id, title, slug }) => ({
      id,
      title,
      href: getDocumentPath('pages', slug),
    }))
  })
}
