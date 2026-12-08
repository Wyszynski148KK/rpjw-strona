import { cx } from '@/lib/utils/cx'

import type { HTMLAttributes, ReactNode } from 'react'

export type HeadingLevel = 1 | 2 | 3 | 4
export type HeadingSize = 'h1' | 'h2' | 'h3' | 'h4'

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level: HeadingLevel
  size?: HeadingSize
  children: ReactNode
}

export function Heading({ level, size, className, children, ...rest }: HeadingProps) {
  const Element = `h${level}` as const
  return (
    <Element className={cx(size ?? `h${level}`, className)} {...rest}>
      {children}
    </Element>
  )
}
