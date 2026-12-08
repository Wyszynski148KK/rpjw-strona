import type { PluralForms } from '@/lib/utils/plural'
import type { ArrayField, Field } from 'payload'

type CountedArrayOptions = {
  name: string
  label: string
  singular: string
  plural: string
  countForms: PluralForms
  fields: Field[]
  description?: string
}

export function countedArray({
  name,
  label,
  singular,
  plural,
  countForms,
  fields,
  description,
}: CountedArrayOptions): ArrayField {
  return {
    name,
    label,
    labels: { singular, plural },
    type: 'array',
    admin: {
      initCollapsed: false,
      description,
      components: {
        Label: {
          path: '/components/admin/ArrayCountLabel#ArrayCountLabel',
          clientProps: { label, countForms: [...countForms] },
        },
        Description: {
          path: '/components/admin/EmptyArrayNotice#EmptyArrayNotice',
          clientProps: { description: description ?? '' },
        },
        RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
      },
    },
    fields,
  }
}
