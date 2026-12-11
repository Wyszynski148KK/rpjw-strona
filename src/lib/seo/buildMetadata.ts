import { getImage } from '@/lib/payload/media'
import { applyTitleTemplate } from '@/payload/plugins/seoGenerators'

import { getAbsoluteUrl } from './paths'
import { resolveRobotsMeta } from './robots'

import type { Media, SiteSetting } from '@/types/payload-types'
import type { Metadata } from 'next'

export type SeoMetaSource = {
  title?: string | null
  description?: string | null
  image?: number | Media | null
  canonical?: string | null
  noindex?: boolean | null
}

export type BuildMetadataInput = {
  path: string
  fallbackTitle: string
  fallbackDescription?: string | null
  meta?: SeoMetaSource | null
  settings?: Pick<SiteSetting, 'officeName' | 'defaultSeo'> | null
  noindex?: boolean
}

function resolveCanonical(canonical: string | null | undefined, path: string): string {
  const value = canonical?.trim()
  if (!value) return getAbsoluteUrl(path)
  if (value.startsWith('/')) return getAbsoluteUrl(value)
  return value
}

export function buildMetadata({
  path,
  fallbackTitle,
  fallbackDescription,
  meta,
  settings,
  noindex = false,
}: BuildMetadataInput): Metadata {
  const title =
    meta?.title?.trim() || applyTitleTemplate(fallbackTitle, settings?.defaultSeo?.titleTemplate)
  const description =
    meta?.description?.trim() ||
    fallbackDescription?.trim() ||
    settings?.defaultSeo?.description ||
    undefined
  const canonical = resolveCanonical(meta?.canonical, path)
  const image = getImage(meta?.image, 'og') ?? getImage(settings?.defaultSeo?.ogImage, 'og')
  const isNoindex = noindex || Boolean(meta?.noindex)

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'pl_PL',
      url: canonical,
      title,
      description,
      siteName: settings?.officeName || undefined,
      images: image
        ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }]
        : undefined,
    },
    robots: resolveRobotsMeta(isNoindex),
  }
}
