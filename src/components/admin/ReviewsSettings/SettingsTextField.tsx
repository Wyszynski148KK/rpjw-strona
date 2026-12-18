import { cx } from '@/lib/utils/cx'

import styles from './ReviewsSettings.module.css'

import type { InputHTMLAttributes } from 'react'

type SettingsTextFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'inputMode' | 'placeholder'
> & {
  label: string
  value: string
  hint?: string
  wide?: boolean
  onValue: (value: string) => void
}

export function SettingsTextField({
  label,
  hint,
  wide = false,
  onValue,
  type = 'text',
  ...rest
}: SettingsTextFieldProps) {
  return (
    <label className={cx(styles.field, wide && styles.wide)}>
      <span>{label}</span>
      <input type={type} {...rest} onChange={(event) => onValue(event.target.value)} />
      {hint && <small className={styles.hint}>{hint}</small>}
    </label>
  )
}
