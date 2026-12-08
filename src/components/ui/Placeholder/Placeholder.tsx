import { isDevToolsEnabled } from '@/config/devTools'
import { cx } from '@/lib/utils/cx'

import styles from './Placeholder.module.css'

import type { ReactNode } from 'react'

export type PlaceholderProps = {
  children: ReactNode
  ratio?: 'square' | 'wide' | 'photo' | 'portrait'
  className?: string
}

export function Placeholder({ children, ratio = 'wide', className }: PlaceholderProps) {
  if (!isDevToolsEnabled()) return null

  return (
    <div className={cx(styles.placeholder, styles[ratio], className)} aria-hidden="true">
      {children}
    </div>
  )
}
