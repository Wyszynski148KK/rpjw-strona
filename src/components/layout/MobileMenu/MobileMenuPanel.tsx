'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { SiteLogo } from '@/components/layout/SiteLogo'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { cx } from '@/lib/utils/cx'
import { isCurrentPath } from '@/lib/utils/isCurrentPath'

import { BurgerButton } from './BurgerButton'
import { MobileMenuAccordion } from './MobileMenuAccordion'
import { mobileMenuId, useMobileMenu } from './mobileMenuContext'
import { MobileMenuFooter } from './MobileMenuFooter'
import styles from './MobileMenuPanel.module.css'

import type { LayoutLink, NavItem, OfficeContact, SpecializationLink } from '@/types/layout'
import type { CSSProperties } from 'react'

export type MobileMenuPanelProps = {
  navItems: NavItem[]
  specializations: SpecializationLink[]
  allSpecializationsLink: LayoutLink | null
  cta: LayoutLink | null
  contact: OfficeContact
}

const staggerStyle = (index: number) => ({ '--i': index }) as CSSProperties

export function MobileMenuPanel({
  navItems,
  specializations,
  allSpecializationsLink,
  cta,
  contact,
}: MobileMenuPanelProps) {
  const { isOpen, isHidden, origin, panelRef, close } = useMobileMenu()
  const pathname = usePathname()

  useFocusTrap(panelRef, isOpen, { restoreFocus: false })

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      close()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [close, isOpen])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const handleClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a')) close()
    }
    panel.addEventListener('click', handleClick)
    return () => panel.removeEventListener('click', handleClick)
  }, [close, panelRef])

  const originStyle = origin
    ? ({ '--ox': `${origin.x}px`, '--oy': `${origin.y}px` } as CSSProperties)
    : undefined

  return (
    <div
      ref={panelRef}
      id={mobileMenuId}
      className={cx(styles.panel, isOpen && styles.open)}
      role="dialog"
      aria-modal="true"
      aria-label="Menu nawigacyjne"
      data-tone="dark"
      data-state={isOpen ? 'open' : 'closed'}
      hidden={isHidden}
      inert={!isOpen}
      style={originStyle}
    >
      <div className={styles.top}>
        <Link href="/" className={styles.logoLink}>
          <SiteLogo width={157} height={26} sizes="157px" loading="eager" className={styles.logo} />
        </Link>
        <BurgerButton variant="close" controls={mobileMenuId} onClick={close} />
      </div>
      <nav className={styles.list} aria-label="Menu mobilne">
        {navItems.map((item, index) =>
          item.hasMegaMenu ? (
            <div key={item.href} className={styles.item} style={staggerStyle(index)}>
              <MobileMenuAccordion
                key={String(isOpen)}
                label={item.label}
                specializations={specializations}
                allLink={allSpecializationsLink}
                isCurrent={isCurrentPath(pathname, item.href)}
              />
            </div>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className={cx(styles.link, styles.item)}
              style={staggerStyle(index)}
              aria-current={isCurrentPath(pathname, item.href) ? 'page' : undefined}
              target={item.newTab ? '_blank' : undefined}
              rel={item.newTab ? 'noopener noreferrer' : undefined}
            >
              {item.label}
            </Link>
          ),
        )}
        <MobileMenuFooter
          className={cx(styles.item, styles.footItem)}
          cta={cta}
          contact={contact}
        />
      </nav>
    </div>
  )
}
