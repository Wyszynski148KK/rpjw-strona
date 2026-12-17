import { Button } from '@/components/ui/Button'
import { bookingPagePath } from '@/lib/seo/paths'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './PostCta.module.css'

export const defaultPostCtaHeading = 'Umów spotkanie w tej sprawie'

export const defaultPostCtaText =
  'Opowiedz o swojej sytuacji – wspólnie sprawdzimy dokumenty i możliwe kroki. Online przez Google Meet albo w kancelarii.'

export type PostCtaProps = {
  heading?: string | null
  text?: string | null
  specialization?: { name: string; href: string } | null
  className?: string
}

export function PostCta({ heading, text, specialization, className }: PostCtaProps) {
  const ctaText = heading || text ? text : defaultPostCtaText
  return (
    <div className={cx(styles.cta, className)} data-tone="dark">
      <h2 className={cx('h3', styles.heading)}>{fixOrphans(heading || defaultPostCtaHeading)}</h2>
      {ctaText && <p className={styles.text}>{fixOrphans(ctaText)}</p>}
      <div className={styles.actions}>
        <Button href={bookingPagePath}>Umów spotkanie</Button>
        {specialization && (
          <Button href={specialization.href} variant="goldline">
            {specialization.name}
          </Button>
        )}
      </div>
    </div>
  )
}
