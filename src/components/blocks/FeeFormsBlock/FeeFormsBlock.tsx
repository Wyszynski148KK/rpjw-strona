import { BlockHead } from '@/components/blocks/BlockHead'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import { FeeFormCard } from './FeeFormCard'
import styles from './FeeFormsBlock.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export type FeeFormsBlockProps = BlockRenderProps<'feeForms'>

export function FeeFormsBlock({ block, data, headingId }: FeeFormsBlockProps) {
  const items = block.items ?? []
  if (items.length === 0) return null

  return (
    <Section tone="ink" contained={false} aria-labelledby={block.heading ? headingId : undefined}>
      <Container>
        <BlockHead
          eyebrow={fixOrphans(block.eyebrow)}
          heading={fixOrphans(block.heading)}
          subtitle={fixOrphans(block.subtitle)}
          headingId={headingId}
        />
        <div className={styles.grid}>
          {items.map((item) => (
            <FeeFormCard
              key={item.id ?? item.title}
              item={item}
              contact={data.site.contact}
              titleLevel={block.heading ? 3 : 2}
            />
          ))}
        </div>
      </Container>
    </Section>
  )
}
