import { isValidSlug, slugify } from '@/lib/utils/slugify'

import type { FieldHook, TextField, TextFieldSingleValidation } from 'payload'

type SlugFieldOptions = {
  sourceField?: string
  urlPrefix?: string
  description?: string
}

const formatSlug =
  (sourceField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim().length > 0) return slugify(value)
    const source = data?.[sourceField] ?? originalDoc?.[sourceField]
    return typeof source === 'string' ? slugify(source) : value
  }

export const validateSlug: TextFieldSingleValidation = (value) => {
  if (!value) return 'Podaj adres strony. Powstaje automatycznie z tytułu – możesz go zmienić.'
  if (!isValidSlug(value)) {
    return 'Adres może zawierać tylko małe litery bez polskich znaków, cyfry i pojedyncze myślniki.'
  }
  return true
}

export function slugField({
  sourceField = 'title',
  urlPrefix = '',
  description = 'Część adresu strony. Tworzy się sama z tytułu; zmiana adresu opublikowanej strony automatycznie doda przekierowanie 301 ze starego adresu.',
}: SlugFieldOptions = {}): TextField {
  return {
    name: 'slug',
    label: 'Adres (slug)',
    type: 'text',
    index: true,
    unique: true,
    required: true,
    validate: validateSlug,
    hooks: {
      beforeValidate: [formatSlug(sourceField)],
    },
    admin: {
      position: 'sidebar',
      description,
      components: {
        Field: {
          path: '/components/admin/SlugField#SlugField',
          clientProps: { sourceField, urlPrefix },
        },
      },
    },
  }
}
