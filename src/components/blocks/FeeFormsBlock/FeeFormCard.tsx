import { IconCircle } from '@/components/ui/IconCircle'
import { TextLink } from '@/components/ui/TextLink'
import { resolveLink } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import styles from './FeeFormsBlock.module.css'

import type { BlockOf } from '@/types/blocks'
import type { OfficeContact } from '@/types/layout'

export type FeeFormItem = NonNullable<BlockOf<'feeForms'>['items']>[number]

export type FeeFormCardProps = {
  item: FeeFormItem
  contact: OfficeContact
  titleLevel: 2 | 3
}

export function FeeFormCard({ item, contact, titleLevel }: FeeFormCardProps) {
  const Title = `h${titleLevel}` as const
  const link = resolveLink(item.link, contact)

  return (
    <article className={cx(styles.card, item.badge && styles.withBadge)}>
      {item.badge && <p className={styles.badge}>{fixOrphans(item.badge)}</p>}
      {item.icon && <IconCircle name={item.icon} />}
      <Title className="h3">{fixOrphans(item.title)}</Title>
      {item.text && <p className={styles.text}>{fixOrphans(item.text)}</p>}
      {item.audience && <p className={styles.audience}>{fixOrphans(item.audience)}</p>}
      {item.price && (
        <div className={styles.price}>
          <p className={styles.amount}>{fixOrphans(item.price)}</p>
          {item.priceNote && <p className={styles.priceNote}>{fixOrphans(item.priceNote)}</p>}
        </div>
      )}
      {link && (
        <TextLink
          href={link.href}
          className={styles.link}
          target={link.newTab ? '_blank' : undefined}
          rel={link.newTab ? 'noopener noreferrer' : undefined}
        >
          {fixOrphans(link.label)}
        </TextLink>
      )}
    </article>
  )
}
