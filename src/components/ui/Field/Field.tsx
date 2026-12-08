'use client'

import { useId } from 'react'

import { cx } from '@/lib/utils/cx'

import styles from './Field.module.css'
import { FieldContext, joinIds } from './fieldContext'

import type { ReactNode } from 'react'

export type FieldProps = {
  label: ReactNode
  id?: string
  error?: string
  hint?: ReactNode
  required?: boolean
  children: ReactNode
  className?: string
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className={styles.error} id={id}>
      {children}
    </p>
  )
}

export function Field({ label, id, error, hint, required = false, children, className }: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined

  return (
    <FieldContext.Provider
      value={{ id: fieldId, describedBy: joinIds(hintId, errorId), invalid: Boolean(error), required }}
    >
      <div className={cx(styles.field, className)}>
        <label className={styles.label} htmlFor={fieldId}>
          {label}
          {required && ' *'}
        </label>
        {children}
        {hint && (
          <p className={styles.hint} id={hintId}>
            {hint}
          </p>
        )}
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </div>
    </FieldContext.Provider>
  )
}
