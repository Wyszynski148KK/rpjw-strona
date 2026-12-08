'use client'

import { useId } from 'react'

import { joinIds } from '@/components/ui/Field'
import { cx } from '@/lib/utils/cx'

import styles from './Checkbox.module.css'

import type { InputHTMLAttributes, ReactNode, Ref } from 'react'

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ label, error, id, className, 'aria-describedby': describedBy, ...rest }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div className={cx(styles.wrapper, className)}>
      <label className={styles.checkbox} htmlFor={inputId}>
        <input
          type="checkbox"
          id={inputId}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={joinIds(describedBy, errorId)}
          {...rest}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p className={styles.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
