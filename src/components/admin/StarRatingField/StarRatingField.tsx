'use client'

import { FieldError, FieldLabel, useField } from '@payloadcms/ui'

import { maxRating } from '@/config/reviews'
import { cx } from '@/lib/utils/cx'

import styles from './StarRatingField.module.css'

import type { NumberFieldClientProps } from 'payload'
import type { KeyboardEvent } from 'react'

const ratings = Array.from({ length: maxRating }, (_, index) => index + 1)

const starPath = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z'

const keySteps: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
}

export function StarRatingField({ field, path, readOnly }: NumberFieldClientProps) {
  const { value, setValue, showError } = useField<number | null>({ path })
  const rating = typeof value === 'number' ? value : 0
  const labelId = `label-${path.replace(/\./g, '__')}`

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = keySteps[event.key]
    if (!step) return
    event.preventDefault()
    const next = Math.min(maxRating, Math.max(1, rating + step))
    setValue(next)
    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-rating="${next}"]`)
      ?.focus()
  }

  return (
    <div className={styles.field}>
      <span id={labelId}>
        <FieldLabel label={field.label} required={field.required} path={path} as="span" />
      </span>
      <div className={styles.row} role="radiogroup" aria-labelledby={labelId}>
        {ratings.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            data-rating={option}
            className={cx(styles.star, option <= rating && styles.active)}
            aria-checked={option === rating}
            aria-label={`${option} na ${maxRating}`}
            tabIndex={option === (rating || 1) ? 0 : -1}
            disabled={readOnly}
            onClick={() => setValue(option)}
            onKeyDown={handleKeyDown}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <path d={starPath} />
            </svg>
          </button>
        ))}
        <span className={styles.value}>{rating ? `${rating}/${maxRating}` : 'brak oceny'}</span>
      </div>
      <FieldError path={path} showError={showError} />
    </div>
  )
}
