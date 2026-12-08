import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/utils/cx'

import styles from './CheckList.module.css'

import type { IconName } from '@/components/ui/Icon'
import type { ReactNode } from 'react'

export type CheckListProps = {
  items: ReactNode[]
  icon?: IconName
  compact?: boolean
  ordered?: boolean
  className?: string
}

export function CheckList({ items, icon = 'check', compact = false, ordered = false, className }: CheckListProps) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List className={cx(styles.list, compact && styles.compact, className)}>
      {items.map((item, index) => (
        <li key={index} className={styles.item}>
          <Icon name={icon} size={compact ? 18 : 22} className={styles.icon} />
          <span>{item}</span>
        </li>
      ))}
    </List>
  )
}
