'use client'

import { useFormFields } from '@payloadcms/ui'

import { formatCount } from '@/lib/utils/plural'

import styles from './ArrayCountLabel.module.css'

import type { PluralForms } from '@/lib/utils/plural'

export type ArrayCountLabelProps = {
  path?: string
  label: string
  countForms: PluralForms
}

export function getArrayRowCount(
  fieldState: { value?: unknown; rows?: unknown[] } | undefined,
): number {
  if (Array.isArray(fieldState?.rows)) return fieldState.rows.length
  if (typeof fieldState?.value === 'number') return fieldState.value
  if (Array.isArray(fieldState?.value)) return fieldState.value.length
  return 0
}

export function ArrayCountLabel({ path = '', label, countForms }: ArrayCountLabelProps) {
  const count = useFormFields(([fields]) => getArrayRowCount(fields[path]))
  return (
    <span className={styles.label}>
      <span>{label}</span>
      <span className={styles.count}>{formatCount(count, countForms)}</span>
    </span>
  )
}
