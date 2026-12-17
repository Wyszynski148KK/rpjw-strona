import { settingsTokensHelp } from '@/lib/utils/settingsTokens'

import type { Block } from 'payload'

export const OfficeDetailsBlock: Block = {
  slug: 'officeDetails',
  interfaceName: 'OfficeDetailsBlock',
  labels: { singular: 'Dane kancelarii (pasek)', plural: 'Dane kancelarii (pasek)' },
  imageAltText: 'Wąski pasek z danymi kancelarii i informacją o wpisie na listę radców prawnych',
  fields: [
    {
      name: 'text',
      label: 'Tekst',
      type: 'textarea',
      required: true,
      admin: { description: settingsTokensHelp },
    },
  ],
}
