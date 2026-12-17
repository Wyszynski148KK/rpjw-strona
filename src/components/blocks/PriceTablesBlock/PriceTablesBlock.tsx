import { BlockHead } from '@/components/blocks/BlockHead'
import { Section } from '@/components/ui/Section'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { cx } from '@/lib/utils/cx'

import { InfoBox } from './InfoBox'
import { PriceList } from './PriceList'
import { PriceTable } from './PriceTable'
import styles from './PriceTablesBlock.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export type PriceTablesBlockProps = BlockRenderProps<'priceTables'>

export function PriceTablesBlock({ block, headingId }: PriceTablesBlockProps) {
  const tables = block.tables ?? []
  const hasList = Boolean(block.priceList?.items?.length)
  const highlights = block.highlights ?? []
  const subLevel = block.heading ? 3 : 2

  return (
    <Section
      tone={block.background === 'dark' ? 'ink' : 'white'}
      aria-labelledby={block.heading ? headingId : undefined}
    >
      <BlockHead
        eyebrow={fixOrphans(block.eyebrow)}
        heading={fixOrphans(block.heading)}
        subtitle={fixOrphans(block.subtitle)}
        headingId={headingId}
      />
      <div className={cx(styles.columns, tables.length > 0 && hasList && styles.split)}>
        {tables.map((table, index) => (
          <PriceTable
            key={table.id ?? index}
            table={table}
            headingId={`${headingId}-tabela-${index + 1}`}
            headingLevel={subLevel}
          />
        ))}
        {hasList && <PriceList list={block.priceList} headingLevel={subLevel} />}
      </div>
      {highlights.length > 0 && (
        <ul className={styles.highlights}>
          {highlights.map((highlight, index) => (
            <li key={highlight.id ?? index}>
              {fixOrphans(highlight.label)} <strong>{fixOrphans(highlight.value)}</strong>
            </li>
          ))}
        </ul>
      )}
      <InfoBox box={block.infoBox} headingLevel={subLevel} />
    </Section>
  )
}
