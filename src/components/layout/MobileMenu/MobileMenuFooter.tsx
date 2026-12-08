import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { getDisplayHost } from '@/lib/seo/paths'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'
import { cx } from '@/lib/utils/cx'

import styles from './MobileMenuFooter.module.css'

import type { LayoutLink, OfficeContact } from '@/types/layout'

export type MobileMenuFooterProps = {
  cta: LayoutLink | null
  contact: OfficeContact
  className?: string
}

export function MobileMenuFooter({ cta, contact, className }: MobileMenuFooterProps) {
  const hours = [contact.secretariatHours, contact.meetingHours].filter(Boolean)
  return (
    <div className={cx(styles.foot, className)}>
      {cta && (
        <Button href={cta.href} block>
          {cta.label}
        </Button>
      )}
      {contact.phone && (
        <a className={styles.link} href={toTelHref(contact.phone)}>
          <Icon name="phone" />
          {formatPhone(contact.phone, { withCountryCode: true })}
        </a>
      )}
      {contact.email && (
        <a
          className={styles.link}
          href={toMailtoHref(contact.email, `Zapytanie ze strony ${getDisplayHost()}`)}
        >
          <Icon name="mail" />
          {contact.email}
        </a>
      )}
      <p className={styles.address}>
        <Icon name="map-pin" />
        <span>
          {contact.street}, {contact.postalCode} {contact.city}
          {hours.map((line) => (
            <span key={line}>
              <br />
              {line}
            </span>
          ))}
        </span>
      </p>
    </div>
  )
}
