import type { CheckboxField } from 'payload'

export function aiReviewFields(): CheckboxField[] {
  return [
    {
      name: 'aiGenerated',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      name: 'aiVerified',
      label: 'Treść sprawdzona',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Zaznacz po przeczytaniu tekstu przygotowanego z pomocą asystenta AI. Bez tego zaznaczenia tekstu z AI nie da się opublikować.',
      },
    },
  ]
}
