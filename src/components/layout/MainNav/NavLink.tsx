'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cx } from '@/lib/utils/cx'
import { isCurrentPath } from '@/lib/utils/isCurrentPath'

import styles from './MainNav.module.css'

import type { LayoutLink } from '@/types/layout'
import type { KeyboardEventHandler } from 'react'

export type NavLinkProps = {
  link: LayoutLink
  isActive?: boolean
  onKeyDown?: KeyboardEventHandler<HTMLAnchorElement>
}

export function NavLink({ link, isActive = false, onKeyDown }: NavLinkProps) {
  const pathname = usePathname()
  return (
    <Link
      href={link.href}
      className={cx(styles.link, isActive && styles.active)}
      aria-current={isCurrentPath(pathname, link.href) ? 'page' : undefined}
      target={link.newTab ? '_blank' : undefined}
      rel={link.newTab ? 'noopener noreferrer' : undefined}
      onKeyDown={onKeyDown}
    >
      {link.label}
    </Link>
  )
}
