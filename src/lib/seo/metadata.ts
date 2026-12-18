import { getImage } from '@/lib/payload/media'
import { withoutPlaceholder } from '@/lib/utils/placeholder'
import { truncateAtWord } from '@/lib/utils/truncate'

import { getAbsoluteUrl } from './paths'
import { resolveRobotsMeta } from './robots'
import { applyTitleTemplate } from './titles'

import type { Media, SiteSetting } from '@/types/payload-types'
import type { Metadata } from 'next'

export const metaDescriptionMaxLength = 160

export type SeoMetaSource = {
  title?: string | null
  description?: string | null
  image?: number | Media | null
  canonical?: string | null
  noindex?: boolean | null
}

export type ArticleMetadata = {
  publishedTime?: string | null
  modifiedTime?: string | null
}

export type BuildMetadataInput = {
  path: string
  fallbackTitle: string
  fallbackDescription?: string | null
  meta?: SeoMetaSource | null
  settings?: Pick<SiteSetting, 'officeName' | 'defaultSeo'> | null
  noindex?: boolean
  article?: ArticleMetadata
}

export function resolveCanonical(canonical: string | null | undefined, path: string): string {
  const value = canonical?.trim()
  if (!value) return getAbsoluteUrl(path)
  if (value.startsWith('/'))
    return getAbsoluteUrl(value === '/' ? value : value.replace(/\/+$/, ''))
  return value.replace(/\/+$/, '')
}

function resolveDescription(candidates: (string | null | undefined)[]): string | undefined {
  const description = candidates.map(withoutPlaceholder).find(Boolean)
  return description ? truncateAtWord(description, metaDescriptionMaxLength) : undefined
}

function resolveOpenGraphImages(
  meta: SeoMetaSource | null | undefined,
  settings: BuildMetadataInput['settings'],
) {
  const image = getImage(meta?.image, 'og') ?? getImage(settings?.defaultSeo?.ogImage, 'og')
  if (!image) return {}
  return {
    images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }],
  }
}

export function buildMetadata({
  path,
  fallbackTitle,
  fallbackDescription,
  meta,
  settings,
  noindex = false,
  article,
}: BuildMetadataInput): Metadata {
  const title =
    meta?.title?.trim() || applyTitleTemplate(fallbackTitle, settings?.defaultSeo?.titleTemplate)
  const description = resolveDescription([
    meta?.description,
    fallbackDescription,
    settings?.defaultSeo?.description,
  ])
  const canonical = resolveCanonical(meta?.canonical, path)
  const openGraph = {
    locale: 'pl_PL',
    url: canonical,
    title,
    description,
    siteName: settings?.officeName || undefined,
    ...resolveOpenGraphImages(meta, settings),
  }

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: article
      ? {
          ...openGraph,
          type: 'article',
          publishedTime: article.publishedTime ?? undefined,
          modifiedTime: article.modifiedTime ?? undefined,
        }
      : { ...openGraph, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
    robots: resolveRobotsMeta(noindex || Boolean(meta?.noindex)),
  }
}
