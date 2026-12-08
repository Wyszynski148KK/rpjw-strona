'use client'

import { joinIds, useFieldContext } from '@/components/ui/Field'

type ControlAttributes = {
  id?: string
  required?: boolean
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
  'aria-describedby'?: string
}

export function useControlProps<T extends ControlAttributes>(props: T, invalid?: boolean) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false

  return {
    isInvalid,
    controlProps: {
      ...props,
      id: props.id ?? field?.id,
      required: props.required ?? field?.required,
      'aria-invalid': isInvalid || undefined,
      'aria-describedby': joinIds(field?.describedBy, props['aria-describedby']),
    },
  }
}
