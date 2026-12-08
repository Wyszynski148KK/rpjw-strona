import { cx } from '@/lib/utils/cx'

import styles from './Spinner.module.css'

export type SpinnerProps = {
  size?: 'md' | 'lg'
  label?: string
  className?: string
}

export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  const spinnerClass = cx(styles.spinner, size === 'lg' && styles.large, className)

  if (!label) return <span className={spinnerClass} aria-hidden="true" />

  return (
    <span role="status">
      <span className={spinnerClass} aria-hidden="true" />
      <span className="srOnly">{label}</span>
    </span>
  )
}
