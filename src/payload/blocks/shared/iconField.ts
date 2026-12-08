import { iconNames, specializationIconNames } from '@/components/ui/Icon/icons'

import type { SelectField } from 'payload'

type IconFieldOptions = {
  name?: string
  label?: string
  required?: boolean
  description?: string
  set?: 'all' | 'specializations'
}

export function iconField({
  name = 'icon',
  label = 'Ikona',
  required = false,
  description = 'Kliknij ikonę, aby ją wybrać.',
  set = 'all',
}: IconFieldOptions = {}): SelectField {
  const names = set === 'specializations' ? specializationIconNames : iconNames
  return {
    name,
    label,
    type: 'select',
    required,
    options: names.map((icon) => ({ label: icon, value: icon })),
    admin: {
      description,
      components: {
        Field: '/components/admin/IconPickerField#IconPickerField',
      },
    },
  }
}
