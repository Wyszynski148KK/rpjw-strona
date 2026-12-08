import { APIError } from 'payload'

import { formatCount } from '@/lib/utils/plural'

import type { CollectionBeforeDeleteHook } from 'payload'

export const preventDeleteWithPosts: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'posts',
    where: { category: { equals: id } },
    overrideAccess: true,
    req,
  })
  if (totalDocs > 0) {
    throw new APIError(
      `Nie można usunąć kategorii, bo są w niej wpisy (${formatCount(totalDocs, ['wpis', 'wpisy', 'wpisów'])}). Najpierw przenieś je do innej kategorii.`,
      409,
      undefined,
      true,
    )
  }
}
