import { aiActionLabels, aiActions } from '@/lib/ai/types'
import { hiddenFromNonDevelopers, isDeveloper, nobody } from '@/payload/access'

import type { CollectionConfig, NumberField } from 'payload'

function tokenField(name: string, label: string): NumberField {
  return { name, label, type: 'number', required: true, defaultValue: 0, admin: { width: '25%' } }
}

export const AiUsage: CollectionConfig = {
  slug: 'ai-usage',
  labels: { singular: 'Użycie AI', plural: 'Użycie AI' },
  admin: {
    group: 'System',
    hidden: hiddenFromNonDevelopers,
    useAsTitle: 'model',
    defaultColumns: ['createdAt', 'action', 'user', 'inputTokens', 'outputTokens', 'model'],
    description: 'Każde użycie asystenta AI w panelu. Lista uzupełnia się sama.',
    components: {
      beforeListTable: ['/components/admin/ai/AiUsageSummary#AiUsageSummary'],
    },
  },
  defaultSort: '-createdAt',
  disableDuplicate: true,
  access: {
    read: isDeveloper,
    create: nobody,
    update: nobody,
    delete: nobody,
  },
  fields: [
    {
      name: 'action',
      label: 'Akcja',
      type: 'select',
      required: true,
      options: aiActions.map((value) => ({ value, label: aiActionLabels[value] })),
    },
    { name: 'user', label: 'Użytkownik', type: 'relationship', relationTo: 'users' },
    { name: 'model', label: 'Model', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        tokenField('inputTokens', 'Tokeny wejściowe'),
        tokenField('outputTokens', 'Tokeny wyjściowe'),
        tokenField('cacheReadTokens', 'Odczyt z pamięci podręcznej'),
        tokenField('cacheWriteTokens', 'Zapis do pamięci podręcznej'),
      ],
    },
    {
      name: 'limitTokens',
      label: 'Tokeny wliczone do limitu',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { description: 'Tokeny odczytane z pamięci podręcznej liczą się w 1/10.' },
    },
    { name: 'durationMs', label: 'Czas (ms)', type: 'number', required: true },
  ],
}
