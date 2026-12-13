import type { TextareaField } from 'payload'

export function reviewNoteField(): TextareaField {
  return {
    name: 'reviewNote',
    label: 'Notatka do weryfikacji',
    type: 'textarea',
    admin: {
      position: 'sidebar',
      condition: (data) => Boolean(data?.needsReview),
      description: 'Co trzeba sprawdzić albo zdecydować przed publikacją.',
    },
  }
}
