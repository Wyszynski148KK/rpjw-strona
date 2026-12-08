import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/utils/cx'

import styles from './TextLink.module.css'

import type { IconName } from '@/components/ui/Icon'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

export type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string
  variant?: 'animated' | 'inline'
  icon?: IconName
  iconSize?: number
  children: ReactNode
}

export function TextLink({
  href,
  variant = 'animated',
  icon,
  iconSize = 18,
  className,
  children,
  ...rest
}: TextLinkProps) {
  const classes = cx(styles[variant], icon && styles.withIcon, className)
  const content = (
    <>
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </>
  )

  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  return (
    <a href={href} className={classes} {...rest}>
      {content}
    </a>
  )
}
