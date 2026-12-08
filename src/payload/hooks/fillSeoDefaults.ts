import { buildMetaDescription, buildMetaTitle } from '@/payload/plugins/seoGenerators'

import type { RoutableCollection } from '@/lib/seo/paths'
import type { SeoDoc } from '@/payload/plugins/seoGenerators'
import type { CollectionBeforeChangeHook } from 'payload'

type SeoMeta = { title?: string | null; description?: string | null; [key: string]: unknown }

type SeoData = SeoDoc & {
  id: number | string
  meta?: SeoMeta | null
}

export function fillSeoDefaults(
  collection: RoutableCollection,
): CollectionBeforeChangeHook<SeoData> {
  return async ({ data, req }) => {
    const meta = data.meta ?? {}
    if (meta.title && meta.description) return data
    const title = meta.title || (await buildMetaTitle(collection, data, req)) || meta.title
    const description =
      meta.description || buildMetaDescription(collection, data) || meta.description
    return { ...data, meta: { ...meta, title, description } }
  }
}
