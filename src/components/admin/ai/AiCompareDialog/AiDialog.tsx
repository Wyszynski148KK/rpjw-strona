'use client'

import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

import styles from './AiCompareDialog.module.css'

import type { KeyboardEvent, ReactNode } from 'react'

export type AiDialogProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

function stopPropagation(event: KeyboardEvent) {
  event.stopPropagation()
}

export function AiDialog({ title, onClose, children }: AiDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return createPortal(
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={stopPropagation}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button type="button" className={styles.close} aria-label="Zamknij" onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </dialog>,
    document.body,
  )
}
