import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './Header.module.css'

import type { OfficeContact } from '@/types/layout'

export type HeaderContactProps = {
  contact: OfficeContact
}

export function HeaderContact({ contact }: HeaderContactProps) {
  if (!contact.phone && !contact.email) return null
  return (
    <div className={styles.contact}>
      {contact.phone && (
        <a className={styles.contactLink} href={toTelHref(contact.phone)}>
          {formatPhone(contact.phone, { withCountryCode: true })}
        </a>
      )}
      {contact.email && (
        <a className={styles.contactLink} href={toMailtoHref(contact.email)}>
          {contact.email}
        </a>
      )}
    </div>
  )
}
