import type { Block } from 'payload'

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Galeria', plural: 'Galerie' },
  imageAltText: 'Galeria zdjęć z biblioteki Media',
  fields: [
    {
      name: 'heading',
      label: 'Nagłówek (H2)',
      type: 'text',
    },
    {
      name: 'images',
      label: 'Zdjęcia',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      admin: {
        description:
          'Wybierz zdjęcia z biblioteki Media. Kolejność zmienisz, przeciągając miniatury.',
      },
    },
  ],
}
