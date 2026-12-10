import { BlockHead } from '@/components/blocks/BlockHead'
import { LinkButton } from '@/components/blocks/LinkButton'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { Steps } from '@/components/ui/Steps'

import styles from './CtaBlock.module.css'

import type { CtaVariantProps } from './types'

export function BookingCta({ block, links, headingId, format }: CtaVariantProps) {
  const steps = (block.steps ?? []).map((step) => ({
    title: format(step.title),
    description: step.text ? format(step.text) : '',
  }))
  const tiles = block.tiles ?? []

  return (
    <Section tone="navy" id="wspolpraca" aria-labelledby={headingId}>
      <BlockHead
        eyebrow={block.eyebrow}
        heading={block.heading}
        subtitle={block.text}
        headingId={headingId}
      />
      {steps.length > 0 && (
        <Reveal className={styles.steps}>
          <Steps items={steps} headingLevel={3} />
        </Reveal>
      )}
      {tiles.length > 0 && (
        <Reveal className={styles.tiles}>
          {tiles.map((tile) => (
            <div key={tile.id ?? tile.title} className={styles.tile}>
              {tile.icon && <Icon name={tile.icon} className={styles.tileIcon} />}
              <div>
                <b className={styles.tileTitle}>{format(tile.title)}</b>
                {tile.text && <span className={styles.tileText}>{format(tile.text)}</span>}
              </div>
            </div>
          ))}
        </Reveal>
      )}
      {links.length > 0 && (
        <div className={`${styles.actions} ${styles.bookingActions}`}>
          {links.map((link, index) => (
            <LinkButton
              key={`${link.href}-${link.label}`}
              link={link}
              variant={index === 0 ? 'gold' : 'line'}
              icon={index === 0 ? 'calendar' : undefined}
              className={styles.action}
            />
          ))}
        </div>
      )}
    </Section>
  )
}
