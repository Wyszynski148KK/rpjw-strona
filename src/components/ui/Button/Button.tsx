import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { Spinner } from '@/components/ui/Spinner'
import { cx } from '@/lib/utils/cx'

import styles from './Button.module.css'

import type { IconName } from '@/components/ui/Icon'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'gold' | 'line' | 'goldline' | 'dark'
export type ButtonSize = 'md' | 'sm'

type CommonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  icon?: IconName
  loading?: boolean
  loadingLabel?: string
  children?: ReactNode
  className?: string
}

type ButtonAsLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string }

type ButtonAsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined }

export type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps

const variantClass: Record<ButtonVariant, string> = {
  gold: styles.gold,
  line: styles.line,
  goldline: styles.goldline,
  dark: styles.dark,
}

function isInternalHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//')
}

export function buttonClassName({
  variant = 'gold',
  size = 'md',
  block = false,
  iconOnly = false,
  loading = false,
  className,
}: Pick<CommonProps, 'variant' | 'size' | 'block' | 'loading' | 'className'> & { iconOnly?: boolean }) {
  return cx(
    styles.button,
    variantClass[variant],
    size === 'sm' && styles.small,
    block && styles.block,
    iconOnly && styles.iconOnly,
    loading && styles.loading,
    className,
  )
}

export function Button(props: ButtonProps) {
  const { variant, size, block, icon, loading = false, loadingLabel, children, className, ...rest } = props
  const classes = buttonClassName({
    variant,
    size,
    block,
    loading,
    className,
    iconOnly: !children,
  })
  const leading = loading ? <Spinner /> : icon ? <Icon name={icon} size={18} /> : null
  const content = (
    <>
      {leading}
      {loading && loadingLabel ? loadingLabel : children}
    </>
  )

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest
    if (isInternalHref(href)) {
      return (
        <Link href={href} className={classes} {...anchorProps}>
          {content}
        </Link>
      )
    }
    return (
      <a href={href} className={classes} {...anchorProps}>
        {content}
      </a>
    )
  }

  const { type = 'button', disabled, ...buttonProps } = rest
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {content}
    </button>
  )
}
