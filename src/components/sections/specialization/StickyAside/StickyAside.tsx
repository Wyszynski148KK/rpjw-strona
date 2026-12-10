import { Button } from '@/components/ui/Button'
import { bookingPagePath } from '@/lib/seo/paths'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './StickyAside.module.css'

import type { OfficeContact } from '@/types/layout'

export type StickyAsideProps = {
  contact: OfficeContact
}

export function StickyAside({ contact }: StickyAsideProps) {
  return (
    <aside className={styles.aside} aria-label="Szybki kontakt">
      <div className={styles.card} data-tone="light">
        <h2 className="h4">Porozmawiajmy o Twojej sprawie</h2>
        <p className={styles.text}>Wybierz termin konsultacji online lub w kancelarii.</p>
        <Button href={bookingPagePath} block>
          Umów spotkanie
        </Button>
        {contact.phone && (
          <Button href={toTelHref(contact.phone)} variant="line" block>
            Zadzwoń: {formatPhone(contact.phone)}
          </Button>
        )}
        <div className={styles.details}>
          {contact.email && (
            <a className={styles.email} href={toMailtoHref(contact.email)}>
              {contact.email}
            </a>
          )}
          {contact.secretariatHours && <span className="muted">{contact.secretariatHours}</span>}
          {contact.meetingHours && <span className="muted">{contact.meetingHours}</span>}
        </div>
      </div>
    </aside>
  )
}
