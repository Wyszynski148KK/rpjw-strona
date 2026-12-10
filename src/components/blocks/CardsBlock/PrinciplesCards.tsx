import { BlockHead } from '@/components/blocks/BlockHead'
import { Container } from '@/components/ui/Container'
import { IconCircle } from '@/components/ui/IconCircle'
import { Reveal } from '@/components/ui/Reveal'

import styles from './PrinciplesCards.module.css'

import type { CardsVariantProps } from './types'

export function PrinciplesCards({ block, headingId, format }: CardsVariantProps) {
  return (
    <section className={styles.principles} aria-labelledby={block.heading ? headingId : undefined}>
      <div className={styles.top} data-tone="dark">
        <Container>
          <BlockHead
            eyebrow={block.eyebrow}
            heading={block.heading}
            subtitle={block.subtitle}
            headingId={headingId}
            flush
          />
        </Container>
      </div>
      <div className={styles.body}>
        <Container>
          <div className={styles.grid}>
            {(block.items ?? []).map((item) => (
              <Reveal as="article" key={item.id ?? item.title} className={styles.card}>
                {item.icon && <IconCircle name={item.icon} className={styles.icon} />}
                <h3 className={`h3 ${styles.title}`}>{format(item.title)}</h3>
                {item.text && <p className={styles.text}>{format(item.text)}</p>}
                {item.note && <small className={styles.note}>{format(item.note)}</small>}
              </Reveal>
            ))}
          </div>
        </Container>
      </div>
    </section>
  )
}
