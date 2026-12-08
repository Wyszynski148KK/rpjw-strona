import { cx } from '@/lib/utils/cx'

import type { HTMLAttributes, ReactNode } from 'react'

export type EyebrowProps = HTMLAttributes<HTMLElement> & {
  as?: 'p' | 'span'
  children: ReactNode
}

export function Eyebrow({ as: Element = 'p', className, children, ...rest }: EyebrowProps) {
  return (
    <Element className={cx('eyebrow', className)} {...rest}>
      {children}
    </Element>
  )
}
