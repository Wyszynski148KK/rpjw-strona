import Link from 'next/link'

import { cx } from '@/lib/utils/cx'

import styles from './Tag.module.css'

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'

type CommonProps = { children: ReactNode; className?: string }

type TagAsSpan = CommonProps & HTMLAttributes<HTMLSpanElement> & { href?: undefined; pressed?: undefined }
type TagAsLink = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; current?: boolean }
type TagAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> & { href?: undefined; pressed: boolean }

export type TagProps = TagAsSpan | TagAsLink | TagAsButton

export function Tag(props: TagProps) {
  if (props.href !== undefined) {
    const { href, current = false, className, children, ...rest } = props
    return (
      <Link
        href={href}
        className={cx(styles.tag, styles.interactive, className)}
        aria-current={current ? 'page' : undefined}
        {...rest}
      >
        {children}
      </Link>
    )
  }

  if (props.pressed !== undefined) {
    const { pressed, className, children, type = 'button', ...rest } = props
    return (
      <button type={type} className={cx(styles.tag, styles.interactive, className)} aria-pressed={pressed} {...rest}>
        {children}
      </button>
    )
  }

  const { className, children, ...rest } = props
  return (
    <span className={cx(styles.tag, className)} {...rest}>
      {children}
    </span>
  )
}
