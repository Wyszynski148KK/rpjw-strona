import { aiSampleMaxLength } from '@/config/ai'

import type { Field } from 'payload'

type SampleSource = { post?: unknown }

function hasPost(siblingData: unknown): boolean {
  return Boolean((siblingData as SampleSource | undefined)?.post)
}

function hasText(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

export const sampleFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'title',
        label: 'Tytuł',
        type: 'text',
        admin: { width: '60%' },
        validate: (value: unknown, { siblingData }: { siblingData: unknown }) =>
          hasText(value) || hasPost(siblingData) ? true : 'Wpisz tytuł próbki.',
      },
      {
        name: 'kind',
        label: 'Rodzaj',
        type: 'select',
        required: true,
        defaultValue: 'post',
        admin: { width: '40%' },
        options: [
          { label: 'Wpis na blog', value: 'post' },
          { label: 'Opis specjalizacji', value: 'specialization' },
          { label: 'Inne', value: 'other' },
        ],
      },
    ],
  },
  {
    name: 'post',
    label: 'Wybierz wpis z bloga (zamiast wklejania)',
    type: 'relationship',
    relationTo: 'posts',
    filterOptions: {
      or: [{ aiGenerated: { not_equals: true } }, { aiVerified: { equals: true } }],
    },
    admin: {
      description:
        'Zostaw puste pole „Tekst” – treść wpisu skopiuje się przy zapisie (początek wpisu, do 6 000 znaków).',
    },
  },
  {
    name: 'text',
    label: 'Tekst',
    type: 'textarea',
    validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
      if (typeof value === 'string' && value.length > aiSampleMaxLength) {
        return `Tekst ma ${value.length} znaków, a limit to ${aiSampleMaxLength}. Podziel go na dwie próbki.`
      }
      return hasText(value) || hasPost(siblingData)
        ? true
        : 'Wklej tekst albo wybierz wpis z bloga.'
    },
    admin: {
      rows: 8,
      components: { afterInput: ['/components/admin/ai/AiSampleCounter#AiSampleCounter'] },
    },
  },
  {
    name: 'active',
    label: 'Używaj jako wzór',
    type: 'checkbox',
    defaultValue: true,
  },
  {
    name: 'seedKey',
    type: 'text',
    admin: { hidden: true },
  },
]
