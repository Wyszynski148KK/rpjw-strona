import { cx } from '@/lib/utils/cx'

import styles from './Skeleton.module.css'

import type { CSSProperties } from 'react'

export type SkeletonProps = {
  variant?: 'block' | 'text' | 'circle'
  width?: string
  height?: string
  className?: string
}

type SkeletonStyle = CSSProperties & { '--skeleton-width'?: string; '--skeleton-height'?: string }

export function Skeleton({ variant = 'block', width, height, className }: SkeletonProps) {
  const style: SkeletonStyle = { '--skeleton-width': width, '--skeleton-height': height }
  return (
    <span
      className={cx(styles.skeleton, variant !== 'block' && styles[variant], className)}
      style={style}
      aria-hidden="true"
    />
  )
}
