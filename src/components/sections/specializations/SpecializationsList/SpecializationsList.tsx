import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Tile } from '@/components/ui/Tile'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './SpecializationsList.module.css'

import type { SpecializationCard } from '@/types/blocks'

export type SpecializationsListProps = {
  items: SpecializationCard[]
}

export function SpecializationsList({ items }: SpecializationsListProps) {
  if (items.length === 0) return null
  return (
    <Section tone="navy" aria-label="Lista specjalizacji">
      <div className={styles.grid}>
        {items.map((item) => (
          <Reveal key={item.id} className={styles.cell}>
            <Tile
              href={item.href}
              title={fixOrphans(item.name)}
              description={fixOrphans(item.shortDescription)}
              icon={item.icon}
              headingLevel={2}
              className={styles.tile}
            />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
