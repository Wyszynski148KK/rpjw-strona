import { getPreviewUrl } from '@/lib/security/previewPath'
import { getAbsoluteUrl, getDocumentPath } from '@/lib/seo/paths'

import type { RoutableCollection } from '@/lib/seo/paths'
import type { LivePreviewConfig } from 'payload'

export const livePreviewBreakpoints: NonNullable<LivePreviewConfig['breakpoints']> = [
  { name: 'phone', label: 'Telefon', width: 390, height: 844 },
  { name: 'tablet', label: 'Tablet', width: 834, height: 1112 },
  { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
]

export function previewUrlFor(collection: RoutableCollection, slug: unknown): string {
  return getAbsoluteUrl(
    getPreviewUrl(getDocumentPath(collection, typeof slug === 'string' ? slug : null)),
  )
}

export function livePreviewFor(collection: RoutableCollection): LivePreviewConfig {
  return {
    url: ({ data }) => previewUrlFor(collection, data?.slug),
    breakpoints: livePreviewBreakpoints,
  }
}
