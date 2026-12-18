import { Fragment } from 'react'

import { CookieSettingsButton } from '@/components/consent/CookieSettingsButton'
import { TextLink } from '@/components/ui/TextLink'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './Footer.module.css'
import { FooterCredit } from './FooterCredit'
import { FooterKirpBadge } from './FooterKirpBadge'

import type { KirpBadge, LayoutLink, OfficeContact } from '@/types/layout'

export type FooterBottomProps = {
  contact: OfficeContact
  legalLinks: LayoutLink[]
  kirpBadge: KirpBadge | null
  year: number
}

export function FooterBottom({ contact, legalLinks, kirpBadge, year }: FooterBottomProps) {
  const details = [
    `© ${year} ${contact.officeName}`,
    contact.registryNumber && `Nr wpisu na listę radców prawnych: ${contact.registryNumber}`,
    contact.nip && `NIP: ${contact.nip}`,
  ].filter((detail): detail is string => Boolean(detail))

  return (
    <div className={styles.bottom}>
      <div className={styles.legalGroup}>
        {kirpBadge && <FooterKirpBadge badge={kirpBadge} />}
        <p className={styles.legalInfo}>
          {details.map((detail, index) => (
            <Fragment key={detail}>
              {index > 0 && <span className={styles.legalSeparator}> · </span>}
              <span className={styles.legalLine}>{fixOrphans(detail)}</span>
            </Fragment>
          ))}
        </p>
      </div>
      <FooterCredit />
      <nav className={styles.legalNav} aria-label="Dokumenty prawne">
        {legalLinks.map((link) => (
          <Fragment key={link.href}>
            <TextLink className={styles.legalLink} href={link.href} variant="inline">
              {link.label}
            </TextLink>
            {' · '}
          </Fragment>
        ))}
        <CookieSettingsButton className={styles.legalLink} />
      </nav>
    </div>
  )
}
