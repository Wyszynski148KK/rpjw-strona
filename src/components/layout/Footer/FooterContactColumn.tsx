import { ContactLink } from '@/components/ui/ContactLink'
import { cx } from '@/lib/utils/cx'

import styles from './Footer.module.css'

import type { OfficeContact } from '@/types/layout'

export type FooterContactColumnProps = {
  contact: OfficeContact
}

export function FooterContactColumn({ contact }: FooterContactColumnProps) {
  return (
    <div>
      <h2 className={styles.heading}>Kontakt</h2>
      <ul className={cx(styles.list, styles.contactList)}>
        <li>
          <address className={styles.address}>
            {contact.street}
            <br />
            {contact.postalCode} {contact.city}
          </address>
        </li>
        {contact.phone && (
          <li>
            <ContactLink
              type="phone"
              value={contact.phone}
              withCountryCode
              showIcon={false}
              className={cx(styles.link, styles.strong)}
            />
            {contact.secretariatHours && (
              <>
                <br />
                {contact.secretariatHours}
              </>
            )}
          </li>
        )}
        {contact.email && (
          <li>
            <ContactLink
              type="email"
              value={contact.email}
              showIcon={false}
              className={cx(styles.link, styles.strong)}
            />
          </li>
        )}
        {contact.meetingHours && <li>{contact.meetingHours}</li>}
      </ul>
    </div>
  )
}
