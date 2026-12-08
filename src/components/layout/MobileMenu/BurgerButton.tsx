import { cx } from '@/lib/utils/cx'

import styles from './BurgerButton.module.css'

import type { Ref } from 'react'

export type BurgerButtonProps = {
  variant?: 'toggle' | 'close'
  expanded?: boolean
  controls: string
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
  className?: string
}

export function BurgerButton({
  variant = 'toggle',
  expanded = false,
  controls,
  onClick,
  ref,
  className,
}: BurgerButtonProps) {
  const isToggle = variant === 'toggle'
  return (
    <button
      ref={ref}
      type="button"
      className={cx(styles.burger, isToggle ? styles.toggle : styles.close, className)}
      aria-label={isToggle && !expanded ? 'Otwórz menu' : 'Zamknij menu'}
      aria-expanded={isToggle ? expanded : undefined}
      aria-controls={controls}
      onClick={onClick}
    >
      <span className={styles.lines} aria-hidden="true">
        <span className={cx(styles.line, styles.top)} />
        <span className={cx(styles.line, styles.middle)} />
        <span className={cx(styles.line, styles.bottom)} />
      </span>
      {isToggle && 'Menu'}
    </button>
  )
}
