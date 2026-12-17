import { LinkButton } from '@/components/blocks/LinkButton'
import { TextLink } from '@/components/ui/TextLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './PageHeaderExtras.module.css'

import type { LayoutLink } from '@/types/layout'
import type { Page } from '@/types/payload-types'

type PriceCard = NonNullable<Page['pageHeader']>['priceCard']

export type HeaderActionsProps = {
  links: LayoutLink[]
}

export function HeaderActions({ links }: HeaderActionsProps) {
  if (links.length === 0) return null
  return (
    <div className={styles.actions}>
      {links.map((link, index) => (
        <LinkButton
          key={`${link.href}-${link.label}`}
          link={{ ...link, label: fixOrphans(link.label) }}
          variant={index === 0 ? 'gold' : 'goldline'}
        />
      ))}
    </div>
  )
}

export function hasPriceSummary(card: PriceCard | null | undefined): card is PriceCard {
  return Boolean(card?.rows?.length)
}

export type PriceSummaryProps = {
  card: PriceCard
  link: LayoutLink | null
}

export function PriceSummary({ card, link }: PriceSummaryProps) {
  const rows = card?.rows ?? []
  const points = card?.points ?? []

  return (
    <aside className={styles.card} aria-label={card?.label ?? undefined}>
      {card?.label && <p className={styles.label}>{fixOrphans(card.label)}</p>}
      <dl className={styles.rows}>
        {rows.map((row, index) => (
          <div key={row.id ?? index} className={styles.row}>
            <dt>
              <span className={styles.name}>{fixOrphans(row.name)}</span>
              {row.detail && <span className={styles.detail}>{fixOrphans(row.detail)}</span>}
            </dt>
            <dd>
              <span className={styles.price}>{fixOrphans(row.price)}</span>
              {row.priceNote && <span className={styles.detail}>{fixOrphans(row.priceNote)}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {points.length > 0 && (
        <ul className={styles.points}>
          {points.map((point, index) => (
            <li key={point.id ?? index}>{fixOrphans(point.text)}</li>
          ))}
        </ul>
      )}
      {link && (
        <TextLink href={link.href} className={styles.link}>
          {fixOrphans(link.label)}
        </TextLink>
      )}
    </aside>
  )
}
