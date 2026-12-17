import { linkField } from '@/payload/fields/link'

import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { simpleRichTextEditor } from '../shared/richTextEditor'

import type { Block } from 'payload'

export const TextBlock: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  labels: { singular: 'Tekst', plural: 'Teksty' },
  imageAltText: 'Sekcja z nagłówkiem, tekstem i opcjonalnym zdjęciem',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'variant',
          label: 'Wariant',
          type: 'select',
          defaultValue: 'plain',
          required: true,
          options: [
            { label: 'Zwykły', value: 'plain' },
            { label: 'Ze zdjęciem', value: 'withImage' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'background',
          label: 'Tło',
          type: 'select',
          defaultValue: 'white',
          required: true,
          options: [
            { label: 'Białe', value: 'white' },
            { label: 'Ciemne', value: 'dark' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    eyebrowField(),
    {
      name: 'heading',
      label: 'Nagłówek (H2)',
      type: 'text',
    },
    {
      name: 'content',
      label: 'Tekst',
      type: 'richText',
      editor: simpleRichTextEditor,
    },
    linkField({ name: 'button', label: 'Przycisk (opcjonalnie)' }),
    {
      name: 'image',
      label: 'Zdjęcie',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'withImage',
        description: 'Zdjęcie w proporcjach 4:5, wyświetlane obok tekstu.',
      },
    },
    anchorField(),
  ],
}
