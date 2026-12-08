'use client'

import { BurgerButton } from './BurgerButton'
import { mobileMenuId, useMobileMenu } from './mobileMenuContext'

export function MobileMenuToggle() {
  const { isOpen, toggle, burgerRef } = useMobileMenu()
  return <BurgerButton ref={burgerRef} expanded={isOpen} controls={mobileMenuId} onClick={toggle} />
}
