import { LinkButton } from '@/components/blocks/LinkButton'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { resolveLinks } from '@/lib/payload/resolveLink'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import styles from './OfferCta.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export function OfferCta({ block, data, headingId }: BlockRenderProps<'cta'>) {
  const links = resolveLinks(block.buttons, data.site.contact)

  return (
    <Section tone="navy" className={styles.cta} aria-labelledby={headingId}>
      <Reveal className={styles.inner}>
        {block.eyebrow && <span className="eyebrow">{block.eyebrow}</span>}
        <h2 className="h2" id={headingId}>
          {block.heading}
        </h2>
        {block.text && (
          <p className="lead">{replaceSettingsTokens(block.text, data.site.tokens)}</p>
        )}
        {links.length > 0 && (
          <div className={styles.actions}>
            {links.map((link, index) => (
              <LinkButton
                key={`${link.href}-${link.label}`}
                link={link}
                variant={index === 0 ? 'gold' : 'line'}
              />
            ))}
          </div>
        )}
      </Reveal>
    </Section>
  )
}
