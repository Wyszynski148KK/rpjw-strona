import { linkField } from '@/payload/fields/link'

import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { iconField } from '../shared/iconField'

import type { Block } from 'payload'

export const FeeFormsBlock: Block = {
  slug: 'feeForms',
  interfaceName: 'FeeFormsBlock',
  labels: { singular: 'Formy wynagrodzenia', plural: 'Formy wynagrodzenia' },
  imageAltText: 'Karty form wynagrodzenia z opisem, adresatem i ceną',
  fields: [
    eyebrowField(),
    { name: 'heading', label: 'Nagłówek (H2)', type: 'text' },
    { name: 'subtitle', label: 'Podtytuł', type: 'textarea' },
    {
      name: 'items',
      label: 'Karty',
      labels: { singular: 'kartę', plural: 'karty' },
      type: 'array',
      minRows: 1,
      admin: {
        components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
      },
      fields: [
        iconField(),
        {
          name: 'badge',
          label: 'Etykieta (opcjonalnie)',
          type: 'text',
          admin: { description: 'Np. „Najczęściej wybierane”.' },
        },
        { name: 'title', label: 'Tytuł', type: 'text', required: true },
        { name: 'text', label: 'Opis', type: 'textarea' },
        {
          name: 'audience',
          label: 'Dla kogo',
          type: 'textarea',
          admin: { description: 'Cały tekst, razem z „Dla kogo:”.' },
        },
        { name: 'price', label: 'Cena', type: 'text' },
        { name: 'priceNote', label: 'Pod ceną', type: 'textarea' },
        linkField({ name: 'link', label: 'Link (opcjonalnie)' }),
      ],
    },
    anchorField(),
  ],
}
