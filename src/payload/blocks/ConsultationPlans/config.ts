import { linkField } from '@/payload/fields/link'

import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { simpleRichTextEditor } from '../shared/richTextEditor'

import type { Block } from 'payload'

const rowLabel = { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' }

const textList = (name: string, label: string, description?: string) => ({
  name,
  label,
  labels: { singular: 'punkt', plural: 'punkty' },
  type: 'array' as const,
  admin: { description },
  fields: [{ name: 'text', label: 'Punkt', type: 'textarea' as const, required: true }],
})

export const ConsultationPlansBlock: Block = {
  slug: 'consultationPlans',
  interfaceName: 'ConsultationPlansBlock',
  labels: { singular: 'Warianty porady', plural: 'Warianty porady' },
  imageAltText: 'Porównanie wariantów porady prawnej z ceną, zakresem i warunkami',
  fields: [
    eyebrowField(),
    { name: 'heading', label: 'Nagłówek (H2, opcjonalnie)', type: 'text' },
    {
      name: 'plans',
      label: 'Warianty',
      labels: { singular: 'wariant', plural: 'warianty' },
      type: 'array',
      minRows: 1,
      maxRows: 3,
      admin: { components: rowLabel },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Nazwa', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'featured',
              label: 'Wyróżniony (złota ramka)',
              type: 'checkbox',
              defaultValue: false,
              admin: { width: '50%' },
            },
          ],
        },
        { name: 'badge', label: 'Etykieta nad nazwą (opcjonalnie)', type: 'text' },
        {
          type: 'row',
          fields: [
            {
              name: 'price',
              label: 'Cena',
              type: 'text',
              required: true,
              admin: { width: '50%', description: 'Np. „355 zł brutto”.' },
            },
            {
              name: 'priceNote',
              label: 'Pod ceną',
              type: 'text',
              admin: {
                width: '50%',
                description: 'Np. „288,62 zł netto · spotkanie do 1 godziny”.',
              },
            },
          ],
        },
        textList('includes', 'Co obejmuje'),
        textList(
          'whenToChoose',
          'Kiedy wybrać',
          'Pierwsza część rozwijanej sekcji „Kiedy wybrać i warunki”.',
        ),
        {
          name: 'notes',
          label: 'Warunki i uwagi',
          labels: { singular: 'uwagę', plural: 'uwagi' },
          type: 'array',
          admin: { components: rowLabel },
          fields: [
            {
              name: 'tone',
              label: 'Wygląd',
              type: 'select',
              required: true,
              defaultValue: 'info',
              options: [
                { label: 'Ostrzeżenie (czerwona ramka)', value: 'warning' },
                { label: 'Wyróżnienie (złota ramka)', value: 'highlight' },
                { label: 'Zwykła uwaga', value: 'info' },
              ],
            },
            {
              name: 'text',
              label: 'Treść',
              type: 'richText',
              editor: simpleRichTextEditor,
              required: true,
            },
          ],
        },
        linkField({ name: 'button', label: 'Przycisk' }),
      ],
    },
    {
      name: 'commonNote',
      label: 'Tekst pod wariantami',
      type: 'textarea',
      admin: { description: 'Informacja wspólna dla wszystkich wariantów.' },
    },
    anchorField(),
  ],
}
