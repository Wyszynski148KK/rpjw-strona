import { BlockHead } from '@/components/blocks/BlockHead'
import { Container } from '@/components/ui/Container'
import { IconCircle } from '@/components/ui/IconCircle'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { cx } from '@/lib/utils/cx'

import styles from './CustomCards.module.css'
import { OfferCard } from './OfferCard'

import type { CardItem, CardsVariantProps } from './types'

export function isOfferItem(item: CardItem): boolean {
  return Boolean(item.points?.length || item.note)
}

export function CustomCards({ block, data, headingId, format }: CardsVariantProps) {
  const items = block.items ?? []
  if (items.length === 0) return null
  const isOffer = items.some(isOfferItem)
  const titleLevel = block.heading ? 3 : 2

  return (
    <Section tone="navy" contained={false} aria-labelledby={block.heading ? headingId : undefined}>
      <Container>
        <BlockHead
          eyebrow={block.eyebrow}
          heading={block.heading}
          subtitle={block.subtitle}
          headingId={headingId}
          className={isOffer ? undefined : styles.valuesHead}
        />
        <div className={cx(styles.grid, isOffer ? styles.offerGrid : styles.valuesGrid)}>
          {items.map((item) =>
            isOffer ? (
              <OfferCard
                key={item.id ?? item.title}
                item={item}
                contact={data.site.contact}
                titleLevel={titleLevel}
                format={format}
              />
            ) : (
              <Reveal key={item.id ?? item.title} className={styles.card}>
                {item.icon && <IconCircle name={item.icon} />}
                {titleLevel === 3 ? (
                  <h3 className="h4">{format(item.title)}</h3>
                ) : (
                  <h2 className="h4">{format(item.title)}</h2>
                )}
                {item.text && <p className={styles.text}>{format(item.text)}</p>}
              </Reveal>
            ),
          )}
        </div>
      </Container>
    </Section>
  )
}
