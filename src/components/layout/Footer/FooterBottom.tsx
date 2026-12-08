import { Fragment } from 'react'

import { TextLink } from '@/components/ui/TextLink'

import styles from './Footer.module.css'

import type { LayoutLink, OfficeContact } from '@/types/layout'

export type FooterBottomProps = {
  contact: OfficeContact
  legalLinks: LayoutLink[]
  year: number
}

export function FooterBottom({ contact, legalLinks, year }: FooterBottomProps) {
  const details = [
    `© ${year} ${contact.officeName}`,
    contact.registryNumber && `Nr wpisu na listę radców prawnych: ${contact.registryNumber}`,
    contact.nip && `NIP: ${contact.nip}`,
  ].filter(Boolean)

  return (
    <div className={styles.bottom}>
      <p className={styles.legalInfo}>{details.join(' · ')}</p>
      {legalLinks.length > 0 && (
        <nav aria-label="Dokumenty prawne">
          {legalLinks.map((link, index) => (
            <Fragment key={link.href}>
              {index > 0 && ' · '}
              <TextLink className={styles.legalLink} href={link.href} variant="inline">
                {link.label}
              </TextLink>
            </Fragment>
          ))}
        </nav>
      )}
    </div>
  )
}
