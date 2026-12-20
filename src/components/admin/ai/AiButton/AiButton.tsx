import { cx } from '@/lib/utils/cx'

import styles from './AiButton.module.css'

import type { ButtonHTMLAttributes } from 'react'

export type AiButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  variant?: 'accent' | 'primary' | 'outline'
  size?: 'medium' | 'small'
}

export function AiButton({
  variant = 'outline',
  size = 'medium',
  className,
  ...rest
}: AiButtonProps) {
  return (
    <button
      {...rest}
      type="button"
      className={cx(styles.button, styles[variant], size === 'small' && styles.small, className)}
    />
  )
}
