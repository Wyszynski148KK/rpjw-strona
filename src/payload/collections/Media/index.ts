import { ensureMediaDir } from '@/config/media'
import { anyone, isAdminOrEditor } from '@/payload/access'

import { captureOriginalFile, storeOriginalFile } from './hooks/recordOriginalFile'

import type { CollectionConfig, ImageSize } from 'payload'

const maxFileSize = 10 * 1024 * 1024

const webp = { format: 'webp', options: { quality: 80 } } as const
const avif = { format: 'avif', options: { quality: 60 } } as const

function sizePair(name: string, size: Omit<ImageSize, 'name' | 'formatOptions'>): ImageSize[] {
  return [
    { ...size, name, formatOptions: webp, withoutEnlargement: true },
    { ...size, name: `${name}Avif`, formatOptions: avif, withoutEnlargement: true },
  ]
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Plik',
    plural: 'Media',
  },
  admin: {
    group: 'Treści',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'filesize', 'updatedAt'],
    components: {
      views: { list: { Component: '/components/admin/media/MediaView#MediaView' } },
    },
    description:
      'Zdjęcia i grafiki strony. Przeciągnij pliki JPG, PNG, WebP lub AVIF (do 10 MB). Duże zdjęcia zmniejszamy automatycznie do 2560 px.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeOperation: [captureOriginalFile],
    beforeChange: [storeOriginalFile],
  },
  upload: {
    staticDir: ensureMediaDir(),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    bulkUpload: true,
    focalPoint: true,
    resizeOptions: {
      width: 2560,
      height: 2560,
      fit: 'inside',
      withoutEnlargement: true,
    },
    imageSizes: [
      ...sizePair('thumbnail', { width: 400, height: 300, fit: 'cover' }),
      ...sizePair('card', { width: 800, height: 600, fit: 'cover' }),
      ...sizePair('hero', { width: 1600, height: undefined, fit: 'inside' }),
      ...sizePair('portrait', { width: 1040, height: 1300, fit: 'cover' }),
      ...sizePair('og', { width: 1200, height: 630, fit: 'cover' }),
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      label: 'Tekst alternatywny (opis zdjęcia)',
      type: 'text',
      required: true,
      admin: {
        description:
          'Opisz krótko, co widać na zdjęciu, np. „Jerzy Wyszyński przy biurku w kancelarii”. Bez opisu nie da się zapisać pliku – opis pomaga osobom niewidomym i Google.',
      },
    },
    {
      type: 'collapsible',
      label: 'Optymalizacja pliku',
      admin: { initCollapsed: true, position: 'sidebar' },
      fields: [
        {
          name: 'originalFilesize',
          label: 'Rozmiar przed optymalizacją (bajty)',
          type: 'number',
          admin: { readOnly: true },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'originalWidth',
              label: 'Szerokość oryginału (px)',
              type: 'number',
              admin: { readOnly: true, width: '50%' },
            },
            {
              name: 'originalHeight',
              label: 'Wysokość oryginału (px)',
              type: 'number',
              admin: { readOnly: true, width: '50%' },
            },
          ],
        },
        {
          name: 'originalMimeType',
          label: 'Format oryginału',
          type: 'text',
          admin: { readOnly: true },
        },
      ],
    },
  ],
}

export const mediaMaxFileSize = maxFileSize
