import { settingsTokensHelp } from '@/lib/utils/settingsTokens'
import { anyone, isAdmin } from '@/payload/access'
import { linkField, linkFields } from '@/payload/fields/link'
import { revalidateGlobal } from '@/payload/hooks/revalidatePage'

import type { GlobalConfig } from 'payload'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Nawigacja',
  admin: {
    group: 'System',
    description:
      'Menu górne strony. Lista specjalizacji w menu tworzy się sama z sekcji Specjalizacje.',
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateGlobal('navigation')],
  },
  fields: [
    {
      name: 'menuItems',
      label: 'Pozycje menu',
      labels: { singular: 'pozycję', plural: 'pozycje' },
      type: 'array',
      admin: {
        components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
      },
      fields: [
        ...linkFields({ required: true }),
        {
          name: 'showSpecializations',
          label: 'Rozwijaj listę specjalizacji (mega menu)',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    linkField({
      name: 'cta',
      label: 'Przycisk w nagłówku',
      required: true,
      defaultLabel: 'Umów spotkanie',
    }),
    {
      name: 'megaMenuFooterText',
      label: 'Tekst stopki mega menu',
      type: 'text',
      admin: { description: settingsTokensHelp },
    },
    linkField({
      name: 'megaMenuLink',
      label: 'Link w stopce mega menu',
      defaultLabel: 'Wszystkie specjalizacje →',
    }),
  ],
}
