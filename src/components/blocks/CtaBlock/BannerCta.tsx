import { LinkButton } from '@/components/blocks/LinkButton'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'

import styles from './CtaBlock.module.css'

import type { CtaVariantProps } from './types'

export function BannerCta({ block, links, headingId, format }: CtaVariantProps) {
  const isDark = block.variant !== 'light'

  return (
    <Section tone={isDark ? 'ink' : 'paper'} className={styles.banner} aria-labelledby={headingId}>
      <Reveal className={styles.bannerInner}>
        <div className={styles.bannerText}>
          {block.eyebrow && <span className="eyebrow">{format(block.eyebrow)}</span>}
          <h2 className={`h2 ${styles.bannerTitle}`} id={headingId}>
            {format(block.heading)}
          </h2>
          {block.text && <p className={styles.bannerLead}>{format(block.text)}</p>}
        </div>
        {links.length > 0 && (
          <div className={styles.actions}>
            {links.map((link, index) => (
              <LinkButton
                key={`${link.href}-${link.label}`}
                link={link}
                variant={index === 0 ? 'gold' : isDark ? 'goldline' : 'line'}
                className={styles.action}
              />
            ))}
          </div>
        )}
      </Reveal>
    </Section>
  )
}
