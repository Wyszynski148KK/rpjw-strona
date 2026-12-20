import { aiStylePrivacyNotice } from '@/config/ai'
import { isAdmin } from '@/payload/access'

import { copyPostText } from './hooks/copyPostText'
import { sampleFields } from './sampleFields'

import type { GlobalConfig, RelationshipField } from 'payload'

function excludedField(
  name: string,
  label: string,
  relationTo: 'pages' | 'specializations',
): RelationshipField {
  return { name, label, type: 'relationship', relationTo, hasMany: true, admin: { hidden: true } }
}

export const AiStyle: GlobalConfig = {
  slug: 'ai-style',
  label: 'Styl autora',
  admin: {
    group: 'System',
    description: aiStylePrivacyNotice,
  },
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  hooks: {
    beforeValidate: [copyPostText],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'enabled',
          label: 'Pisz moim stylem',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            width: '50%',
            description: 'Działa, gdy jest co najmniej jedna próbka albo opis stylu.',
          },
        },
        {
          name: 'learnFromSite',
          label: 'Ucz się z tekstów na stronie',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            width: '50%',
            description:
              'Wzorem są opublikowane i sprawdzone teksty stron i specjalizacji. Odświeżają się same.',
          },
        },
      ],
    },
    {
      name: 'samplesUsage',
      type: 'ui',
      admin: {
        components: { Field: '/components/admin/ai/AiSamplesUsage#AiSamplesUsage' },
      },
    },
    {
      name: 'samples',
      label: 'Próbki tekstów',
      labels: { singular: 'próbkę', plural: 'próbki' },
      type: 'array',
      admin: {
        initCollapsed: true,
        description:
          'Najlepiej 3–5 tekstów różnej długości, które dobrze oddają Twój sposób pisania.',
        components: { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' },
      },
      fields: sampleFields,
    },
    {
      name: 'siteSamples',
      type: 'ui',
      admin: {
        condition: (data) => data?.learnFromSite !== false,
        components: { Field: '/components/admin/ai/AiSiteSamples#AiSiteSamples' },
      },
    },
    excludedField('excludedPages', 'Pominięte strony', 'pages'),
    excludedField('excludedSpecializations', 'Pominięte specjalizacje', 'specializations'),
    {
      name: 'styleDescription',
      label: 'Opis stylu',
      type: 'textarea',
      admin: {
        rows: 14,
        description:
          'Możesz go poprawić własnymi słowami, np. „Zwracam się do czytelnika na Ty”, „Unikam łaciny”.',
        components: { beforeInput: ['/components/admin/ai/AiStyleAnalyzer#AiStyleAnalyzer'] },
      },
    },
  ],
}
