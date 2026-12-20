import { settingsTokensHelp } from '@/lib/utils/settingsTokens'
import { aiTextarea } from '@/payload/fields/aiTextarea'
import { linkFields } from '@/payload/fields/link'

import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { iconField } from '../shared/iconField'

import type { Block } from 'payload'

export const CtaBlock: Block = {
  slug: 'cta',
  interfaceName: 'CtaBlock',
  labels: { singular: 'CTA', plural: 'CTA' },
  imageAltText: 'Wezwanie do działania z przyciskami, opcjonalnie z krokami rezerwacji',
  fields: [
    {
      name: 'variant',
      label: 'Wariant',
      type: 'select',
      required: true,
      defaultValue: 'dark',
      options: [
        { label: 'Jasny', value: 'light' },
        { label: 'Ciemny', value: 'dark' },
        { label: 'Rezerwacja (kroki i kafelki)', value: 'booking' },
      ],
    },
    eyebrowField(),
    {
      name: 'heading',
      label: 'Nagłówek (H2)',
      type: 'text',
      required: true,
    },
    aiTextarea({
      name: 'text',
      label: 'Tekst',
      type: 'textarea',
    }),
    {
      name: 'steps',
      label: 'Kroki',
      labels: { singular: 'krok', plural: 'kroki' },
      type: 'array',
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'booking',
        components: {
          RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
        },
      },
      fields: [
        { name: 'title', label: 'Nazwa kroku', type: 'text', required: true },
        aiTextarea({ name: 'text', label: 'Opis kroku', type: 'textarea' }),
      ],
    },
    {
      name: 'tiles',
      label: 'Kafelki',
      labels: { singular: 'kafelek', plural: 'kafelki' },
      type: 'array',
      maxRows: 4,
      admin: {
        description: `Do 4 kafelków z ikoną. ${settingsTokensHelp}`,
        components: {
          RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
        },
      },
      fields: [
        iconField(),
        { name: 'title', label: 'Tytuł', type: 'text', required: true },
        { name: 'text', label: 'Tekst', type: 'text' },
      ],
    },
    {
      name: 'buttons',
      label: 'Przyciski',
      labels: { singular: 'przycisk', plural: 'przyciski' },
      type: 'array',
      maxRows: 3,
      admin: {
        description: 'Do 3 przycisków. Pierwszy jest złoty, kolejne obramowane.',
        components: {
          RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
        },
      },
      fields: linkFields({ required: true }),
    },
    anchorField(),
  ],
}
