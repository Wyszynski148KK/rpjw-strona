import type { TextField } from 'payload'

const anchorPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function anchorField(): TextField {
  return {
    name: 'anchor',
    label: 'Kotwica sekcji (opcjonalnie)',
    type: 'text',
    validate: (value: unknown) =>
      !value || (typeof value === 'string' && anchorPattern.test(value))
        ? true
        : 'Użyj małych liter, cyfr i myślników, np. „abonament”.',
    admin: {
      description:
        'Pozwala linkować do tej sekcji, np. /oferta#abonament. Małe litery bez polskich znaków.',
    },
  }
}
