import type { FieldHook } from 'payload'

export const countPosts: FieldHook<{ id: number | string }, number> = async ({
  originalDoc,
  data,
  req,
}) => {
  const id = originalDoc?.id ?? data?.id
  if (id === undefined) return 0
  const { totalDocs } = await req.payload.count({
    collection: 'posts',
    where: { category: { equals: id } },
    overrideAccess: true,
    req,
  })
  return totalDocs
}
