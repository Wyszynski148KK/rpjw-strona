import { z } from 'zod'

import { hasRole, userRoles } from '@/payload/access/roles'
import { buildMetaDescription, buildMetaTitle } from '@/payload/plugins/seoGenerators'

import type { User } from '@/types/payload-types'
import type { Endpoint } from 'payload'

export const seoGenerateRequestSchema = z.object({
  collection: z.string().min(1),
  field: z.enum(['title', 'description']),
  doc: z.record(z.string(), z.unknown()),
})

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export const generateSeoEndpoint: Endpoint = {
  path: '/seo/generate',
  method: 'post',
  handler: async (req) => {
    if (req.user?.collection !== 'users' || !hasRole(req.user as User, userRoles)) {
      return Response.json({ error: 'Brak uprawnień' }, { status: 401, headers: noStoreHeaders })
    }
    const parsed = seoGenerateRequestSchema.safeParse(await req.json?.())
    if (!parsed.success) {
      return Response.json(
        { error: 'Nieprawidłowe dane' },
        { status: 400, headers: noStoreHeaders },
      )
    }
    const { collection, field, doc } = parsed.data
    const result =
      field === 'title'
        ? await buildMetaTitle(collection, doc, req)
        : buildMetaDescription(collection, doc)
    return Response.json({ result }, { headers: noStoreHeaders })
  },
}
