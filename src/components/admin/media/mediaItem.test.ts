import { toMediaItem } from './mediaItem'

import type { Media } from '@/types/payload-types'

it('pokazuje rozmiar przed, po i wersję WebP', () => {
  const item = toMediaItem({
    id: 3,
    alt: ' ',
    filename: 'biuro.jpg',
    originalWidth: 5472,
    originalHeight: 3648,
    originalMimeType: 'image/jpeg',
    originalFilesize: 6_501_171,
    width: 2560,
    height: 1707,
    mimeType: 'image/jpeg',
    filesize: 1_048_576,
    sizes: { hero: { width: 1600, height: 1067, mimeType: 'image/webp', filesize: 120_000 } },
  } as Media)
  expect(item).toMatchObject({
    alt: '',
    before: '5472 × 3648 px · JPG · 6,2 MB',
    after: '2560 × 1707 px · JPG · 1 MB',
    webp: '1600 × 1067 px · WebP · 117 KB',
  })
})
