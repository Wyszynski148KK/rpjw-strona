import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { IconCircle } from '@/components/ui/IconCircle'
import { Reveal } from '@/components/ui/Reveal'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './RelatedContent.module.css'

import type { SpecializationCard } from '@/types/blocks'

export type RelatedSpecializationsProps = {
  items: SpecializationCard[]
}

export function RelatedSpecializations({ items }: RelatedSpecializationsProps) {
  if (items.length === 0) return null
  return (
    <div className={styles.group}>
      <h2 className={`h2 ${styles.title}`}>Powiązane specjalizacje</h2>
      <div className={styles.grid3}>
        {items.map((item) => (
          <Reveal key={item.id} className={styles.cell}>
            <Link href={item.href} className={styles.card}>
              <IconCircle name={item.icon} />
              <h3 className="h4">{fixOrphans(item.name)}</h3>
              <p className={styles.text}>{fixOrphans(item.shortDescription)}</p>
              <span className={styles.more}>
                Dowiedz się więcej
                <Icon name="arrow-right" size={18} />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
