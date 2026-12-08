'use client'

import { useEffect } from 'react'

import { cx } from '@/lib/utils/cx'

import styles from './Toast.module.css'

export type ToastProps = {
  message: string | null
  onDismiss: () => void
  duration?: number
  className?: string
}

export function Toast({ message, onDismiss, duration = 1800, className }: ToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onDismiss, duration)
    return () => window.clearTimeout(timer)
  }, [message, duration, onDismiss])

  return (
    <div role="status" aria-live="polite" className={cx(styles.toast, message && styles.visible, className)}>
      {message}
    </div>
  )
}
