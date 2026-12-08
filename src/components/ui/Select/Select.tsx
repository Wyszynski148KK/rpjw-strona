'use client'

import { controlStyles, useControlProps } from '@/components/ui/Input'
import { cx } from '@/lib/utils/cx'

import type { Ref, SelectHTMLAttributes } from 'react'

export type SelectOption = { value: string; label: string }

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: SelectOption[]
  placeholder?: string
  invalid?: boolean
  ref?: Ref<HTMLSelectElement>
}

export function Select({ options, placeholder, invalid, className, ...rest }: SelectProps) {
  const { isInvalid, controlProps } = useControlProps(rest, invalid)
  return (
    <select
      className={cx(controlStyles.control, controlStyles.select, isInvalid && controlStyles.invalid, className)}
      {...controlProps}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
