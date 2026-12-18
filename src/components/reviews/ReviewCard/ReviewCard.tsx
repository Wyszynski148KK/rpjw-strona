import { RatingStars } from '@/components/reviews/RatingStars'
import { toIsoDate } from '@/lib/blog/formatPostDate'
import { formatReviewDate, getAuthorInitial } from '@/lib/reviews/formatReview'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './ReviewCard.module.css'
import { ReviewText } from './ReviewText'

import type { ReviewCardData } from '@/types/reviews'

export type ReviewCardProps = {
  review: ReviewCardData
}

export function ReviewCard({ review }: ReviewCardProps) {
  const { author, rating, text, date, reviewUrl } = review
  return (
    <article className={styles.card} aria-label={`Opinia: ${author}`}>
      <div className={styles.top}>
        <span className={styles.avatar} aria-hidden="true">
          {getAuthorInitial(author)}
        </span>
        <p className={styles.author}>
          {author}
          <time className={styles.date} dateTime={toIsoDate(date)?.slice(0, 7)}>
            {formatReviewDate(date)}
          </time>
        </p>
      </div>
      <RatingStars rating={rating} className={styles.stars} />
      <ReviewText text={fixOrphans(text)} author={author} />
      {reviewUrl && (
        <a className={styles.link} href={reviewUrl} target="_blank" rel="noopener">
          {fixOrphans('Opinia w Google')} <span aria-hidden="true">↗</span>
          <span className="srOnly"> – {author}</span>
        </a>
      )}
    </article>
  )
}
