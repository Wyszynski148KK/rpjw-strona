'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import { useHiddenUntilOpened } from '@/hooks/useHiddenUntilOpened'
import { cx } from '@/lib/utils/cx'

import styles from './MegaMenu.module.css'
import { NavLink } from './NavLink'
import { useMegaMenuKeyboard } from './useMegaMenuKeyboard'

import type { LayoutLink } from '@/types/layout'
import type { ReactNode } from 'react'

export const megaMenuCloseDelay = 200

export type MegaMenuProps = {
  link: LayoutLink
  children: ReactNode
}

export function MegaMenu({ link, children }: MegaMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()
  const itemRef = useRef<HTMLLIElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wasOpenedByHover = useRef(false)
  const { hidden, reveal } = useHiddenUntilOpened(panelRef)

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }, [])

  const open = useCallback(() => {
    cancelClose()
    reveal()
    setIsOpen(true)
  }, [cancelClose, reveal])

  const close = useCallback(() => {
    cancelClose()
    setIsOpen(false)
  }, [cancelClose])

  const openOnHover = useCallback(() => {
    wasOpenedByHover.current = true
    open()
  }, [open])

  const toggle = () => {
    if (isOpen && !wasOpenedByHover.current) close()
    else open()
    wasOpenedByHover.current = false
  }

  const scheduleClose = useCallback(() => {
    wasOpenedByHover.current = false
    cancelClose()
    closeTimer.current = setTimeout(() => setIsOpen(false), megaMenuCloseDelay)
  }, [cancelClose])

  useEffect(() => cancelClose, [cancelClose])

  const { onTriggerKeyDown, onPanelKeyDown } = useMegaMenuKeyboard({
    panelRef,
    toggleRef,
    isOpen,
    open,
    close,
  })

  useEffect(() => {
    const item = itemRef.current
    const panel = panelRef.current
    if (!item) return
    const handleFocusOut = (event: FocusEvent) => {
      if (!(event.relatedTarget instanceof Node) || !item.contains(event.relatedTarget)) close()
    }
    item.addEventListener('mouseenter', openOnHover)
    item.addEventListener('mouseleave', scheduleClose)
    item.addEventListener('focusout', handleFocusOut)
    panel?.addEventListener('keydown', onPanelKeyDown)
    return () => {
      panel?.removeEventListener('keydown', onPanelKeyDown)
      item.removeEventListener('mouseenter', openOnHover)
      item.removeEventListener('mouseleave', scheduleClose)
      item.removeEventListener('focusout', handleFocusOut)
    }
  }, [close, onPanelKeyDown, openOnHover, scheduleClose])

  return (
    <li ref={itemRef} className={cx(styles.item, isOpen && styles.open)}>
      <span className={styles.trigger}>
        <NavLink link={link} isActive={isOpen} onKeyDown={onTriggerKeyDown} />
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={`${link.label} – pokaż listę`}
          onClick={toggle}
          onKeyDown={onTriggerKeyDown}
        >
          <Icon name="chevron-down" size={14} />
        </button>
      </span>
      <div
        ref={panelRef}
        id={panelId}
        className={styles.mega}
        data-tone="dark"
        hidden={hidden}
        inert={!isOpen}
      >
        {children}
      </div>
    </li>
  )
}
