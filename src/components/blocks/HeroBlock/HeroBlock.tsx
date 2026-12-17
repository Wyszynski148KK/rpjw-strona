import { LinkButton } from '@/components/blocks/LinkButton'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { CopyButton } from '@/components/ui/CopyButton'
import { FramedPhoto } from '@/components/ui/FramedPhoto'
import { imageSizes } from '@/config/imageSizes'
import { getImage } from '@/lib/payload/media'
import { resolveLink } from '@/lib/payload/resolveLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './HeroBlock.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export function HeroBlock({ block, data, isFirst }: BlockRenderProps<'hero'>) {
  const { contact } = data.site
  const primary = resolveLink(block.primaryButton, contact)
  const portrait = getImage(block.portrait, 'portrait')
  const Title = isFirst ? 'h1' : 'h2'

  return (
    <section className={styles.hero} data-tone="dark">
      <Container className={styles.grid}>
        <div>
          {block.eyebrow && <span className="eyebrow">{fixOrphans(block.eyebrow)}</span>}
          <Title className={`h1 ${styles.title}`}>
            {fixOrphans(block.heading)}
            {block.headingHighlight && (
              <>
                {' '}
                <em>{block.headingHighlight}</em>
              </>
            )}
          </Title>
          {block.lead && <p className={`lead ${styles.lead}`}>{block.lead}</p>}
          <div className={styles.actions}>
            {primary && <LinkButton link={primary} icon="calendar" className={styles.action} />}
            {block.showPhone && contact.phone && (
              <Button
                href={toTelHref(contact.phone)}
                variant="line"
                icon="phone"
                className={styles.action}
              >
                {formatPhone(contact.phone, { withCountryCode: true })}
              </Button>
            )}
            {block.showEmail && contact.email && (
              <span className={styles.split}>
                <Button
                  href={toMailtoHref(contact.email)}
                  variant="line"
                  icon="mail"
                  className={`${styles.action} ${styles.splitMain}`}
                >
                  {contact.email}
                </Button>
                {block.showCopyEmail && (
                  <CopyButton
                    value={contact.email}
                    label="Kopiuj adres e-mail"
                    successMessage="Skopiowano adres e-mail"
                    className={`${styles.action} ${styles.copy}`}
                  />
                )}
              </span>
            )}
          </div>
        </div>
        <FramedPhoto
          image={portrait ?? undefined}
          priority={Boolean(portrait)}
          sizes={imageSizes.heroPortrait}
          className={styles.portrait}
        />
      </Container>
    </section>
  )
}
