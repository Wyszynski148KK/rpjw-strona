import type { ImageData } from '@/types/blocks'
import type { Media } from '@/types/payload-types'

export type MediaSize = keyof NonNullable<Media['sizes']>

export function isMedia(value: number | Media | null | undefined): value is Media {
  return typeof value === 'object' && value !== null
}

const mediaFilePathPrefix = '/api/media/file/'

export function toMediaSrc(url: string): string {
  if (url.startsWith('/')) return url
  try {
    const parsed = new URL(url)
    return parsed.pathname.startsWith(mediaFilePathPrefix)
      ? `${parsed.pathname}${parsed.search}`
      : url
  } catch {
    return url
  }
}

export function getImage(
  media: number | Media | null | undefined,
  size?: MediaSize,
): ImageData | null {
  if (!isMedia(media)) return null
  const variant = size ? media.sizes?.[size] : undefined
  const src = variant?.url || media.url
  const width = (variant?.url && variant.width) || media.width
  const height = (variant?.url && variant.height) || media.height
  if (!src || !width || !height) return null
  return { src: toMediaSrc(src), width, height, alt: media.alt ?? '' }
}
