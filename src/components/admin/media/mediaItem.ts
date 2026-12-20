import { describeFile } from '@/lib/utils/fileSize'

import type { Media } from '@/types/payload-types'

export type MediaItem = {
  id: number
  filename: string
  alt: string
  thumbnailUrl: string | null
  before: string | null
  after: string | null
  webp: string | null
}

export function toMediaItem(media: Media): MediaItem {
  const { id, filename, alt, sizes, url } = media
  return {
    id,
    filename: filename ?? `Plik ${id}`,
    alt: alt?.trim() ?? '',
    thumbnailUrl: sizes?.thumbnail?.url ?? url ?? null,
    before: describeFile({
      width: media.originalWidth,
      height: media.originalHeight,
      mimeType: media.originalMimeType,
      filesize: media.originalFilesize,
    }),
    after: describeFile(media),
    webp: sizes?.hero ? describeFile(sizes.hero) : null,
  }
}
