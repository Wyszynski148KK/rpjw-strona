import { cx } from '@/lib/utils/cx'

import styles from './Container.module.css'

import type { HTMLAttributes, ReactNode } from 'react'

export type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'header' | 'footer' | 'nav' | 'article' | 'main'
  narrow?: boolean
  children: ReactNode
}

export function Container({ as: Element = 'div', narrow = false, className, children, ...rest }: ContainerProps) {
  return (
    <Element className={cx(styles.container, narrow && styles.narrow, className)} {...rest}>
      {children}
    </Element>
  )
}
