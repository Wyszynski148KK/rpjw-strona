'use client'

import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

import { Icon } from '@/components/ui/Icon'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useIsClient } from '@/hooks/useIsClient'
import { useScrollLock } from '@/hooks/useScrollLock'
import { cx } from '@/lib/utils/cx'

import styles from './Modal.module.css'

import type { MouseEvent, ReactNode } from 'react'

export type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  closeLabel?: string
  showCloseButton?: boolean
  closeOnBackdrop?: boolean
  icon?: ReactNode
  initialFocus?: 'firstControl' | 'dialog'
  className?: string
  prerenderedId?: string
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  closeLabel = 'Zamknij',
  showCloseButton = true,
  closeOnBackdrop = true,
  icon,
  initialFocus = 'firstControl',
  className,
  prerenderedId,
}: ModalProps) {
  const isClient = useIsClient()
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useScrollLock(open)
  useFocusTrap(dialogRef, open && isClient, {
    initialFocus: initialFocus === 'dialog' ? dialogRef : undefined,
  })

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!prerenderedId && (!open || !isClient)) return null

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (closeOnBackdrop && event.target === event.currentTarget) onClose()
  }

  const modal = (
    <div
      id={prerenderedId}
      className={styles.backdrop}
      onClick={handleBackdropClick}
      role="presentation"
      hidden={!open}
      data-nosnippet={prerenderedId ? '' : undefined}
      suppressHydrationWarning
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-tone="dark"
        className={cx(styles.modal, className)}
      >
        {icon && <div className={styles.icon}>{icon}</div>}
        <h2
          id={titleId}
          className={cx('h3', styles.title, showCloseButton && styles.titleWithClose)}
        >
          {title}
        </h2>
        {children}
        {footer && <div className={styles.footer}>{footer}</div>}
        {showCloseButton && (
          <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
            <Icon name="close" size={22} />
          </button>
        )}
      </div>
    </div>
  )

  return prerenderedId ? modal : createPortal(modal, document.body)
}
