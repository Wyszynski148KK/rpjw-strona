import { aiTextarea } from '@/payload/fields/aiTextarea'
import { linkField } from '@/payload/fields/link'

import { eyebrowField } from '../shared/eyebrowField'

import type { Block } from 'payload'

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Hero' },
  imageAltText: 'Sekcja powitalna z nagłówkiem H1, przyciskami i portretem',
  fields: [
    eyebrowField(),
    {
      name: 'heading',
      label: 'Nagłówek (H1)',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Główny nagłówek strony. Na stronie może być tylko jeden taki nagłówek.',
      },
    },
    {
      name: 'headingHighlight',
      label: 'Wyróżniony fragment nagłówka',
      type: 'textarea',
      admin: { description: 'Dalsza część nagłówka wyświetlana złotą kursywą, zaraz po nagłówku.' },
    },
    aiTextarea({
      name: 'lead',
      label: 'Tekst wprowadzający',
      type: 'textarea',
    }),
    linkField({
      name: 'primaryButton',
      label: 'Przycisk główny',
      required: true,
      defaultLabel: 'Umów spotkanie online',
    }),
    {
      type: 'row',
      fields: [
        {
          name: 'showPhone',
          label: 'Pokaż przycisk z telefonem',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '33%', description: 'Numer z Ustawień globalnych.' },
        },
        {
          name: 'showEmail',
          label: 'Pokaż przycisk z e-mailem',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '33%', description: 'Adres z Ustawień globalnych.' },
        },
        {
          name: 'showCopyEmail',
          label: 'Pokaż „Kopiuj e-mail”',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            width: '33%',
            condition: (_, siblingData) => Boolean(siblingData?.showEmail),
          },
        },
      ],
    },
    {
      name: 'portrait',
      label: 'Portret',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Zdjęcie pionowe, najlepiej 1040 × 1300 px. Ładuje się jako pierwsze na stronie.',
      },
    },
  ],
}
