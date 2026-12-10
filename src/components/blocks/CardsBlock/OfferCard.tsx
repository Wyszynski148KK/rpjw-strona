import { LinkButton } from '@/components/blocks/LinkButton'
import { CheckList } from '@/components/ui/CheckList'
import { IconCircle } from '@/components/ui/IconCircle'
import { Reveal } from '@/components/ui/Reveal'
import { resolveLink } from '@/lib/payload/resolveLink'
import { bookingPagePath } from '@/lib/seo/paths'

import styles from './CustomCards.module.css'

import type { CardItem } from './types'
import type { OfficeContact } from '@/types/layout'

export type OfferCardProps = {
  item: CardItem
  contact: OfficeContact
  titleLevel: 2 | 3
  format: (text: string) => string
}

export function OfferCard({ item, contact, titleLevel, format }: OfferCardProps) {
  const link = resolveLink(item.link, contact)
  const Title = `h${titleLevel}` as const
  const points = (item.points ?? []).map((point) => format(point.text))

  return (
    <Reveal as="article" className={`${styles.card} ${styles.offer}`}>
      {item.icon && <IconCircle name={item.icon} />}
      <Title className="h3">{format(item.title)}</Title>
      {item.text && (
        <p className={styles.offerLine}>
          <strong>Dla kogo: </strong>
          <span className="muted">{format(item.text)}</span>
        </p>
      )}
      {points.length > 0 && (
        <div>
          <strong className={styles.offerLabel}>Co obejmuje:</strong>
          <CheckList items={points} compact className={styles.offerList} />
        </div>
      )}
      <div className={styles.offerFooter}>
        {item.note && (
          <span className={styles.offerLine}>
            <span className="muted">Wynagrodzenie: </span>
            <strong>{format(item.note)}</strong>
          </span>
        )}
        {link && (
          <LinkButton link={link} variant={link.href === bookingPagePath ? 'gold' : 'line'} block />
        )}
      </div>
    </Reveal>
  )
}
