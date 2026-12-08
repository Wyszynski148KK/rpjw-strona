import type { CheckboxField } from 'payload'

export function needsReviewField(): CheckboxField {
  return {
    name: 'needsReview',
    label: 'Treść do weryfikacji',
    type: 'checkbox',
    defaultValue: false,
    admin: {
      position: 'sidebar',
      description:
        'Zaznaczone = tekst zawiera fragmenty do uzupełnienia lub sprawdzenia (np. „[DO UZUPEŁNIENIA PRZEZ KLIENTA]”). Odznacz po poprawieniu treści.',
    },
  }
}
