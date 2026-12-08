import { anyone, isAdmin } from '@/payload/access'
import { linkFields } from '@/payload/fields/link'
import { revalidateGlobal } from '@/payload/hooks/revalidatePage'

import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Stopka',
  admin: {
    group: 'System',
    description:
      'Opis kancelarii, kolumny linków i linki prawne w stopce. Dane kontaktowe pochodzą z Ustawień globalnych.',
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateGlobal('footer')],
  },
  fields: [
    {
      name: 'description',
      label: 'Opis kancelarii',
      type: 'textarea',
    },
    {
      name: 'columns',
      label: 'Kolumny linków',
      labels: { singular: 'kolumnę', plural: 'kolumny' },
      type: 'array',
      maxRows: 3,
      admin: {
        description:
          'Kolumny „Specjalizacje” i „Kontakt” stopka tworzy sama – tu dodajesz pozostałe, np. „Kancelaria”.',
        components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
      },
      fields: [
        { name: 'heading', label: 'Nagłówek kolumny', type: 'text', required: true },
        {
          name: 'links',
          label: 'Linki',
          labels: { singular: 'link', plural: 'linki' },
          type: 'array',
          admin: {
            components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
          },
          fields: linkFields({ required: true }),
        },
      ],
    },
    {
      name: 'legalLinks',
      label: 'Linki prawne',
      labels: { singular: 'link', plural: 'linki' },
      type: 'array',
      admin: {
        description:
          'Np. Regulamin, Polityka prywatności. Przycisk „Ustawienia cookies” dodaje się sam.',
        components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
      },
      fields: linkFields({ required: true }),
    },
  ],
}
