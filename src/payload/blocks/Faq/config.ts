import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { simpleRichTextEditor } from '../shared/richTextEditor'

import type { Block } from 'payload'

export const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ', plural: 'FAQ' },
  imageAltText: 'Najczęstsze pytania w grupach, rozwijane odpowiedzi',
  fields: [
    eyebrowField(),
    {
      name: 'heading',
      label: 'Nagłówek (H2)',
      type: 'text',
    },
    {
      name: 'helperText',
      label: 'Tekst pomocniczy',
      type: 'textarea',
      defaultValue:
        'Nie znalazłeś/znalazłaś odpowiedzi? Zadzwoń pod {telefon} albo napisz na {email}.',
      admin: {
        description:
          'Wpisz {telefon} i {email} – w tych miejscach pojawi się pogrubiony telefon i e-mail z Ustawień globalnych.',
      },
    },
    {
      name: 'groups',
      label: 'Grupy pytań',
      labels: { singular: 'grupę', plural: 'grupy' },
      type: 'array',
      minRows: 1,
      admin: {
        components: {
          RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
        },
      },
      fields: [
        {
          name: 'name',
          label: 'Nazwa grupy',
          type: 'text',
          admin: {
            description:
              'Np. „Koszty”. Zostaw puste, jeśli pytań jest niewiele i nie trzeba ich grupować.',
          },
        },
        {
          name: 'questions',
          label: 'Pytania',
          labels: { singular: 'pytanie', plural: 'pytania' },
          type: 'array',
          minRows: 1,
          admin: {
            components: {
              RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
            },
          },
          fields: [
            {
              name: 'question',
              label: 'Pytanie',
              type: 'text',
              required: true,
            },
            {
              name: 'answer',
              label: 'Odpowiedź',
              type: 'richText',
              editor: simpleRichTextEditor,
              required: true,
            },
          ],
        },
      ],
    },
    anchorField(),
  ],
}
