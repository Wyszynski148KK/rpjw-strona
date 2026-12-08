'use client'

import { useId } from 'react'

import { cx } from '@/lib/utils/cx'

import styles from './Toggle.module.css'

import type { ReactNode } from 'react'

export type ToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: ReactNode
  showLabel?: boolean
  disabled?: boolean
  className?: string
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  showLabel = false,
  disabled = false,
  className,
}: ToggleProps) {
  const labelId = useId()
  const descriptionId = useId()

  const control = (
    <button
      type="button"
      role="switch"
      className={styles.toggle}
      aria-checked={checked}
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      aria-describedby={showLabel && description ? descriptionId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  )

  if (!showLabel) return <span className={className}>{control}</span>

  return (
    <div className={cx(styles.row, className)}>
      <div>
        <strong id={labelId}>{label}</strong>
        {description && (
          <span className={styles.description} id={descriptionId}>
            {description}
          </span>
        )}
      </div>
      {control}
    </div>
  )
}
