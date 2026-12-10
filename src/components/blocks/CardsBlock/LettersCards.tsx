import Link from 'next/link'

import { LinkButton } from '@/components/blocks/LinkButton'
import { Container } from '@/components/ui/Container'
import { IconCircle } from '@/components/ui/IconCircle'
import { resolveLink } from '@/lib/payload/resolveLink'

import styles from './LettersCards.module.css'

import type { CardsVariantProps } from './types'

export function LettersCards({ block, data, headingId, format }: CardsVariantProps) {
  const { contact } = data.site
  const urgentButton = resolveLink(block.urgentButton, contact)

  return (
    <section className={styles.letters} aria-labelledby={block.heading ? headingId : undefined}>
      <Container>
        <div className={styles.box} data-tone="light">
          {block.heading && (
            <h2 className={`h2 ${styles.title}`} id={headingId}>
              {block.heading}
            </h2>
          )}
          {block.subtitle && <p className={styles.subtitle}>{block.subtitle}</p>}
          <div className={styles.grid}>
            {(block.items ?? []).map((item) => {
              const href = resolveLink(item.link, contact)?.href
              const content = (
                <>
                  {item.icon && <IconCircle name={item.icon} className={styles.itemIcon} />}
                  <p className={styles.itemText}>
                    {format(item.title)}
                    {item.note && <small className={styles.itemNote}>{format(item.note)}</small>}
                  </p>
                </>
              )
              return href ? (
                <Link key={item.id ?? item.title} href={href} className={styles.item}>
                  {content}
                </Link>
              ) : (
                <div key={item.id ?? item.title} className={styles.item}>
                  {content}
                </div>
              )
            })}
          </div>
          {(block.urgentHighlight || block.urgentText || urgentButton) && (
            <div className={styles.urgent}>
              <p className={styles.urgentText}>
                {block.urgentHighlight && <span>{block.urgentHighlight}</span>}{' '}
                {block.urgentText && format(block.urgentText)}
              </p>
              {urgentButton && <LinkButton link={urgentButton} className={styles.urgentButton} />}
            </div>
          )}
          {block.lettersNote && <p className={styles.note}>{format(block.lettersNote)}</p>}
        </div>
      </Container>
    </section>
  )
}
