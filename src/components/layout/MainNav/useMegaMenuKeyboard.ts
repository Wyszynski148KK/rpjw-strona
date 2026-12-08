'use client'

import { useCallback } from 'react'

import type { RefObject } from 'react'

type KeyEvent = Pick<KeyboardEvent, 'key' | 'preventDefault'>

export const megaMenuColumns = 3

const itemSelector = '[data-mega-item]'

type MegaMenuKeyboardOptions = {
  panelRef: RefObject<HTMLElement | null>
  toggleRef: RefObject<HTMLButtonElement | null>
  isOpen: boolean
  open: () => void
  close: () => void
}

function getItems(panel: HTMLElement | null): HTMLElement[] {
  return panel ? [...panel.querySelectorAll<HTMLElement>(itemSelector)] : []
}

function getTargetIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return Math.min(current + 1, count - 1)
    case 'ArrowLeft':
      return Math.max(current - 1, 0)
    case 'ArrowDown':
      return Math.min(current + megaMenuColumns, count - 1)
    case 'ArrowUp':
      return current - megaMenuColumns
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

export function useMegaMenuKeyboard({
  panelRef,
  toggleRef,
  isOpen,
  open,
  close,
}: MegaMenuKeyboardOptions) {
  const focusFirstItem = useCallback(() => {
    open()
    requestAnimationFrame(() => getItems(panelRef.current)[0]?.focus())
  }, [open, panelRef])

  const onTriggerKeyDown = useCallback(
    (event: KeyEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        focusFirstItem()
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault()
        close()
        toggleRef.current?.focus()
      }
    },
    [close, focusFirstItem, isOpen, toggleRef],
  )

  const onPanelKeyDown = useCallback(
    (event: KeyEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        toggleRef.current?.focus()
        return
      }
      const items = getItems(panelRef.current)
      const current = items.findIndex((item) => item === document.activeElement)
      if (current === -1) return
      const target = getTargetIndex(event.key, current, items.length)
      if (target === null) return
      event.preventDefault()
      if (target < 0) toggleRef.current?.focus()
      else items[target]?.focus()
    },
    [close, panelRef, toggleRef],
  )

  return { onTriggerKeyDown, onPanelKeyDown }
}
