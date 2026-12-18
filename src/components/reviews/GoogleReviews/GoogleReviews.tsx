import { GoogleSourceLabel } from '@/components/reviews/GoogleSourceLabel'
import { ReviewCard } from '@/components/reviews/ReviewCard'
import { ReviewsCarousel } from '@/components/reviews/ReviewsCarousel'
import { Button } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { formatRatingSummary } from '@/lib/reviews/formatReview'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './GoogleReviews.module.css'

import type { ReviewsSectionData } from '@/types/reviews'

export type GoogleReviewsProps = {
  section: ReviewsSectionData
}

const headingId = 'opinie-naglowek'

export function GoogleReviews({ section }: GoogleReviewsProps) {
  const { eyebrow, heading, averageRating, reviewCount, profileUrl, writeReviewUrl, reviews } =
    section
  if (reviews.length === 0) return null
  const summary = formatRatingSummary(averageRating, reviewCount)

  return (
    <Section id="opinie" tone="white" aria-labelledby={headingId}>
      <ReviewsCarousel
        labelledBy={headingId}
        head={
          <div className={styles.head}>
            {eyebrow && <span className="eyebrow">{fixOrphans(eyebrow)}</span>}
            <h2 className="h2" id={headingId}>
              {fixOrphans(heading)}
            </h2>
            {summary && (
              <p className={styles.summary}>
                <span className={styles.star} aria-hidden="true">
                  ★
                </span>
                {fixOrphans(summary)}
              </p>
            )}
          </div>
        }
      >
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </ReviewsCarousel>
      <div className={styles.foot}>
        {profileUrl && (
          <Button
            href={profileUrl}
            variant="line"
            className={styles.allLink}
            target="_blank"
            rel="noopener"
          >
            {fixOrphans('Zobacz wszystkie opinie w Google')}
          </Button>
        )}
        {writeReviewUrl && (
          <Button href={writeReviewUrl} variant="gold" target="_blank" rel="noopener">
            Wystaw opinię
          </Button>
        )}
        <GoogleSourceLabel profileUrl={profileUrl} />
      </div>
    </Section>
  )
}
