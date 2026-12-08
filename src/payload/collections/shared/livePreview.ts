import { getAbsoluteUrl, getDocumentPath } from '@/lib/seo/paths'

import type { RoutableCollection } from '@/lib/seo/paths'
import type { LivePreviewConfig } from 'payload'

export const livePreviewBreakpoints: NonNullable<LivePreviewConfig['breakpoints']> = [
  { name: 'phone', label: 'Telefon', width: 390, height: 844 },
  { name: 'tablet', label: 'Tablet', width: 834, height: 1112 },
  { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
]

export function livePreviewFor(collection: RoutableCollection): LivePreviewConfig {
  return {
    url: ({ data }) =>
      getAbsoluteUrl(
        getDocumentPath(collection, typeof data?.slug === 'string' ? data.slug : null),
      ),
    breakpoints: livePreviewBreakpoints,
  }
}
