'use client'

import { createContext, useContext } from 'react'

import type { RefObject } from 'react'

export const mobileMenuId = 'menu-mobilne'

export type MenuOrigin = {
  x: number
  y: number
}

export type MobileMenuContextValue = {
  isOpen: boolean
  isHidden: boolean
  origin: MenuOrigin | null
  burgerRef: RefObject<HTMLButtonElement | null>
  panelRef: RefObject<HTMLDivElement | null>
  open: () => void
  close: () => void
  toggle: () => void
}

export const MobileMenuContext = createContext<MobileMenuContextValue | null>(null)

export function useMobileMenu(): MobileMenuContextValue {
  const value = useContext(MobileMenuContext)
  if (!value) throw new Error('useMobileMenu wymaga MobileMenuProvider')
  return value
}
