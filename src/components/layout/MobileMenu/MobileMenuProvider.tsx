'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { minWidthQuery } from '@/config/breakpoints'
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

  const open = useCallback(() => {
    setOrigin(getMenuOrigin(burgerRef.current, panelRef.current))
    setIsOpen(true)
  }, [])

  const close = useCallback(() => setIsOpen(false), [])

  const toggle = useCallback(() => {
    if (isOpen) close()
    else open()
  }, [close, isOpen, open])

  const value = useMemo(
    () => ({ isOpen, origin, burgerRef, panelRef, open, close, toggle }),
    [close, isOpen, open, origin, toggle],
  )

  return <MobileMenuContext.Provider value={value}>{children}</MobileMenuContext.Provider>
}
