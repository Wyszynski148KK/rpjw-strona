import { BlockHead } from '@/components/blocks/BlockHead'
import { LinkButton } from '@/components/blocks/LinkButton'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Tile } from '@/components/ui/Tile'
import { resolveLink } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './SpecializationCards.module.css'

import type { CardsVariantProps } from './types'

export function SpecializationCards({ block, data, headingId }: CardsVariantProps) {
  const limit = block.limit ?? data.specializations.length
  const items = data.specializations.slice(0, limit)
  const showAll = resolveLink(block.showAllButton, data.site.contact)
  if (items.length === 0) return null

  return (
    <Section aria-labelledby={block.heading ? headingId : undefined}>
      <BlockHead
        eyebrow={block.eyebrow}
        heading={block.heading}
        subtitle={block.subtitle}
        headingId={headingId}
      />
      <div className={styles.grid}>
        {items.map((item) => (
          <Reveal key={item.id} className={styles.cell}>
            <Tile
              href={item.href}
              title={fixOrphans(item.name)}
              description={fixOrphans(item.shortDescription)}
              icon={item.icon}
              headingLevel={block.heading ? 3 : 2}
              className={styles.tile}
            />
          </Reveal>
        ))}
      </div>
      {showAll && (
        <div className={styles.more}>
          <LinkButton link={showAll} variant="line" />
        </div>
      )}
    </Section>
  )
}
