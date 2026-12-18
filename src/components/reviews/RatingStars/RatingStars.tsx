import { formatStars } from '@/lib/reviews/formatReview'
import { cx } from '@/lib/utils/cx'

import styles from './RatingStars.module.css'

export type RatingStarsProps = {
  rating: number
  className?: string
}

export function RatingStars({ rating, className }: RatingStarsProps) {
  const { filled, empty, label, short } = formatStars(rating)
  return (
    <span className={cx(styles.rating, className)} role="img" aria-label={label}>
      <span className={styles.stars} aria-hidden="true">
        {filled}
        {empty && <span className={styles.empty}>{empty}</span>}
      </span>
      <span className={styles.value} aria-hidden="true">
        {short}
      </span>
    </span>
  )
}
