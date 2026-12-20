import { getDocumentPath } from '@/lib/seo/paths'

import type { Redirect } from '@/types/payload-types'

export function getRedirectTarget({ to }: Pick<Redirect, 'to'>): string {
  if (to?.type === 'custom') return to.url ?? '–'
  const reference = to?.reference
  if (!reference || typeof reference.value !== 'object' || !reference.value) return '–'
  return getDocumentPath(reference.relationTo, reference.value.slug)
}
