'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { minWidthQuery } from '@/config/breakpoints'
import { useHiddenUntilOpened } from '@/hooks/useHiddenUntilOpened'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useScrollLock } from '@/hooks/useScrollLock'

import { getMenuOrigin } from './getMenuOrigin'
import { MobileMenuContext } from './mobileMenuContext'

import type { MenuOrigin } from './mobileMenuContext'
import type { ReactNode } from 'react'

export type MobileMenuProviderProps = {
  children: ReactNode
}

export function MobileMenuProvider({ children }: MobileMenuProviderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [origin, setOrigin] = useState<MenuOrigin | null>(null)
  const burgerRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const wasOpen = useRef(false)
  const pathname = usePathname()
  const [lastPathname, setLastPathname] = useState(pathname)
  const isDesktop = useMediaQuery(minWidthQuery('desktopLg'))
  const { hidden, reveal } = useHiddenUntilOpened(panelRef)

  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setIsOpen(false)
  }

  if (isDesktop && isOpen) setIsOpen(false)

  useScrollLock(isOpen)

  useEffect(() => {
    if (wasOpen.current && !isOpen) burgerRef.current?.focus({ preventScroll: true })
    wasOpen.current = isOpen
  }, [isOpen])

  useEffect(() => {
    const closeRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) setIsOpen(false)
    }
    window.addEventListener('pageshow', closeRestoredPage)
    return () => window.removeEventListener('pageshow', closeRestoredPage)
  }, [])

  const open = useCallback(() => {
    reveal()
    setOrigin(getMenuOrigin(burgerRef.current, panelRef.current))
    setIsOpen(true)
  }, [reveal])

  const close = useCallback(() => setIsOpen(false), [])

  const toggle = useCallback(() => {
    if (isOpen) close()
    else open()
  }, [close, isOpen, open])

  const value = useMemo(
    () => ({ isOpen, isHidden: hidden, origin, burgerRef, panelRef, open, close, toggle }),
    [close, hidden, isOpen, open, origin, toggle],
  )

  return <MobileMenuContext.Provider value={value}>{children}</MobileMenuContext.Provider>
}
