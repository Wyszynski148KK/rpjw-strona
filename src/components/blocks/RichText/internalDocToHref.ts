import { getDocumentPath, isRoutableCollection } from '@/lib/seo/paths'

import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'

export function internalDocToHref({ linkNode }: { linkNode: SerializedLinkNode }): string {
  const doc = linkNode.fields.doc
  if (!doc || !isRoutableCollection(doc.relationTo)) return '#'
  const value = doc.value
  if (typeof value !== 'object' || value === null || !('slug' in value)) return '#'
  return getDocumentPath(doc.relationTo, typeof value.slug === 'string' ? value.slug : null)
}
