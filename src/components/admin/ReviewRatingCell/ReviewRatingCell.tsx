import { formatStars } from '@/lib/reviews/formatReview'

import styles from './ReviewRatingCell.module.css'

import type { DefaultCellComponentProps } from 'payload'

export function ReviewRatingCell({ cellData }: Pick<DefaultCellComponentProps, 'cellData'>) {
  if (typeof cellData !== 'number') return null
  const { filled, empty, label, short } = formatStars(cellData)
  return (
    <span className={styles.rating} role="img" aria-label={label}>
      <span className={styles.filled}>{filled}</span>
      {empty && <span className={styles.empty}>{empty}</span>}
      <span className={styles.value}>{short}</span>
    </span>
  )
}
