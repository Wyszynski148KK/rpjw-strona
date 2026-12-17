import { Skeleton } from '@/components/ui/Skeleton'

import styles from './CalEmbed.module.css'

const eventPlaceholders = ['first', 'second', 'third', 'fourth']

export type CalSkeletonProps = {
  hidden: boolean
}

export function CalSkeleton({ hidden }: CalSkeletonProps) {
  return (
    <div
      className={styles.skeleton}
      role={hidden ? undefined : 'status'}
      aria-hidden={hidden || undefined}
    >
      {!hidden && <span className="srOnly">Wczytywanie kalendarza rezerwacji…</span>}
      <div className={styles.skeletonProfile}>
        <Skeleton variant="circle" width="64px" height="64px" />
        <Skeleton variant="text" width="55%" height="22px" />
        <Skeleton variant="text" width="30%" />
      </div>
      <div className={styles.skeletonList}>
        {eventPlaceholders.map((key) => (
          <div key={key} className={styles.skeletonEvent}>
            <Skeleton variant="text" width="45%" height="18px" />
            <Skeleton variant="text" width="90%" />
            <Skeleton variant="text" width="70%" />
            <Skeleton variant="text" width="25%" />
          </div>
        ))}
      </div>
    </div>
  )
}
