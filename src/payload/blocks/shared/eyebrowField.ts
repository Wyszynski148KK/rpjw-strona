import type { TextField } from 'payload'

export function eyebrowField(): TextField {
  return {
    name: 'eyebrow',
    label: 'Nadtytuł',
    type: 'text',
    admin: {
      description: 'Krótki napis wielkimi literami nad nagłówkiem, np. „Specjalizacje”.',
    },
  }
}
