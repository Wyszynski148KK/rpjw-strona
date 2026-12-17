import { linkFields } from '@/payload/fields/link'

import type { Field } from 'payload'

const rowLabel = { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' }

export const pageHeaderExtrasFields: Field[] = [
  {
    name: 'buttons',
    label: 'Przyciski pod tekstem (opcjonalnie)',
    labels: { singular: 'przycisk', plural: 'przyciski' },
    type: 'array',
    maxRows: 2,
    admin: {
      description: 'Do 2 przycisków. Pierwszy jest złoty, drugi obramowany.',
      components: rowLabel,
    },
    fields: linkFields({ required: true }),
  },
  {
    name: 'priceCard',
    label: 'Ramka z cenami obok nagłówka (opcjonalnie)',
    type: 'group',
    admin: { description: 'Pokazuje się zamiast zdjęcia, gdy dodasz co najmniej jedną cenę.' },
    fields: [
      { name: 'label', label: 'Nadtytuł ramki', type: 'text' },
      {
        name: 'rows',
        label: 'Ceny',
        labels: { singular: 'cenę', plural: 'ceny' },
        type: 'array',
        admin: { components: rowLabel },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'name',
                label: 'Nazwa',
                type: 'text',
                required: true,
                admin: { width: '50%' },
              },
              { name: 'detail', label: 'Opis pod nazwą', type: 'text', admin: { width: '50%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'price',
                label: 'Cena',
                type: 'text',
                required: true,
                admin: { width: '50%' },
              },
              { name: 'priceNote', label: 'Pod ceną', type: 'text', admin: { width: '50%' } },
            ],
          },
        ],
      },
      {
        name: 'points',
        label: 'Punkty pod cenami',
        labels: { singular: 'punkt', plural: 'punkty' },
        type: 'array',
        fields: [{ name: 'text', label: 'Punkt', type: 'textarea', required: true }],
      },
      {
        name: 'link',
        label: 'Link na dole ramki',
        type: 'group',
        fields: linkFields(),
      },
    ],
  },
]
