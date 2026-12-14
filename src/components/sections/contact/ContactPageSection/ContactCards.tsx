import { IconCircle } from '@/components/ui/IconCircle'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './ContactPageSection.module.css'

import type { OfficeContact } from '@/types/layout'

export type ContactCardsProps = {
  contact: Pick<OfficeContact, 'phone' | 'email'>
}

export function ContactCards({ contact }: ContactCardsProps) {
  return (
    <div className={styles.cards}>
      {contact.phone && (
        <a className={styles.card} href={toTelHref(contact.phone)}>
          <IconCircle name="phone" />
          <span className={styles.cardLabel}>Telefon</span>
          <strong className={styles.cardValue}>
            {formatPhone(contact.phone, { withCountryCode: true })}
          </strong>
        </a>
      )}
      {contact.email && (
        <a className={styles.card} href={toMailtoHref(contact.email)}>
          <IconCircle name="mail" />
          <span className={styles.cardLabel}>E-mail</span>
          <strong className={`${styles.cardValue} ${styles.cardEmail}`}>{contact.email}</strong>
        </a>
      )}
    </div>
  )
}
