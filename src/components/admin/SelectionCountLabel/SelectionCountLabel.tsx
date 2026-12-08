'use client'

import { useFormFields } from '@payloadcms/ui'

import styles from './SelectionCountLabel.module.css'

export type SelectionCountLabelProps = {
  path?: string
  label: string
  max: number
}

export function getSelectionCount(value: unknown): number {
  if (Array.isArray(value)) return value.length
  return value === null || value === undefined || value === '' ? 0 : 1
}

export function SelectionCountLabel({ path = '', label, max }: SelectionCountLabelProps) {
  const count = useFormFields(([fields]) => getSelectionCount(fields[path]?.value))
  return (
    <span className={styles.label}>
      <span>{label}</span>
      <span className={styles.count}>
        (wybrano {count} z {max})
      </span>
    </span>
  )
}
