import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './PriceTablesBlock.module.css'

import type { PriceListData } from './types'

export type PriceListProps = {
  list: PriceListData
  headingLevel: 2 | 3
}

export function PriceList({ list, headingLevel }: PriceListProps) {
  const items = list?.items ?? []
  const Title = `h${headingLevel}` as const

  return (
    <div className={styles.listBlock}>
      {list?.heading && (
        <Title className={`h3 ${styles.subheading}`}>{fixOrphans(list.heading)}</Title>
      )}
      <ul className={styles.priceList}>
        {items.map((item, index) => (
          <li key={item.id ?? index} className={styles.priceItem}>
            <span className={styles.priceText}>
              {item.title && (
                <strong className={styles.priceTitle}>{fixOrphans(item.title)}</strong>
              )}
              {fixOrphans(item.text)}
            </span>
            <span className={styles.priceValue}>
              <strong>{fixOrphans(item.price)}</strong>
              {item.priceNote && <small>{fixOrphans(item.priceNote)}</small>}
            </span>
          </li>
        ))}
      </ul>
      {list?.footnote && <p className={styles.promise}>{fixOrphans(list.footnote)}</p>}
    </div>
  )
}
