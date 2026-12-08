import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/utils/cx'

import styles from './IconCircle.module.css'

import type { IconName } from '@/components/ui/Icon'

export type IconCircleSize = 'sm' | 'md' | 'lg' | 'xl'

export type IconCircleProps = {
  name: IconName
  size?: IconCircleSize
  status?: 'success' | 'danger'
  className?: string
}

const glyphSize: Record<IconCircleSize, number> = { sm: 19, md: 22, lg: 30, xl: 34 }

export function IconCircle({ name, size = 'md', status, className }: IconCircleProps) {
  return (
    <span className={cx(styles.circle, size !== 'md' && styles[size], status && styles[status], className)}>
      <Icon name={name} size={glyphSize[size]} />
    </span>
  )
}
